import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  Truck,
  MessageCircle,
  AlertTriangle,
  Lock,
} from 'lucide-react'
import { useCart } from '../../hooks/useCart'
import { formatCurrency } from '../../utils/formatters'
import { validateSriLankanPhone } from '../../utils/phoneValidation'
import { generateWhatsAppOrderUrl } from '../../utils/whatsapp'
import { createOrder } from '../../services/orderService'
import { STORE_CONFIG } from '../../config/store'
import { Button } from '../../components/common/Button'
import { DEFAULT_PRODUCT_IMAGE } from '../../services/productService'
import type { CustomerCheckoutFormData, CreateOrderPayloadItem } from '../../types'

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate()
  const { cartItems, totalItems, subtotal, hasUnavailableItems, clearCart } = useCart()

  const [formData, setFormData] = useState<CustomerCheckoutFormData>({
    fullName: '',
    phone: '',
    whatsappNumber: '',
    sameAsPhone: true,
    deliveryAddress: '',
    city: '',
    deliveryInstructions: '',
    orderNotes: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Empty cart redirect / fallback
  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center mx-auto text-4xl shadow-xs">
          🧸
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-gray-900">Your Cart is Empty</h1>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            You do not have any items in your shopping bag to checkout. Please explore our gentle collections.
          </p>
        </div>
        <Link to="/shop">
          <Button variant="primary" size="lg" leftIcon={<ShoppingBag className="w-4 h-4" />}>
            Explore Boutique Collections
          </Button>
        </Link>
      </div>
    )
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Full Name
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Please enter your full name.'
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = 'Full name must be at least 3 characters long.'
    }

    // Phone Number (Sri Lanka validation)
    const phoneValidation = validateSriLankanPhone(formData.phone)
    if (!phoneValidation.isValid) {
      newErrors.phone = phoneValidation.error || 'Please enter a valid Sri Lankan phone number.'
    }

    // WhatsApp Number (if different from mobile)
    if (!formData.sameAsPhone) {
      if (!formData.whatsappNumber.trim()) {
        newErrors.whatsappNumber = 'Please enter your WhatsApp number.'
      } else {
        const waValidation = validateSriLankanPhone(formData.whatsappNumber)
        if (!waValidation.isValid) {
          newErrors.whatsappNumber = waValidation.error || 'Please enter a valid WhatsApp number.'
        }
      }
    }

    // Delivery Address
    if (!formData.deliveryAddress.trim()) {
      newErrors.deliveryAddress = 'Please enter your full street delivery address.'
    } else if (formData.deliveryAddress.trim().length < 10) {
      newErrors.deliveryAddress = 'Please provide a detailed address including house or street number.'
    }

    // City
    if (!formData.city.trim()) {
      newErrors.city = 'Please enter your delivery city or town.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)

    if (hasUnavailableItems) {
      setSubmitError('Your cart contains out-of-stock items. Please return to the cart to adjust them.')
      return
    }

    if (!validateForm()) {
      const firstErrorKey = Object.keys(errors)[0]
      const element = document.getElementById(firstErrorKey)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
      return
    }

    setIsSubmitting(true)

    try {
      const phoneValidation = validateSriLankanPhone(formData.phone)
      const waValidation = formData.sameAsPhone
        ? phoneValidation
        : validateSriLankanPhone(formData.whatsappNumber)

      // Build payload items from cart
      const payloadItems: CreateOrderPayloadItem[] = cartItems.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
        selected_variant: item.selectedVariant || 'Standard Edition',
      }))

      // Call secure server RPC
      const result = await createOrder({
        customer_name: formData.fullName.trim(),
        phone: phoneValidation.displayFormat,
        whatsapp_number: waValidation.displayFormat,
        delivery_address: formData.deliveryAddress.trim(),
        city: formData.city.trim(),
        delivery_instructions: formData.deliveryInstructions.trim() || undefined,
        order_notes: formData.orderNotes.trim() || undefined,
        items: payloadItems,
      })

      if (!result.success || !result.order) {
        setSubmitError(result.error || 'Failed to place order. Your cart has been preserved.')
        setIsSubmitting(false)
        return
      }

      const createdOrder = result.order
      const orderItems = createdOrder.items || []

      // Generate pre-filled WhatsApp confirmation URL
      const whatsappUrl = generateWhatsAppOrderUrl(createdOrder, orderItems, STORE_CONFIG.whatsappNumber)

      // Clear the cart now that DB order creation is verified
      clearCart()

      // Attempt to open WhatsApp in a new tab
      try {
        window.open(whatsappUrl, '_blank')
      } catch (err) {
        console.warn('Pop-up blocker may have prevented automatic WhatsApp opening:', err)
      }

      // Navigate to dedicated Order Confirmation page with secure tokens
      navigate(
        `/order-confirmation?ref=${encodeURIComponent(
          createdOrder.orderReference
        )}&token=${encodeURIComponent(createdOrder.accessToken)}`,
        { replace: true }
      )
    } catch (err) {
      console.error('[CheckoutPage] submit error:', err)
      setSubmitError('A connection error occurred. Your shopping cart has been safely preserved.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50/80 hover:bg-rose-100 px-4 py-2 rounded-full transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Shopping Cart</span>
        </Link>

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Lock className="w-3.5 h-3.5 text-emerald-600" />
          <span className="hidden sm:inline">256-Bit Encrypted Baby Bloom Checkout</span>
        </div>
      </div>

      {/* Page Title */}
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900">
          Complete Your Order
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Provide your delivery details. We will package your baby essentials with gentle care and confirm through WhatsApp.
        </p>
      </div>

      {/* Global Error Banner */}
      {submitError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3 shadow-xs animate-shake">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-red-800">
            <h4 className="font-bold">Unable to process order</h4>
            <p className="leading-relaxed">{submitError}</p>
          </div>
        </div>
      )}

      {/* Unavailable Items Warning */}
      {hasUnavailableItems && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-amber-800">
            <h4 className="font-bold">Cart requires adjustment</h4>
            <p className="leading-relaxed">
              Some items in your cart are currently out of stock or exceed inventory. Please{' '}
              <Link to="/cart" className="underline font-semibold text-amber-900">
                return to your cart
              </Link>{' '}
              to remove or adjust them before completing checkout.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmitOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Customer Details Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Customer & Contact Information */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-xs space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-rose-100">
                <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center text-xs font-bold">
                  1
                </div>
                <h2 className="font-serif text-lg font-bold text-gray-900">
                  Customer & Contact Details
                </h2>
              </div>

              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  placeholder="e.g. Kasun Jayawardena"
                  value={formData.fullName}
                  onChange={(e) => {
                    setFormData({ ...formData, fullName: e.target.value })
                    if (errors.fullName) setErrors({ ...errors, fullName: '' })
                  }}
                  className={`w-full bg-amber-50/30 border rounded-2xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.fullName
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-rose-100 focus:border-rose-400 focus:ring-rose-200'
                  }`}
                />
                {errors.fullName && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.fullName}</p>
                )}
              </div>

              {/* Mobile Phone Number */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Mobile Number (Sri Lanka) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  placeholder="e.g. 072 444 2442 or +94 72 444 2442"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value })
                    if (errors.phone) setErrors({ ...errors, phone: '' })
                  }}
                  className={`w-full bg-amber-50/30 border rounded-2xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.phone
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-rose-100 focus:border-rose-400 focus:ring-rose-200'
                  }`}
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Supports Sri Lankan formats: 07X XXX XXXX, +94 7X XXX XXXX, or 947XXXXXXXX.
                </p>
                {errors.phone && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.phone}</p>
                )}
              </div>

              {/* WhatsApp Checkbox */}
              <div className="pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-gray-700 select-none">
                  <input
                    type="checkbox"
                    checked={formData.sameAsPhone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sameAsPhone: e.target.checked,
                        whatsappNumber: e.target.checked ? '' : formData.whatsappNumber,
                      })
                    }
                    className="w-4 h-4 rounded text-rose-500 focus:ring-rose-300 border-rose-200"
                  />
                  <span>WhatsApp number is the same as this mobile number</span>
                </label>
              </div>

              {/* Separate WhatsApp Field (if unchecked) */}
              {!formData.sameAsPhone && (
                <div className="pt-2 animate-fade-in">
                  <label
                    htmlFor="whatsappNumber"
                    className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
                  >
                    Dedicated WhatsApp Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="whatsappNumber"
                    type="tel"
                    required={!formData.sameAsPhone}
                    placeholder="e.g. 072 444 2442 or +94 72 444 2442"
                    value={formData.whatsappNumber}
                    onChange={(e) => {
                      setFormData({ ...formData, whatsappNumber: e.target.value })
                      if (errors.whatsappNumber) setErrors({ ...errors, whatsappNumber: '' })
                    }}
                    className={`w-full bg-amber-50/30 border rounded-2xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                      errors.whatsappNumber
                        ? 'border-red-300 focus:ring-red-200'
                        : 'border-rose-100 focus:border-rose-400 focus:ring-rose-200'
                    }`}
                  />
                  {errors.whatsappNumber && (
                    <p className="text-xs text-red-600 mt-1 font-medium">
                      {errors.whatsappNumber}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Step 2: Island-wide Delivery Address */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-xs space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-rose-100">
                <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <h2 className="font-serif text-lg font-bold text-gray-900">
                  Delivery Address in Sri Lanka
                </h2>
              </div>

              {/* Street Address */}
              <div>
                <label
                  htmlFor="deliveryAddress"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Full Delivery Address <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="deliveryAddress"
                  rows={3}
                  required
                  placeholder="House / Apartment number, building name, street name, and neighborhood"
                  value={formData.deliveryAddress}
                  onChange={(e) => {
                    setFormData({ ...formData, deliveryAddress: e.target.value })
                    if (errors.deliveryAddress) setErrors({ ...errors, deliveryAddress: '' })
                  }}
                  className={`w-full bg-amber-50/30 border rounded-2xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.deliveryAddress
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-rose-100 focus:border-rose-400 focus:ring-rose-200'
                  }`}
                />
                {errors.deliveryAddress && (
                  <p className="text-xs text-red-600 mt-1 font-medium">
                    {errors.deliveryAddress}
                  </p>
                )}
              </div>

              {/* City / District */}
              <div>
                <label
                  htmlFor="city"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  City / Town <span className="text-rose-500">*</span>
                </label>
                <input
                  id="city"
                  type="text"
                  required
                  placeholder="e.g. Colombo, Kandy, Galle, Negombo, Dehiwala"
                  value={formData.city}
                  onChange={(e) => {
                    setFormData({ ...formData, city: e.target.value })
                    if (errors.city) setErrors({ ...errors, city: '' })
                  }}
                  className={`w-full bg-amber-50/30 border rounded-2xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.city
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-rose-100 focus:border-rose-400 focus:ring-rose-200'
                  }`}
                />
                {errors.city && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.city}</p>
                )}
              </div>

              {/* Delivery Instructions (Optional) */}
              <div>
                <label
                  htmlFor="deliveryInstructions"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Delivery Instructions <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="deliveryInstructions"
                  type="text"
                  placeholder="e.g. Ring bell, gate code, leave with security, call before arrival"
                  value={formData.deliveryInstructions}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryInstructions: e.target.value })
                  }
                  className="w-full bg-amber-50/30 border border-rose-100 rounded-2xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-400"
                />
              </div>

              {/* Order Notes (Optional) */}
              <div>
                <label
                  htmlFor="orderNotes"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Order Notes / Gift Message <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  id="orderNotes"
                  rows={2}
                  placeholder="e.g. Gift wrapping requested, baby shower note, etc."
                  value={formData.orderNotes}
                  onChange={(e) => setFormData({ ...formData, orderNotes: e.target.value })}
                  className="w-full bg-amber-50/30 border border-rose-100 rounded-2xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-400"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary & WhatsApp Confirmation CTA */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm space-y-6 sticky top-24">
              <div className="flex items-center justify-between border-b border-rose-100 pb-4">
                <h2 className="font-serif text-xl font-bold text-gray-900">Order Summary</h2>
                <span className="text-xs font-semibold text-rose-500 bg-rose-50 px-3 py-1 rounded-full">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'}
                </span>
              </div>

              {/* Items List Snapshot */}
              <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1 divide-y divide-rose-50">
                {cartItems.map((item) => {
                  const thumbnail =
                    item.product.images && item.product.images.length > 0
                      ? item.product.images[0]
                      : DEFAULT_PRODUCT_IMAGE

                  return (
                    <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-rose-50/50 shrink-0 border border-rose-100">
                        <img
                          src={thumbnail}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-medium text-gray-900 truncate">
                          {item.product.name}
                        </h4>
                        {item.selectedVariant && (
                          <p className="text-[11px] text-gray-500 truncate">
                            {item.selectedVariant}
                          </p>
                        )}
                        <p className="text-xs text-gray-500 mt-0.5">
                          {item.quantity} × {formatCurrency(item.product.price)}
                        </p>
                      </div>
                      <div className="text-xs font-bold text-gray-900 text-right shrink-0">
                        {formatCurrency(item.product.price * item.quantity)}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Price Calculation Breakdown */}
              <div className="space-y-3 pt-4 border-t border-rose-100 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Order Subtotal ({totalItems} items)</span>
                  <span className="font-bold text-gray-900">{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex justify-between items-start gap-2">
                  <span>Island-wide Delivery</span>
                  <span className="text-right text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/60 px-2.5 py-0.5 rounded-full">
                    {STORE_CONFIG.deliveryFeeNotice}
                  </span>
                </div>

                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Our boutique concierge will calculate the exact courier charge based on your delivery city and package weight upon WhatsApp confirmation.
                </p>

                <div className="pt-3 border-t border-rose-100 flex justify-between items-baseline text-sm font-bold text-gray-900">
                  <span className="font-serif text-base">Estimated Total</span>
                  <div className="text-right">
                    <span className="font-serif text-2xl text-rose-600">
                      {formatCurrency(subtotal)}
                    </span>
                    <span className="text-[10px] block text-gray-400 font-normal">
                      + Delivery fee confirmed on WhatsApp
                    </span>
                  </div>
                </div>
              </div>

              {/* WhatsApp Checkout Explanation Card */}
              <div className="bg-gradient-to-tr from-emerald-50 via-emerald-50/50 to-white rounded-2xl p-4 border border-emerald-200/80 text-xs space-y-2 text-emerald-950">
                <div className="flex items-center gap-2 font-bold text-emerald-800">
                  <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>How Baby Bloom WhatsApp Ordering Works:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-emerald-900 leading-relaxed pl-1">
                  <li>Clicking below creates your unique order reference securely in our database.</li>
                  <li>WhatsApp will open with your pre-formatted order summary.</li>
                  <li>
                    <strong>Important:</strong> You must press <strong>Send</strong> in WhatsApp to confirm with our boutique concierge.
                  </li>
                </ol>
              </div>

              {/* Place Order CTA Button */}
              <div>
                <Button
                  type="submit"
                  size="lg"
                  variant="primary"
                  className="w-full justify-center bg-emerald-600 hover:bg-emerald-700 border-transparent shadow-md hover:shadow-emerald-200"
                  disabled={isSubmitting || hasUnavailableItems}
                  isLoading={isSubmitting}
                  leftIcon={<MessageCircle className="w-4 h-4" />}
                >
                  {isSubmitting
                    ? 'Creating Order Securely...'
                    : 'Place Order & Confirm via WhatsApp'}
                </Button>
              </div>

              {/* Trust & Assurance Badges */}
              <div className="pt-2 text-center text-[11px] text-gray-400 space-y-2">
                <div className="flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>No upfront online card payments required</span>
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-rose-400" />
                  <span>Direct courier delivery across all 25 districts in Sri Lanka</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
