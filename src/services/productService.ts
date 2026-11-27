import { supabase } from './supabase'
import type { Product } from '../types'
import type { ProductWithRelations } from '../types/database'

export const DEFAULT_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80'

/**
 * Maps a database product row with relations to the storefront Product interface.
 */
export function mapDbProductToProduct(row: ProductWithRelations): Product {
  const images = (row.product_images || [])
    .slice()
    .sort((a, b) => a.display_order - b.display_order)
    .map((img) => img.image_url)
    .filter(Boolean)

  if (images.length === 0) {
    images.push(DEFAULT_PRODUCT_IMAGE)
  }

  const hasDiscount =
    row.discount_price !== null &&
    row.discount_price !== undefined &&
    Number(row.discount_price) > 0 &&
    Number(row.discount_price) < Number(row.price)

  const sellingPrice = hasDiscount ? Number(row.discount_price) : Number(row.price)
  const originalPrice = hasDiscount ? Number(row.price) : undefined

  let badge: string | undefined = undefined
  if (row.stock_quantity <= 0) {
    badge = 'Out of Stock'
  } else if (hasDiscount) {
    badge = 'Sale'
  } else if (row.is_new_arrival) {
    badge = 'New'
  } else if (row.is_featured) {
    badge = 'Featured'
  }

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    longDescription: row.description || '',
    price: sellingPrice,
    compareAtPrice: originalPrice,
    images,
    category: row.categories?.name || 'Boutique Collection',
    categorySlug: row.categories?.slug || 'baby-essentials',
    inStock: row.stock_quantity > 0,
    stockQuantity: row.stock_quantity,
    isFeatured: row.is_featured,
    isNewArrival: row.is_new_arrival,
    isSpecialOffer: hasDiscount,
    rating: 4.9,
    reviewCount: 42,
    badge,
    tags: [row.categories?.name, row.sku].filter(Boolean) as string[],
    features: [
      'GOTS organic certified or non-toxic natural materials',
      'Tested to exceed international child safety standards',
      'Designed for gentle nursery care & milestone joy',
    ],
    specifications: {
      Category: row.categories?.name || 'Essentials',
      SKU: row.sku || `BB-${row.slug.slice(0, 6).toUpperCase()}`,
      Status: row.stock_quantity > 0 ? `${row.stock_quantity} available` : 'Out of stock',
      Safety: 'ASTM F963 & EN71 compliant',
    },
  }
}

/**
 * Standard Supabase selector for products with categories and sorted images.
 */
const PRODUCT_SELECT_QUERY = `
  *,
  categories:category_id (
    id,
    name,
    slug,
    description,
    image_url,
    display_order,
    is_active
  ),
  product_images (
    id,
    product_id,
    image_url,
    storage_path,
    alt_text,
    display_order,
    created_at
  )
`

export interface ProductQueryResult {
  data: Product[]
  error: Error | null
}

export interface SingleProductQueryResult {
  data: Product | null
  error: Error | null
}

/**
 * Fetches all active products from the Supabase database.
 */
export async function fetchAllActiveProducts(): Promise<ProductQueryResult> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_QUERY)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) throw error

    return {
      data: (data || []).map((row: any) => mapDbProductToProduct(row)),
      error: null,
    }
  } catch (err: any) {
    console.error('[productService] fetchAllActiveProducts error:', err)
    return { data: [], error: err }
  }
}

/**
 * Fetches featured products for the homepage showcase.
 */
export async function fetchFeaturedProducts(limit: number = 8): Promise<ProductQueryResult> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_QUERY)
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    return {
      data: (data || []).map((row: any) => mapDbProductToProduct(row)),
      error: null,
    }
  } catch (err: any) {
    console.error('[productService] fetchFeaturedProducts error:', err)
    return { data: [], error: err }
  }
}

/**
 * Fetches new arrival products.
 */
