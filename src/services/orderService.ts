import { supabase, isSupabaseConfigured } from './supabase'
import type {
  CreateOrderPayload,
  CreateOrderResult,
  Order,
  OrderItem,
  OrderStatus,
} from '../types'

interface RpcOrderRow {
  success: boolean
  error?: string
  order_id: string
  order_reference: string
  access_token: string
  customer_name: string
  phone: string
  whatsapp_number: string
  delivery_address: string
  city: string
  delivery_instructions?: string | null
  order_notes?: string | null
  total_quantity: number
  subtotal: number
  delivery_fee?: number | null
  total: number
  status: OrderStatus
  created_at: string
  items?: Array<{
    product_id: string
    product_name: string
    product_sku?: string
    selected_variant?: string
    quantity: number
    unit_price: number
    item_subtotal: number
    product_image?: string
  }>
}

interface RpcGetOrderResponse {
  success: boolean
  error?: string
  order?: {
    id: string
    order_reference: string
    access_token: string
    customer_name: string
    phone: string
    whatsapp_number: string
    delivery_address: string
    city: string
    delivery_instructions?: string | null
    order_notes?: string | null
    total_quantity: number
    subtotal: number
    delivery_fee?: number | null
    total: number
    status: OrderStatus
    created_at: string
  }
  items?: Array<{
    id: string
    order_id: string
    product_id?: string
    product_name: string
    product_sku?: string
    selected_variant?: string
    quantity: number
    unit_price: number
    discount_price?: number | null
    item_subtotal: number
    product_image?: string
    created_at?: string
  }>
}

/**
 * Creates a verified order using the server-side atomic RPC.
 * Server validates stock, prices, discounts, and computes subtotals securely.
 */
export const createOrder = async (
  payload: CreateOrderPayload
): Promise<CreateOrderResult> => {
  if (!isSupabaseConfigured) {
    return {
      success: false,
      error: 'Supabase backend is not configured. Please check your environment variables.',
    }
  }

  try {
    const { data, error } = await supabase.rpc('create_order', {
      p_customer_name: payload.customer_name.trim(),
      p_phone: payload.phone.trim(),
      p_whatsapp_number: (payload.whatsapp_number || payload.phone).trim(),
      p_delivery_address: payload.delivery_address.trim(),
      p_city: payload.city.trim(),
      p_delivery_instructions: payload.delivery_instructions?.trim() || null,
      p_order_notes: payload.order_notes?.trim() || null,
      p_items: payload.items,
    })

    if (error) {
      console.error('[orderService] createOrder RPC error:', error)
      return {
        success: false,
        error: error.message || 'Unable to place order. Please try again.',
      }
    }

    const res = data as RpcOrderRow

    if (!res || res.success === false) {
      return {
        success: false,
        error: res?.error || 'Order creation failed.',
      }
    }

    // Map items to OrderItem
    const items: OrderItem[] = (res.items || []).map((it, idx) => ({
      id: `${res.order_id}-${idx}`,
      orderId: res.order_id,
      productId: it.product_id,
      productName: it.product_name,
      productSku: it.product_sku,
      selectedVariant: it.selected_variant,
      quantity: Number(it.quantity),
      unitPrice: Number(it.unit_price),
      itemSubtotal: Number(it.item_subtotal),
      productImage: it.product_image,
    }))

    const order: Order = {
      id: res.order_id,
      orderReference: res.order_reference,
      accessToken: res.access_token,
      customerName: res.customer_name,
      phone: res.phone,
      whatsappNumber: res.whatsapp_number,
      deliveryAddress: res.delivery_address,
      city: res.city,
      deliveryInstructions: res.delivery_instructions,
      orderNotes: res.order_notes,
      totalQuantity: Number(res.total_quantity),
      subtotal: Number(res.subtotal),
      deliveryFee: res.delivery_fee != null ? Number(res.delivery_fee) : null,
      total: Number(res.total),
      status: res.status,
      createdAt: res.created_at,
      items,
    }

    return {
      success: true,
      order,
    }
  } catch (err) {
    console.error('[orderService] createOrder unexpected exception:', err)
    const message =
      err instanceof Error
        ? err.message
        : 'Network or server error while placing order. Please try again.'
    return {
      success: false,
      error: message,
    }
  }
}

/**
 * Securely fetches an order and its items by reference and access token.
 */
export const getOrderByToken = async (
  reference: string,
  accessToken: string
): Promise<{ success: boolean; order?: Order; items?: OrderItem[]; error?: string }> => {
  if (!reference || !accessToken) {
    return {
      success: false,
      error: 'Missing order reference or access token.',
    }
  }

  if (!isSupabaseConfigured) {
    return {
      success: false,
      error: 'Supabase backend is not configured.',
    }
  }

  try {
    const { data, error } = await supabase.rpc('get_order_by_token', {
      p_reference: reference.trim(),
      p_token: accessToken.trim(),
    })

    if (error) {
      console.error('[orderService] getOrderByToken RPC error:', error)
      return {
        success: false,
        error: error.message || 'Could not retrieve order details.',
      }
    }

    const res = data as RpcGetOrderResponse

    if (!res || !res.success || !res.order) {
      return {
        success: false,
        error: res?.error || 'Order not found or invalid security token.',
      }
    }

    const items: OrderItem[] = (res.items || []).map((it) => ({
      id: it.id,
      orderId: it.order_id,
      productId: it.product_id,
      productName: it.product_name,
      productSku: it.product_sku,
      selectedVariant: it.selected_variant,
      quantity: Number(it.quantity),
      unitPrice: Number(it.unit_price),
      discountPrice: it.discount_price != null ? Number(it.discount_price) : null,
      itemSubtotal: Number(it.item_subtotal),
      productImage: it.product_image,
      createdAt: it.created_at,
    }))

    const order: Order = {
      id: res.order.id,
      orderReference: res.order.order_reference,
      accessToken: res.order.access_token,
      customerName: res.order.customer_name,
      phone: res.order.phone,
      whatsappNumber: res.order.whatsapp_number,
      deliveryAddress: res.order.delivery_address,
      city: res.order.city,
      deliveryInstructions: res.order.delivery_instructions,
      orderNotes: res.order.order_notes,
      totalQuantity: Number(res.order.total_quantity),
      subtotal: Number(res.order.subtotal),
      deliveryFee: res.order.delivery_fee != null ? Number(res.order.delivery_fee) : null,
      total: Number(res.order.total),
      status: res.order.status,
      createdAt: res.order.created_at,
      items,
    }

    return {
      success: true,
      order,
      items,
    }
  } catch (err) {
    console.error('[orderService] getOrderByToken exception:', err)
    return {
      success: false,
      error: 'An unexpected error occurred while loading order information.',
    }
  }
}
