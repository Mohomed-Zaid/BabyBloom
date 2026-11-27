import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  MessageCircle,
  Copy,
  Check,
  ShoppingBag,
  Clock,
  MapPin,
  User,
  AlertTriangle,
  Sparkles,
} from 'lucide-react'
import { getOrderByToken } from '../../services/orderService'
import { generateWhatsAppOrderUrl } from '../../utils/whatsapp'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { STORE_CONFIG } from '../../config/store'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { DEFAULT_PRODUCT_IMAGE } from '../../services/productService'
import type { Order, OrderItem } from '../../types'

export const OrderConfirmationPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const orderRef = searchParams.get('ref')
  const accessToken = searchParams.get('token')

  const [order, setOrder] = useState<Order | null>(null)
  const [items, setItems] = useState<OrderItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [copiedRef, setCopiedRef] = useState(false)

  useEffect(() => {
    let isMounted = true

    const loadOrder = async () => {
      if (!orderRef || !accessToken) {
        if (isMounted) {
          setError('Order reference or security access token is missing.')
          setIsLoading(false)
        }
        return
      }

      const res = await getOrderByToken(orderRef, accessToken)
      if (!isMounted) return

      if (res.success && res.order) {
        setOrder(res.order)
        setItems(res.items || [])
      } else {
        setError(res.error || 'Unable to retrieve order details. Please verify your link.')
      }
      setIsLoading(false)
    }

    loadOrder()

    return () => {
      isMounted = false
    }
  }, [orderRef, accessToken])

  const handleCopyReference = () => {
    if (!order) return
    navigator.clipboard.writeText(order.orderReference)
    setCopiedRef(true)
    setTimeout(() => setCopiedRef(false), 2000)
  }

  const handleOpenWhatsAppAgain = () => {
    if (!order) return
    const whatsappUrl = generateWhatsAppOrderUrl(order, items, STORE_CONFIG.whatsappNumber)
    window.open(whatsappUrl, '_blank')
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4 animate-pulse">
        <div className="w-16 h-16 rounded-full bg-rose-100 mx-auto" />
        <div className="h-6 w-64 bg-rose-100 rounded-full mx-auto" />
        <div className="h-4 w-48 bg-gray-200 rounded-full mx-auto" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-2xl">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-bold text-gray-900">Order Lookup Notice</h2>
          <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
            {error || 'We could not find the requested order. It may have expired or the security link is incomplete.'}
          </p>
        </div>
        <div className="pt-2">
          <Link to="/shop">
            <Button variant="primary" size="md" leftIcon={<ShoppingBag className="w-4 h-4" />}>
              Return to Baby Bloom Shop
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-10">
      {/* Celebration Header */}
      <div className="bg-gradient-to-r from-rose-100/70 via-amber-50 to-emerald-50 rounded-3xl p-8 sm:p-10 border border-rose-100 text-center space-y-4 shadow-xs">
        <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-sm animate-scale-in">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 text-rose-600 text-xs font-semibold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            <span>Little Moments Bloom</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900">
            Thank You for Your Order!
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
            Your baby essentials have been received and recorded in our boutique system.
          </p>
        </div>

        {/* Order Reference Pill with Copy */}
        <div className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-2xl border border-rose-200/80 shadow-xs">
          <span className="text-xs text-gray-500">Order Reference:</span>
          <span className="font-mono text-sm sm:text-base font-bold text-rose-600">
            {order.orderReference}
          </span>
          <button
            type="button"
            onClick={handleCopyReference}
            className="p-1 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Copy order reference"
            aria-label="Copy order reference"
          >
            {copiedRef ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* WhatsApp Confirmation Action Banner */}
      <div className="bg-gradient-to-r from-emerald-50 via-emerald-100/40 to-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-300/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-lg font-bold text-emerald-950">
                Final Step: Send Order to WhatsApp
              </h2>
              <p className="text-xs text-emerald-800 leading-relaxed max-w-xl">
                Did your WhatsApp chat open automatically? If not, or if you closed it before tapping <strong>Send</strong>, please click the button below to complete your order confirmation with our boutique concierge.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <Button
              size="lg"
              variant="primary"
              onClick={handleOpenWhatsAppAgain}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 border-transparent shadow-md hover:shadow-emerald-200 font-semibold"
              leftIcon={<MessageCircle className="w-4 h-4" />}
            >
              Open WhatsApp Order
            </Button>
          </div>
        </div>

        <div className="pt-2 border-t border-emerald-200/60 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Store Status: <strong>{order.status}</strong></span>
          </div>
          <span className="text-[11px] text-emerald-700">
            Concierge Hotline: <strong>{STORE_CONFIG.phone}</strong>
          </span>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Information Card */}
        <div className="bg-white rounded-3xl p-6 border border-rose-100 shadow-xs space-y-4">
          <h3 className="font-serif text-base font-bold text-gray-900 flex items-center gap-2">
            <User className="w-4 h-4 text-rose-500" />
            <span>Customer Details</span>
          </h3>

          <div className="space-y-2 text-xs text-gray-600">
            <div>
              <span className="text-gray-400 block text-[11px]">Full Name</span>
              <strong className="text-gray-800 font-medium">{order.customerName}</strong>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="text-gray-400 block text-[11px]">Mobile Phone</span>
                <span className="text-gray-800 font-medium">{order.phone}</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[11px]">WhatsApp</span>
                <span className="text-gray-800 font-medium">{order.whatsappNumber}</span>
              </div>
            </div>

            <div className="pt-1">
              <span className="text-gray-400 block text-[11px]">Order Placed Date</span>
              <span className="text-gray-800">{formatDate(order.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Details Card */}
        <div className="bg-white rounded-3xl p-6 border border-rose-100 shadow-xs space-y-4">
          <h3 className="font-serif text-base font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-rose-500" />
            <span>Delivery Destination</span>
          </h3>

          <div className="space-y-2 text-xs text-gray-600">
            <div>
              <span className="text-gray-400 block text-[11px]">Street Address</span>
              <p className="text-gray-800 font-medium leading-relaxed">
                {order.deliveryAddress}
              </p>
            </div>

            <div>
              <span className="text-gray-400 block text-[11px]">City / Town</span>
              <span className="text-gray-800 font-medium">{order.city}</span>
            </div>

            {order.deliveryInstructions && (
              <div className="pt-1">
                <span className="text-gray-400 block text-[11px]">Instructions</span>
                <span className="text-gray-700 italic">{order.deliveryInstructions}</span>
              </div>
            )}

            {order.orderNotes && (
              <div className="pt-1">
                <span className="text-gray-400 block text-[11px]">Customer Notes</span>
                <span className="text-gray-700 italic">{order.orderNotes}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Purchased Items & Breakdown Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-rose-100 pb-4">
          <h3 className="font-serif text-lg font-bold text-gray-900">
            Order Items Breakdown
          </h3>
          <Badge variant="pink" size="sm">
            {order.totalQuantity} items total
          </Badge>
        </div>

        <div className="divide-y divide-rose-50">
          {items.map((item) => (
            <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-rose-50/50 shrink-0 border border-rose-100">
                <img
                  src={item.productImage || DEFAULT_PRODUCT_IMAGE}
                  alt={item.productName}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-0.5">
                <h4 className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                  {item.productName}
                </h4>
                {item.selectedVariant && (
                  <p className="text-[11px] text-gray-500">
                    Option: <span className="font-medium text-gray-700">{item.selectedVariant}</span>
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  {item.quantity} × {formatCurrency(item.unitPrice)}
                </p>
              </div>

              <div className="text-xs sm:text-sm font-bold text-gray-900 text-right">
                {formatCurrency(item.itemSubtotal)}
              </div>
            </div>
          ))}
        </div>

        {/* Totals Section */}
        <div className="pt-4 border-t border-rose-100 space-y-2.5 text-xs text-gray-600">
          <div className="flex justify-between">
            <span>Items Subtotal</span>
            <span className="font-bold text-gray-900">{formatCurrency(order.subtotal)}</span>
          </div>

          <div className="flex justify-between items-center">
            <span>Island-wide Delivery</span>
            <span className="font-medium text-amber-700 bg-amber-50 border border-amber-200/50 px-2.5 py-0.5 rounded-full text-[11px]">
              {STORE_CONFIG.deliveryFeeNotice}
            </span>
          </div>

          <div className="pt-3 border-t border-rose-100 flex justify-between items-baseline text-sm font-bold text-gray-900">
            <span className="font-serif text-base">Order Total (Excluding Delivery)</span>
            <span className="font-serif text-2xl text-rose-600">
              {formatCurrency(order.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
        <Link to="/shop">
          <Button variant="secondary" size="md" leftIcon={<ShoppingBag className="w-4 h-4" />}>
            Continue Shopping
          </Button>
        </Link>

        <Button
          variant="primary"
          size="md"
          onClick={handleOpenWhatsAppAgain}
          className="bg-emerald-600 hover:bg-emerald-700 border-transparent shadow-xs"
          leftIcon={<MessageCircle className="w-4 h-4" />}
        >
          Open WhatsApp Confirmation Again
        </Button>
      </div>
    </div>
  )
}