export async function fetchNewArrivals(limit: number = 8): Promise<ProductQueryResult> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_QUERY)
      .eq('is_active', true)
      .eq('is_new_arrival', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    return {
      data: (data || []).map((row: any) => mapDbProductToProduct(row)),
      error: null,
    }
  } catch (err: any) {
    console.error('[productService] fetchNewArrivals error:', err)
    return { data: [], error: err }
  }
}

/**
 * Fetches discounted products (special offers).
 */
export async function fetchDiscountedProducts(limit: number = 8): Promise<ProductQueryResult> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_QUERY)
      .eq('is_active', true)
      .not('discount_price', 'is', null)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    return {
      data: (data || []).map((row: any) => mapDbProductToProduct(row)),
      error: null,
    }
  } catch (err: any) {
    console.error('[productService] fetchDiscountedProducts error:', err)
    return { data: [], error: err }
  }
}

/**
 * Fetches a single product by its unique slug.
 */
export async function fetchProductBySlug(slug: string): Promise<SingleProductQueryResult> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_QUERY)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle()

    if (error) throw error
    if (!data) return { data: null, error: null }

    return {
      data: mapDbProductToProduct(data as any),
      error: null,
    }
  } catch (err: any) {
    console.error(`[productService] fetchProductBySlug (${slug}) error:`, err)
    return { data: null, error: err }
  }
}

/**
 * Fetches products belonging to a category slug.
 */
export async function fetchProductsByCategory(categorySlug: string): Promise<ProductQueryResult> {
  try {
    // First resolve the category
    const { data: catData, error: catError } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', categorySlug)
      .eq('is_active', true)
      .maybeSingle()

    if (catError) throw catError
    if (!catData) return { data: [], error: null }

    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_QUERY)
      .eq('category_id', catData.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) throw error

    return {
      data: (data || []).map((row: any) => mapDbProductToProduct(row)),
      error: null,
    }
  } catch (err: any) {
    console.error(`[productService] fetchProductsByCategory (${categorySlug}) error:`, err)
    return { data: [], error: err }
  }
}

/**
 * Searches active products by name or description.
 */
export async function searchProducts(searchTerm: string): Promise<ProductQueryResult> {
  try {
    if (!searchTerm.trim()) {
      return fetchAllActiveProducts()
    }

    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_QUERY)
      .eq('is_active', true)
      .or(`name.ilike.%${searchTerm.trim()}%,description.ilike.%${searchTerm.trim()}%`)
      .order('created_at', { ascending: false })

    if (error) throw error

    return {
      data: (data || []).map((row: any) => mapDbProductToProduct(row)),
      error: null,
    }
  } catch (err: any) {
    console.error(`[productService] searchProducts (${searchTerm}) error:`, err)
    return { data: [], error: err }
  }
}

/**
 * Fetches multiple products by an array of IDs (used for live cart validation).
 */
export async function fetchProductsByIds(productIds: string[]): Promise<ProductQueryResult> {
  try {
    if (!productIds || productIds.length === 0) {
      return { data: [], error: null }
    }

    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT_QUERY)
      .in('id', productIds)

    if (error) throw error

    return {
      data: (data || []).map((row: any) => mapDbProductToProduct(row)),
      error: null,
    }
  } catch (err: any) {
    console.error('[productService] fetchProductsByIds error:', err)
    return { data: [], error: err }
  }
}

/**
 * Fetches related products in the same category excluding the current product.
 */
export async function fetchRelatedProducts(
  categorySlug: string,
  excludeProductId: string,
  limit: number = 4
): Promise<ProductQueryResult> {
  try {
    const { data, error } = await fetchProductsByCategory(categorySlug)
    if (error) throw error

    const filtered = (data || []).filter((p) => p.id !== excludeProductId).slice(0, limit)
    return { data: filtered, error: null }
  } catch (err: any) {
    console.error('[productService] fetchRelatedProducts error:', err)
    return { data: [], error: err }
  }
}
