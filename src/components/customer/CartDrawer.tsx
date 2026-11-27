import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react'
import { useCart } from '../../hooks/useCart'
import { formatCurrency } from '../../utils/formatters'
import { Button } from '../common/Button'
import { DEFAULT_PRODUCT_IMAGE } from '../../services/productService'

export const CartDrawer: React.FC = () => {
  const {
    cartItems,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    hasUnavailableItems,
  } = useCart()

  const navigate = useNavigate()

  // Listen for Escape key to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDrawerOpen, closeDrawer])

  const handleNavigateToCart = () => {
    closeDrawer()
    navigate('/cart')
  }

  const handleNavigateToShop = () => {
    closeDrawer()
    navigate('/shop')
  }

  const handleNavigateToCheckout = () => {
    closeDrawer()
    navigate('/checkout')
  }

  if (!isDrawerOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-modal="true" role="dialog">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#faf7f2] flex flex-col shadow-2xl border-l border-rose-100 transform transition-transform duration-300 ease-in-out">
          {/* Header */}
          <div className="p-5 bg-white border-b border-rose-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-gray-900">Your Shopping Bag</h2>
                <p className="text-[11px] text-gray-500">
                  {totalItems === 0
                    ? 'Bag is empty'
                    : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} ready for baby`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeDrawer}
              className="p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-rose-50 transition-colors focus:outline-none"
              aria-label="Close cart drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Unavailable Items Alert */}
          {hasUnavailableItems && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center gap-2 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Some items in your cart are currently out of stock. Please adjust to proceed.</span>
            </div>
          )}

          {/* Body: Items or Empty State */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-20 h-20 rounded-full bg-rose-100 text-rose-400 flex items-center justify-center text-3xl shadow-xs">
                  🧸
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-xl font-bold text-gray-900">
                    Your Cart is Empty
                  </h3>
                  <p className="text-xs text-gray-500 max-w-xs leading-relaxed">
                    Treat your little one to soothing organic rompers, developmental toys, and gentle care essentials.
                  </p>
                </div>
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleNavigateToShop}
                    leftIcon={<ShoppingBag className="w-4 h-4" />}
                  >
                    Explore Collections
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {cartItems.map((item) => {
                  const isItemOutOfStock =
                    !item.product.inStock || item.product.stockQuantity <= 0
                  const isMaxStockReached =
                    !isItemOutOfStock && item.quantity >= item.product.stockQuantity
                  const itemThumbnail =
                    item.product.images && item.product.images.length > 0
                      ? item.product.images[0]
                      : DEFAULT_PRODUCT_IMAGE

                  return (
                    <div
                      key={item.id}
                      className={`bg-white rounded-2xl p-3.5 border transition-all ${
                        isItemOutOfStock
                          ? 'border-red-200 bg-red-50/20'
                          : 'border-rose-100 shadow-xs'
                      }`}
                    >
                      <div className="flex gap-3">
                        {/* Thumbnail */}
                        <Link
                          to={`/product/${item.product.slug}`}
                          onClick={closeDrawer}
                          className="w-18 h-18 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-rose-50/50 shrink-0 border border-rose-100"
                        >
                          <img
                            src={itemThumbnail}
                            alt={item.product.name}
                            className={`w-full h-full object-cover ${
                              isItemOutOfStock ? 'opacity-50 grayscale' : ''
                            }`}
                          />
                        </Link>

                        {/* Info & Controls */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-1">
                              <h4 className="text-xs font-semibold text-gray-900 leading-snug truncate">
                                <Link
                                  to={`/product/${item.product.slug}`}
                                  onClick={closeDrawer}
                                  className="hover:text-rose-600 transition-colors"
                                >
                                  {item.product.name}
                                </Link>
                              </h4>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="p-1 text-gray-400 hover:text-red-500 rounded-md transition-colors shrink-0"
                                title="Remove item"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {item.selectedVariant && (
                              <p className="text-[11px] text-gray-500">
                                Variant: <span className="font-medium text-gray-700">{item.selectedVariant}</span>
                              </p>
                            )}

                            {isItemOutOfStock ? (
                              <span className="inline-block mt-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                                Currently Out of Stock
                              </span>
                            ) : (
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-bold text-gray-900">
                                  {formatCurrency(item.product.price)}
                                </span>
                                {item.product.compareAtPrice && (
                                  <span className="text-[10px] text-gray-400 line-through">
                                    {formatCurrency(item.product.compareAtPrice)}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Controls Row */}
                          <div className="flex items-center justify-between pt-2 border-t border-rose-50 mt-2">
                            {/* Quantity Controls */}
                            <div className="flex items-center border border-rose-200 rounded-full bg-white px-2 py-0.5 shadow-2xs">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                className="p-1 rounded-full text-gray-500 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed"
                                aria-label="Decrease quantity"
                                title={item.quantity <= 1 ? 'Minimum quantity is 1 (use trash to remove)' : 'Decrease quantity'}
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-gray-800">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={isItemOutOfStock || item.quantity >= item.product.stockQuantity}
                                className="p-1 rounded-full text-gray-500 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed"
                                aria-label="Increase quantity"
                                title={isMaxStockReached ? `Available stock limit reached (${item.product.stockQuantity})` : 'Increase quantity'}
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Item Subtotal */}
                            <span className="text-xs font-bold text-gray-900">
                              {formatCurrency(item.product.price * item.quantity)}
                            </span>
                          </div>

                          {isMaxStockReached && !isItemOutOfStock && (
                            <p className="text-[10px] text-amber-600 font-medium mt-1">
                              Max available stock in nursery ({item.product.stockQuantity})
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer / Summary */}
          {cartItems.length > 0 && (
            <div className="p-5 bg-white border-t border-rose-100 space-y-4 shrink-0 shadow-lg">
              {/* Cost breakdown */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-gray-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Island-wide Delivery</span>
                  <span className="font-medium text-rose-500">Calculated at checkout</span>
                </div>
                <div className="pt-2 border-t border-rose-100 flex justify-between items-baseline font-bold">
                  <span className="font-serif text-sm text-gray-900">Estimated Total</span>
                  <span className="font-serif text-lg text-rose-600">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <Button
                  size="md"
                  variant="primary"
                  className="w-full justify-center"
                  disabled={hasUnavailableItems}
                  onClick={handleNavigateToCheckout}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Proceed to Checkout
                </Button>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full justify-center"
                    onClick={handleNavigateToCart}
                  >
                    View Cart
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full justify-center"
                    onClick={closeDrawer}
                  >
                    Keep Shopping
                  </Button>
                </div>
              </div>

              {/* Reassurance */}
              <div className="text-[11px] text-center text-gray-400 flex items-center justify-center gap-1.5 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Gentle packaging & secure checkout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}