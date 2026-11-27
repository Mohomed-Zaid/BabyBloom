import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Star, ShoppingBag, Eye, AlertOctagon } from 'lucide-react'
import type { Product } from '../../types'
import { formatCurrency } from '../../utils/formatters'
import { Badge } from '../common/Badge'
import { DEFAULT_PRODUCT_IMAGE } from '../../services/productService'
import { useCart } from '../../hooks/useCart'

export interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
  onToggleWishlist?: (product: Product) => void
  isWishlisted?: boolean
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}) => {
  const { addToCart } = useCart()
  const [imgSrc, setImgSrc] = useState(
    product.images && product.images.length > 0 ? product.images[0] : DEFAULT_PRODUCT_IMAGE
  )

  const discountPercent = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0

  const isAvailable = product.inStock && product.stockQuantity > 0

  return (
    <div className="group bg-white rounded-3xl border border-rose-100/70 overflow-hidden shadow-xs hover:shadow-xl hover:shadow-rose-100/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
      {/* Image Container with Link */}
      <div className="relative aspect-square w-full bg-gradient-to-b from-amber-50/40 via-rose-50/20 to-white overflow-hidden p-6 flex items-center justify-center">
        <Link
          to={`/product/${product.slug}`}
          className="w-full h-full flex items-center justify-center overflow-hidden focus:outline-none"
        >
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgSrc(DEFAULT_PRODUCT_IMAGE)}
            className={`w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500 ease-out ${
              !isAvailable ? 'opacity-60 grayscale-[30%]' : ''
            }`}
            loading="lazy"
          />
        </Link>

        {/* Badges Overlay */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10 pointer-events-none">
          {!isAvailable ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gray-800 text-white shadow-xs">
              <AlertOctagon className="w-3 h-3" />
              Out of Stock
            </span>
          ) : (
            <>
              {discountPercent > 0 && (
                <span className="inline-flex items-center text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500 text-white shadow-xs">
                  Save {discountPercent}%
                </span>
              )}
              {product.badge && product.badge !== 'Out of Stock' && (
                <Badge variant={product.badge === 'Sale' ? 'pink' : 'cream'} size="sm">
                  {product.badge}
                </Badge>
              )}
              {product.isNewArrival && discountPercent === 0 && !product.badge && (
                <Badge variant="cream" size="sm">
                  New Arrival
                </Badge>
              )}
            </>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            onToggleWishlist?.(product)
          }}
          className={`absolute top-3.5 right-3.5 p-2 rounded-full backdrop-blur-md transition-all shadow-xs z-10 ${
            isWishlisted
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-gray-400 hover:text-rose-500 hover:bg-white'
          }`}
          aria-label="Save to Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>

        {/* Hover Quick View Pill (desktop) */}
        <div className="absolute inset-x-4 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none hidden sm:block">
          <Link
            to={`/product/${product.slug}`}
            className="w-full pointer-events-auto bg-white/95 backdrop-blur-md text-gray-800 text-xs font-semibold py-2.5 rounded-full shadow-md flex items-center justify-center gap-1.5 hover:bg-rose-50 hover:text-rose-600 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </Link>
        </div>
      </div>

      {/* Details Area */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-3 bg-white">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
            <Link
              to={`/category/${product.categorySlug}`}
              className="text-[11px] font-semibold text-rose-400 hover:text-rose-600 uppercase tracking-wider transition-colors"
            >
              {product.category}
            </Link>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-gray-700 text-xs">
                {product.rating ? product.rating.toFixed(1) : '5.0'}
              </span>
              <span className="text-[11px] text-gray-400">
                ({product.reviewCount || 12})
              </span>
            </div>
          </div>

          {/* Product Title */}
          <h3 className="font-medium text-gray-900 text-sm line-clamp-2 leading-snug group-hover:text-rose-600 transition-colors">
            <Link to={`/product/${product.slug}`}>{product.name}</Link>
          </h3>

          <p className="text-xs text-gray-500 line-clamp-2 mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price & Action Button */}
        <div className="pt-3 border-t border-rose-50 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base font-bold text-gray-900">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-gray-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
              title="View Product Details"
            >
              <span>View</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                if (onAddToCart) {
                  onAddToCart(product)
                } else {
                  addToCart(product, 1)
                }
              }}
              disabled={!isAvailable}
              className={`p-2 rounded-full shadow-xs transition-colors ${
                isAvailable
                  ? 'bg-rose-400 hover:bg-rose-500 text-white cursor-pointer'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
              title={isAvailable ? 'Add to Cart' : 'Currently Out of Stock'}
              aria-label={isAvailable ? 'Add to Cart' : 'Currently Out of Stock'}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
