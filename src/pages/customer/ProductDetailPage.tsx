import React, { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Star,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  Plus,
  Minus,
  MessageCircle,
  ShoppingBag,
  AlertOctagon,
} from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { ProductCard } from '../../components/customer/ProductCard'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import type { Product } from '../../types'
import {
  fetchProductBySlug,
  fetchRelatedProducts,
  DEFAULT_PRODUCT_IMAGE,
} from '../../services/productService'
import { useCart } from '../../hooks/useCart'
import { getCleanWhatsAppNumber } from '../../config/store'

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const { addToCart } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, setSelectedVariant] = useState<string>('Standard Edition')
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addedToast, setAddedToast] = useState(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadProductData = useCallback(async () => {
    if (!slug) return

    try {
      const prodRes = await fetchProductBySlug(slug)
      if (prodRes.error) throw prodRes.error

      setProduct(prodRes.data)
      setError(null)
      setSelectedImageIndex(0)
      setQuantity(1)

      if (prodRes.data) {
        const relRes = await fetchRelatedProducts(
          prodRes.data.categorySlug,
          prodRes.data.id,
          4
        )
        setRelatedProducts(relRes.data || [])
      }
    } catch (err: any) {
      console.error(`[ProductDetailPage] load error (${slug}):`, err)
      setError(err?.message || 'Failed to load product details.')
    } finally {
      setIsLoading(false)
    }
  }, [slug])

  const handleRetry = () => {
    setIsLoading(true)
    loadProductData()
  }

  useEffect(() => {
    loadProductData()
  }, [loadProductData])

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 animate-pulse">
        <div className="h-4 w-40 bg-rose-100 rounded-full" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 aspect-square bg-white rounded-3xl border border-rose-100 p-6" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-4 w-24 bg-rose-200 rounded-full" />
            <div className="h-8 w-3/4 bg-gray-200 rounded-full" />
            <div className="h-6 w-32 bg-rose-100 rounded-full" />
            <div className="h-20 w-full bg-amber-50/50 rounded-2xl" />
            <div className="h-12 w-full bg-rose-200/60 rounded-full mt-6" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <ErrorMessage
          title="Could Not Load Product"
          message={error}
          onRetry={handleRetry}
        />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="text-4xl">🧸</div>
        <h2 className="font-serif text-3xl font-bold text-gray-900">Product Not Found</h2>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          The baby item you are searching for might have retired or moved to another collection.
        </p>
        <Link to="/shop">
          <Button variant="primary" size="md">
            Return to Shop
          </Button>
        </Link>
      </div>
    )
  }

  const isAvailable = product.inStock && product.stockQuantity > 0

  const discountPercent = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0

  const handleAddToCart = () => {
    if (!isAvailable) return
    addToCart(product, quantity, selectedVariant)
    setAddedToast(true)
    setTimeout(() => setAddedToast(false), 3000)
  }

  const handleWhatsAppInquiry = () => {
    const text = encodeURIComponent(
      `Hello Baby Bloom! I would like to inquire about "${product.name}" (Price: ${formatCurrency(
        product.price
      )}).`
    )
    window.open(`https://wa.me/${getCleanWhatsAppNumber()}?text=${text}`, '_blank')
  }

  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : [DEFAULT_PRODUCT_IMAGE]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
        <Link to="/" className="hover:text-rose-600 transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-rose-600 transition-colors">
          Shop
        </Link>
        <span>/</span>
        <Link
          to={`/category/${product.categorySlug}`}
          className="hover:text-rose-600 transition-colors"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="font-semibold text-gray-900 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          {/* Main Large Image */}
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-white border border-rose-100 shadow-sm flex items-center justify-center p-6">
            <img
              src={productImages[selectedImageIndex] || productImages[0]}
              alt={product.name}
              className={`w-full h-full object-cover rounded-2xl ${
                !isAvailable ? 'opacity-70 grayscale-[20%]' : ''
              }`}
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
              {!isAvailable ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-gray-900 text-white shadow-xs">
                  <AlertOctagon className="w-3.5 h-3.5" />
                  Out of Stock
                </span>
              ) : (
                <>
                  {discountPercent > 0 && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-500 text-white shadow-xs">
                      Save {discountPercent}%
                    </span>
                  )}
                  {product.badge && product.badge !== 'Out of Stock' && (
                    <Badge variant={product.badge === 'Sale' ? 'pink' : 'cream'} size="md">
                      {product.badge}
                    </Badge>
                  )}
                </>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => setIsWishlisted(!isWishlisted)}
              className={`absolute top-4 right-4 p-2.5 rounded-full backdrop-blur-md shadow-xs transition-colors ${
                isWishlisted
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/90 text-gray-400 hover:text-rose-500 hover:bg-white'
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-white' : ''}`} />
            </button>
          </div>

          {/* Thumbnails Row */}
          {productImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {productImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImageIndex === idx
                      ? 'border-rose-400 ring-2 ring-rose-200'
                      : 'border-rose-100 hover:border-rose-200 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Purchase Actions */}
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Category & Rating */}
            <div className="flex items-center justify-between gap-4">
              <Link
                to={`/category/${product.categorySlug}`}
                className="text-xs font-bold uppercase tracking-wider text-rose-500 hover:text-rose-600"
              >
                {product.category}
              </Link>
              <div className="flex items-center gap-1.5 text-xs text-gray-600">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating || 5)
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-gray-200 text-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-bold text-gray-800">
                  {product.rating ? product.rating.toFixed(1) : '5.0'}
                </span>
                <span className="text-gray-400">({product.reviewCount || 24} parent reviews)</span>
              </div>
            </div>

            {/* Product Title */}
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
              {product.name}
            </h1>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl font-bold text-gray-900 font-serif">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-lg text-gray-400 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
            </div>

            {/* Stock Availability */}
            <div className="flex items-center gap-2 text-xs">
              {isAvailable ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-emerald-700 font-semibold">
                    In Stock ({product.stockQuantity} ready for immediate dispatch)
                  </span>
                </>
              ) : (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="text-rose-600 font-semibold">
                    Currently Out of Stock - Restocking soon
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed pt-2">
              {product.longDescription || product.description}
            </p>

            {/* Variant Option Selector */}
            {isAvailable && (
              <div className="pt-2 space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-700 block">
                  Select Option / Palette
                </span>
                <div className="flex flex-wrap gap-2">
                  {['Standard Edition', 'Gift Boxed Edition', 'Pastel Blossom'].map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                        selectedVariant === variant
                          ? 'bg-rose-400 text-white shadow-xs font-semibold'
                          : 'bg-white border border-rose-100 text-gray-700 hover:border-rose-300'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Add to Cart */}
            <div className="pt-4 space-y-3">
              <div className="flex items-center gap-4">
                {/* Quantity Controls */}
                <div className="flex items-center border border-rose-200 rounded-full bg-white px-2 py-1 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    disabled={!isAvailable || quantity <= 1}
                    className="p-1.5 rounded-full text-gray-500 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-gray-800">
                    {isAvailable ? quantity : 0}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.min(product.stockQuantity, prev + 1))}
                    disabled={!isAvailable || quantity >= product.stockQuantity}
                    className="p-1.5 rounded-full text-gray-500 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Add To Cart Button */}
                <Button
                  size="lg"
                  variant={isAvailable ? 'primary' : 'secondary'}
                  disabled={!isAvailable}
                  leftIcon={<ShoppingBag className="w-4 h-4" />}
                  onClick={handleAddToCart}
                  className="flex-1"
                >
                  {isAvailable ? 'Add to Cart' : 'Currently Out of Stock'}
                </Button>
              </div>

              {/* Toast Notification */}
              {addedToast && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-2xl text-xs font-medium flex items-center justify-between shadow-xs animate-fade-in">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Added {quantity}x &ldquo;{product.name}&rdquo; to your shopping cart!</span>
                  </div>
                  <Link to="/cart" className="underline font-bold text-emerald-900">
                    View Cart
                  </Link>
                </div>
              )}

              {/* WhatsApp Quick Inquiry Button */}
              <button
                type="button"
                onClick={handleWhatsAppInquiry}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full border border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Quick WhatsApp Inquiry & Sizing Help</span>
              </button>
            </div>
          </div>

          {/* Delivery & Assurance Highlights */}
          <div className="pt-6 border-t border-rose-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2.5 text-xs text-gray-600">
              <Truck className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Island-wide 2-4 day delivery</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-gray-600">
              <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
              <span>GOTS & EN71 certified safe</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-gray-600">
              <RotateCcw className="w-4 h-4 text-rose-400 shrink-0" />
              <span>14-day gentle exchanges</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Highlights & Specifications Tabs */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-rose-100/80 shadow-xs space-y-6">
        <h2 className="font-serif text-2xl font-bold text-gray-900">
          Features & Care Instructions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Key Features */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-500">
              Key Features
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-700">
              {product.features?.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              )) || (
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>Made from tested child-safe, non-toxic materials.</span>
                </li>
              )}
            </ul>
          </div>

          {/* Specifications Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-500">
              Product Specifications
            </h3>
            <div className="border border-rose-100 rounded-2xl overflow-hidden divide-y divide-rose-50 text-xs">
              {product.specifications ? (
                Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex px-4 py-2.5">
                    <span className="w-1/3 font-semibold text-gray-600">{key}</span>
                    <span className="w-2/3 text-gray-800">{value}</span>
                  </div>
                ))
              ) : (
                <div className="px-4 py-2.5 text-gray-500">
                  Standard Baby Bloom certified newborn specifications apply.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-6 border-t border-rose-100">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                Complete the nursery
              </span>
              <h2 className="font-serif text-2xl font-bold text-gray-900 mt-0.5">
                Related Products You&apos;ll Love
              </h2>
            </div>
            <Link
              to={`/category/${product.categorySlug}`}
              className="text-xs font-semibold text-rose-500 hover:underline"
            >
              See all in {product.category}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                onAddToCart={(p) => addToCart(p, 1)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
