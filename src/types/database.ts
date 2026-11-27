export interface DbCategory {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  display_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface DbProduct {
  id: string
  name: string
  slug: string
  sku: string | null
  description: string | null
  price: number
  discount_price: number | null
  stock_quantity: number
  low_stock_threshold: number
  category_id: string | null
  is_active: boolean
  is_featured: boolean
  is_new_arrival: boolean
  created_at: string
  updated_at: string
}

export interface DbProductImage {
  id: string
  product_id: string
  image_url: string
  storage_path: string | null
  alt_text: string | null
  display_order: number
  created_at: string
}

export interface DbAdminUser {
  user_id: string
  role: 'super_admin' | 'admin' | 'manager'
  created_at: string
}

/**
 * Joined Product with associated Category and Images from Supabase
 */
export interface ProductWithRelations extends DbProduct {
  categories?: DbCategory | null
  product_images?: DbProductImage[]
}

/**
 * Unified UI-facing Product view model used across the storefront components.
 */
export interface StorefrontProduct {
  id: string
  name: string
  slug: string
  sku?: string
  description: string
  price: number
  discountPrice?: number | null
  originalPrice?: number
  images: string[]
  primaryImage: string
  category: string
  categorySlug: string
  categoryId?: string | null
  inStock: boolean
  stockQuantity: number
  isFeatured: boolean
  isNewArrival: boolean
  isDiscounted: boolean
  rating: number
  reviewCount: number
  badge?: string
}

/**
 * Unified UI-facing Category view model used across the storefront components.
 */
export interface StorefrontCategory {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string
  itemCount: number
  displayOrder: number
}
