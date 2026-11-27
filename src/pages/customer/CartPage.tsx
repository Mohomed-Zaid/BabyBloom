import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  ShoppingBag,
  AlertTriangle,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react'
import type { CartItem } from '../../types'
import { useCart } from '../../hooks/useCart'
import { formatCurrency } from '../../utils/formatters'
import { Button } from '../../components/common/Button'
import { DEFAULT_PRODUCT_IMAGE } from '../../services/productService'

export const CartPage: React.FC = () => {
  const navigate = useNavigate()
  const {
    cartItems,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    hasUnavailableItems,
  } = useCart()

  const [clearConfirmOpen, setClearConfirmOpen] = useState(false)
  const [promoCode, setPromoCode] = useState('')
  const [promoNotice, setPromoNotice] = useState<string | null>(null)

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault()
    if (!promoCode.trim()) return

    if (promoCode.trim().toUpperCase() === 'BLOOM10') {
      setPromoNotice('Promo code BLOOM10 will be automatically deducted at checkout in Phase 5!')
    } else {
      setPromoNotice('Promo code not recognised. Try BLOOM10 for 10% off at checkout.')
    }
  }

  const handleClearCart = () => {
    clearCart()
    setClearConfirmOpen(false)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-rose-100 pb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900">
            Your Shopping Cart
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Carefully curated baby essentials ready for island-wide delivery.
          </p>
        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50/80 hover:bg-rose-100/80 px-4 py-2.5 rounded-full transition-colors w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {/* Unavailable Items Banner */}
      {hasUnavailableItems && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-amber-900">
            <h4 className="font-bold">Items requiring attention</h4>
            <p className="leading-relaxed">
              One or more items in your cart are currently out of stock. Please remove or adjust them before proceeding to checkout.
            </p>
          </div>
        </div>
      )}

      {cartItems.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-xs divide-y divide-rose-100">
              {cartItems.map((item: CartItem) => {
                const isOutOfStock =
                  !item.product.inStock || item.product.stockQuantity <= 0
                const isMaxStockReached =
                  !isOutOfStock && item.quantity >= item.product.stockQuantity
                const thumbnail =
                  item.product.images && item.product.images.length > 0
                    ? item.product.images[0]
                    : DEFAULT_PRODUCT_IMAGE

                return (
                  <div
                    key={item.id}
                    className={`py-6 first:pt-0 last:pb-0 flex flex-col sm:flex-row gap-5 items-center ${
                      isOutOfStock ? 'opacity-85' : ''
                    }`}
                  >
                    {/* Image */}
                    <Link
                      to={`/product/${item.product.slug}`}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-rose-50/50 shrink-0 border border-rose-100 relative group"
                    >
                      <img
                        src={thumbnail}
                        alt={item.product.name}
                        className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                          isOutOfStock ? 'grayscale-[50%]' : ''
                        }`}
                      />
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center p-1 text-center">
                          <span className="text-[10px] font-bold text-white bg-red-600 px-2 py-0.5 rounded-full">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Details */}
                    <div className="flex-1 space-y-1.5 text-center sm:text-left w-full min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                        {item.product.category}
                      </span>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base leading-snug">
                        <Link
                          to={`/product/${item.product.slug}`}
                          className="hover:text-rose-600 transition-colors"
                        >
                          {item.product.name}
                        </Link>
                      </h3>

                      {item.selectedVariant && (
                        <div className="text-xs text-gray-500">
                          Option: <span className="text-gray-700 font-medium">{item.selectedVariant}</span>
                        </div>
                      )}

                      {/* Pricing */}
                      <div className="flex items-center justify-center sm:justify-start gap-2 pt-0.5">
                        <span className="text-sm font-bold text-gray-900">
                          {formatCurrency(item.product.price)}
                        </span>
                        {item.product.compareAtPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            {formatCurrency(item.product.compareAtPrice)}
                          </span>
                        )}
                        <span className="text-xs text-gray-400">each</span>
                      </div>

                      {/* Warnings */}
                      {isOutOfStock ? (
                        <p className="text-xs font-semibold text-red-600">
                          This item is no longer available. Please remove it from your cart.
                        </p>
                      ) : isMaxStockReached ? (
                        <p className="text-[11px] text-amber-600 font-medium">
                          Maximum available nursery stock reached ({item.product.stockQuantity} units)
                        </p>
                      ) : null}
                    </div>

                    {/* Quantity Controls & Actions */}
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-rose-50">
                      {/* Quantity Counter */}
                      <div className="flex items-center border border-rose-200 rounded-full bg-white px-2 py-1 shadow-xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-1.5 rounded-full text-gray-500 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          aria-label="Decrease quantity"
                          title={
                            item.quantity <= 1
                              ? 'Minimum quantity is 1 (use trash to remove)'
                              : 'Decrease quantity'
                          }
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={isOutOfStock || item.quantity >= item.product.stockQuantity}
                          className="p-1.5 rounded-full text-gray-500 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          aria-label="Increase quantity"
                          title={
                            isMaxStockReached
                              ? `Maximum stock reached (${item.product.stockQuantity})`
                              : 'Increase quantity'
                          }
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Item Subtotal */}
                      <div className="text-sm font-bold text-gray-900 min-w-24 text-right">
                        {formatCurrency(item.product.price * item.quantity)}
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
                        title="Remove item"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Clear Cart Action Bar */}
            <div className="flex items-center justify-between px-2 pt-2">
              <button
                type="button"
                onClick={() => setClearConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Entire Cart</span>
              </button>

              <span className="text-xs text-gray-400">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} in shopping bag
              </span>
            </div>
          </div>

          {/* Right Column: Order Summary & Checkout */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-sm space-y-5">
              <h2 className="font-serif text-xl font-bold text-gray-900">Order Summary</h2>

              {/* Promo Code Form */}
              <form onSubmit={handleApplyPromo} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Discount code (e.g. BLOOM10)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 bg-amber-50/40 border border-rose-200 rounded-full px-4 py-2 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300 uppercase"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    Apply
                  </Button>
                </div>
                {promoNotice && (
                  <span className="text-[11px] text-rose-600 font-semibold block leading-tight">
                    {promoNotice}
                  </span>
                )}
              </form>

              {/* Cost Breakdown */}
              <div className="space-y-3 pt-3 border-t border-rose-100 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Items Subtotal ({totalItems})</span>
                  <span className="font-semibold text-gray-800">{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Island-wide Delivery</span>
                  <span className="font-medium text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full text-[11px]">
                    Calculated at checkout
                  </span>
                </div>

                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Delivery charges are calculated based on your exact district and delivery address during checkout.
                </p>

                <div className="pt-3 border-t border-rose-100 flex justify-between items-baseline text-sm font-bold text-gray-900">
                  <span className="font-serif text-base">Estimated Total</span>
                  <span className="font-serif text-2xl text-rose-600">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>

              {/* Checkout Action Button */}
              <div className="pt-2">
                <Button
                  size="lg"
                  variant="primary"
                  className="w-full justify-center"
                  disabled={hasUnavailableItems}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => navigate('/checkout')}
                >
                  {hasUnavailableItems ? 'Resolve Out of Stock Items' : 'Proceed to Checkout'}
                </Button>
              </div>

              <div className="pt-2 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Secure island-wide fulfillment</span>
              </div>
            </div>

            {/* Assurance Highlights */}
            <div className="bg-rose-50/50 rounded-2xl p-4 border border-rose-100/60 space-y-3">
              <div className="flex items-center gap-3 text-xs text-gray-700">
                <Truck className="w-5 h-5 text-rose-500 shrink-0" />
                <div>
                  <span className="font-semibold block text-gray-900">Sri Lanka Courier Assurance</span>
                  Delivered safely to your doorstep within 2-4 business days.
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-700 pt-2 border-t border-rose-100/60">
                <RotateCcw className="w-5 h-5 text-rose-500 shrink-0" />
                <div>
                  <span className="font-semibold block text-gray-900">14-Day Gentle Exchanges</span>
                  Hassle-free sizing exchanges for nursery apparel and swaddles.
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty Cart State */
        <div className="bg-white rounded-3xl p-12 sm:p-16 text-center border border-rose-100 shadow-xs max-w-lg mx-auto space-y-4">
          <div className="w-20 h-20 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center mx-auto text-4xl shadow-xs">
            🧸
          </div>
          <h2 className="font-serif text-2xl font-bold text-gray-900">Your Cart is Currently Empty</h2>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
            Looks like you haven&apos;t added any baby essentials yet. Explore our gentle nursery collections,
            organic clothing, and safe developmental toys!
          </p>
          <div className="pt-4">
            <Link to="/shop">
              <Button size="md" variant="primary" leftIcon={<ShoppingBag className="w-4 h-4" />}>
                Browse Collections
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Clear Cart Confirmation Dialog */}
      {clearConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-sm w-full border border-rose-100 shadow-2xl space-y-4 animate-scale-in">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-serif text-xl font-bold text-gray-900">Clear Shopping Cart?</h3>
              <p className="text-xs text-gray-500">
                Are you sure you want to remove all {totalItems} items from your shopping bag?
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setClearConfirmOpen(false)}
                className="w-full"
              >
                Cancel
              </Button>
              <button
                type="button"
                onClick={handleClearCart}
                className="w-full py-2.5 px-4 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}