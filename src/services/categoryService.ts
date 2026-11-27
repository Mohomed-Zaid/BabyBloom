import { supabase } from './supabase'
import type { Category } from '../types'
import type { DbCategory } from '../types/database'

export const DEFAULT_CATEGORY_IMAGE =
  'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=700&q=80'

/**
 * Maps a database category row to the storefront Category interface.
 */
export function mapDbCategoryToCategory(row: DbCategory, itemCount: number = 0): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    imageUrl: row.image_url || DEFAULT_CATEGORY_IMAGE,
    itemCount,
    featured: true,
  }
}

export interface CategoryQueryResult {
  data: Category[]
  error: Error | null
}

export interface SingleCategoryQueryResult {
  data: Category | null
  error: Error | null
}

/**
 * Fetches all active categories with their active product counts.
 */
export async function fetchAllActiveCategories(): Promise<CategoryQueryResult> {
  try {
    const { data: categories, error: catError } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    if (catError) throw catError

    // Optionally count active products for each category
    const { data: products, error: prodError } = await supabase
      .from('products')
      .select('category_id')
      .eq('is_active', true)

    if (prodError) {
      console.warn('[categoryService] Could not count products:', prodError)
    }

    const countMap: Record<string, number> = {}
    if (products) {
      for (const p of products) {
        if (p.category_id) {
          countMap[p.category_id] = (countMap[p.category_id] || 0) + 1
        }
      }
    }

    const mapped = (categories || []).map((row: DbCategory) =>
      mapDbCategoryToCategory(row, countMap[row.id] || 0)
    )

    return { data: mapped, error: null }
  } catch (err: any) {
    console.error('[categoryService] fetchAllActiveCategories error:', err)
    return { data: [], error: err }
  }
}

/**
 * Fetches a single category by its slug.
 */
export async function fetchCategoryBySlug(slug: string): Promise<SingleCategoryQueryResult> {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle()

    if (error) throw error
    if (!data) return { data: null, error: null }

    // Count products in this category
    const { count } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', data.id)
      .eq('is_active', true)

    return {
      data: mapDbCategoryToCategory(data, count || 0),
      error: null,
    }
  } catch (err: any) {
    console.error(`[categoryService] fetchCategoryBySlug (${slug}) error:`, err)
    return { data: null, error: err }
  }
}
