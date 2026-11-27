export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  imageUrl: string
  itemCount: number
  featured?: boolean
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  longDescription?: string
  price: number
  compareAtPrice?: number
  images: string[]
  category: string
  categorySlug: string
  inStock: boolean
  stockQuantity: number
  isFeatured?: boolean
  isNewArrival?: boolean
  isSpecialOffer?: boolean
  rating: number
  reviewCount: number
  badge?: string
  tags?: string[]
  features?: string[]
  specifications?: Record<string, string>
}

export interface CartItem {
  id: string
  productId: string
  product: Product
  quantity: number
  selectedVariant?: string
  isAvailable?: boolean
}

export interface StoredCartItem {
  productId: string
  quantity: number
  selectedVariant?: string
}

export interface CartToast {
  id: string
  type: 'success' | 'warning' | 'error' | 'info'
  title: string
  message: string
  product?: Product
  actionLabel?: string
  onAction?: () => void
}

export interface UserProfile {
  id: string
  email: string
  fullName: string
  role: 'customer' | 'admin'
  avatarUrl?: string
  createdAt: string
}

export interface NavItem {
  label: string
  href: string
  icon?: string
  badge?: string
}

export type OrderStatus =
  | 'Pending WhatsApp Confirmation'
  | 'Pending Store Confirmation'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

export interface OrderItem {
  id: string
  orderId: string
  productId?: string
  productName: string
  productSku?: string
  selectedVariant?: string
  quantity: number
  unitPrice: number
  discountPrice?: number | null
  itemSubtotal: number
  productImage?: string
  createdAt?: string
}

export interface Order {
  id: string
  orderReference: string
  accessToken: string
  customerName: string
  phone: string
  whatsappNumber: string
  deliveryAddress: string
  city: string
  deliveryInstructions?: string | null
  orderNotes?: string | null
  totalQuantity: number
  subtotal: number
  deliveryFee?: number | null
  total: number
  status: OrderStatus
  createdAt: string
  updatedAt?: string
  items?: OrderItem[]
}

export interface CustomerCheckoutFormData {
  fullName: string
  phone: string
  whatsappNumber: string
  sameAsPhone: boolean
  deliveryAddress: string
  city: string
  deliveryInstructions: string
  orderNotes: string
}

export interface CreateOrderPayloadItem {
  product_id: string
  quantity: number
  selected_variant?: string
}

export interface CreateOrderPayload {
  customer_name: string
  phone: string
  whatsapp_number: string
  delivery_address: string
  city: string
  delivery_instructions?: string
  order_notes?: string
  items: CreateOrderPayloadItem[]
}

export interface CreateOrderResult {
  success: boolean
  order?: Order
  error?: string
}
