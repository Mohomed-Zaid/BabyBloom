import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  Leaf,
  PackageCheck,
  Star,
  CheckCircle2,
} from 'lucide-react'
import { Button } from '../../components/common/Button'
import { ProductCard } from '../../components/customer/ProductCard'
import { ProductGridSkeleton } from '../../components/common/ProductSkeleton'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import type { Category, Product } from '../../types'
import {
  fetchFeaturedProducts,
  fetchNewArrivals,
  fetchDiscountedProducts,
} from '../../services/productService'
import { fetchAllActiveCategories } from '../../services/categoryService'
import { useCart } from '../../hooks/useCart'

export const HomePage: React.FC = () => {
  const { addToCart } = useCart()

  const [categories, setCategories] = useState<Category[]>([])
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [newArrivals, setNewArrivals] = useState<Product[]>([])
  const [specialOffers, setSpecialOffers] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      const [catRes, featRes, newRes, offRes] = await Promise.all([
        fetchAllActiveCategories(),
        fetchFeaturedProducts(4),
        fetchNewArrivals(4),
        fetchDiscountedProducts(4),
      ])

      if (catRes.error || featRes.error || newRes.error || offRes.error) {
        const firstError =
          catRes.error || featRes.error || newRes.error || offRes.error
        setError(firstError?.message || 'Failed to connect to the database.')
      } else {
        setError(null)
      }

      setCategories(catRes.data || [])
      setFeaturedProducts(featRes.data || [])
      setNewArrivals(newRes.data || [])
      setSpecialOffers(offRes.data || [])
    } catch (err: any) {
      console.error('[HomePage] loadData exception:', err)
      setError(err?.message || 'Unexpected connection error.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleRetry = () => {
    setIsLoading(true)
    loadData()
  }

  useEffect(() => {
    loadData()
  }, [loadData])

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-rose-100/70 via-amber-50/50 to-[#faf7f2] pt-10 pb-16 sm:pt-16 sm:pb-24 border-b border-rose-100/50">
        {/* Soft background ambient blurs */}
        <div className="absolute top-12 left-1/4 w-80 h-80 bg-rose-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-6 right-1/4 w-96 h-96 bg-amber-100/60 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-rose-200/80 shadow-xs">
                <Sparkles className="w-4 h-4 text-rose-500 animate-pulse" />
                <span className="text-xs font-semibold text-rose-700 tracking-wide">
                  Sri Lanka&apos;s Boutique Baby Store
                </span>
              </div>

              {/* Main Heading */}
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-[1.12]">
                Little Moments, <br />
                <span className="text-rose-500 italic">Beautiful Beginnings</span>
              </h1>

              {/* Supporting Description */}
              <p className="text-base sm:text-lg text-gray-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Thoughtfully crafted for pure gentleness. Explore heirloom wooden toys, GOTS organic
                swaddles, and calming nursery essentials designed for your baby&apos;s first milestones.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link to="/shop">
                  <Button
                    size="lg"
                    variant="primary"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Shop Now
                  </Button>
                </Link>
                <Link to="/categories">
                  <Button size="lg" variant="secondary">
                    Explore Categories
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 grid grid-cols-3 gap-6 border-t border-rose-200/70 max-w-md mx-auto lg:mx-0 text-left">
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">100%</div>
                  <div className="text-xs text-gray-500 mt-0.5">Organic & Baby-Safe</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">5,000+</div>
                  <div className="text-xs text-gray-500 mt-0.5">Happy Sri Lankan Families</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-1">
                    4.9 <Star className="w-4 h-4 fill-amber-400 text-amber-400 inline" />
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">Parent Review Rating</div>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="bg-white/85 backdrop-blur-md p-5 rounded-3xl border border-rose-100 shadow-xl overflow-hidden group">
                  <div className="aspect-4/3 rounded-2xl overflow-hidden bg-rose-50/50 relative">
                    <img
                      src="https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80"
                      alt="Baby Bloom Nursery Essentials"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-rose-100 text-xs font-semibold text-gray-800 flex items-center gap-2 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Pediatrician & Dermatologist Approved
                    </div>
                  </div>

                  {/* Subcard snippet */}
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm">Gentle Bloom Gift Box</h3>
                      <p className="text-xs text-gray-500">Includes bunny rattle, swaddle & teether</p>
                    </div>
                    <span className="font-bold text-rose-500 text-base">LKR 8,900</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Error Banner if DB connection failed */}
      {error && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorMessage
            title="Database Connection Notice"
            message={`Notice: ${error} - Please verify your Supabase database schema has been created with the provided migration file.`}
            onRetry={handleRetry}
          />
        </section>
      )}

      {/* 2. CATEGORY SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase font-bold text-rose-400 tracking-wider">
              Explore By Category
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 mt-1">
              Curated Collections for Little Ones
            </h2>
          </div>
          <Link
            to="/categories"
            className="text-xs sm:text-sm font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 group"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Categories Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-4 border border-rose-100 animate-pulse flex flex-col items-center space-y-3"
              >
                <div className="w-full aspect-square rounded-2xl bg-amber-50" />
                <div className="h-3 w-16 bg-gray-200 rounded-full" />
              </div>
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group bg-white rounded-3xl p-3.5 border border-rose-100/80 shadow-xs hover:shadow-lg hover:shadow-rose-100/50 hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-rose-50/40 mb-3 relative">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-rose-900/10 group-hover:bg-transparent transition-colors" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm group-hover:text-rose-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{cat.itemCount} items</p>
              </Link>
            ))}
          </div>
        ) : (
          !error && (
            <div className="bg-white rounded-3xl p-8 text-center border border-rose-100 text-xs text-gray-500">
              No active categories currently found in database.
            </div>
          )
        )}
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase font-bold text-rose-400 tracking-wider">
              Parent Favorites
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 mt-1">
              Featured Baby Bloom Essentials
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs sm:text-sm font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 group"
          >
            <span>Browse Full Store</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading ? (
          <ProductGridSkeleton count={4} />
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(p) => addToCart(p, 1)}
              />
            ))}
          </div>
        ) : (
          !error && (
            <div className="bg-white rounded-3xl p-8 text-center border border-rose-100 text-xs text-gray-500">
              No featured products are currently published in the catalog.
            </div>
          )
        )}
      </section>

      {/* 4. PROMOTIONAL EDITORIAL BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-rose-200/90 via-rose-100 to-amber-100 p-8 sm:p-12 lg:p-16 shadow-sm border border-rose-200">
          <div className="max-w-xl space-y-4 relative z-10">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
              Limited Seasonal Drop
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
              The Gentle Nursery & Heirloom Wood Collection
            </h3>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
              Every curve, texture, and stitch is created with sustainable organic beechwood and
              pure combed cotton. Designed to soothe your baby and inspire quiet wonder.
            </p>
            <div className="pt-2 flex flex-wrap gap-4 items-center">
              <Link to="/shop">
                <Button variant="primary" size="md">
                  Shop Seasonal Drop
                </Button>
              </Link>
              <div className="flex items-center gap-2 text-xs font-medium text-gray-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Free gift wrapping on orders over LKR 10,000</span>
              </div>
            </div>
          </div>
          {/* Subtle floral watermark in background */}
          <div className="absolute -right-8 -bottom-8 text-9xl opacity-15 select-none pointer-events-none font-serif">
            🌸
          </div>
        </div>
      </section>

      {/* 5. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase font-bold text-rose-400 tracking-wider">
              Fresh In Store
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 mt-1">
              New Arrivals for This Season
            </h2>
          </div>
          <Link
            to="/shop?filter=new"
            className="text-xs sm:text-sm font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 group"
          >
            <span>See All New Items</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading ? (
          <ProductGridSkeleton count={4} />
        ) : newArrivals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(p) => addToCart(p, 1)}
              />
            ))}
          </div>
        ) : (
          !error && (
            <div className="bg-white rounded-3xl p-8 text-center border border-rose-100 text-xs text-gray-500">
              No new arrivals are currently published in the catalog.
            </div>
          )
        )}
      </section>

      {/* 6. SPECIAL OFFERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-b from-rose-50/50 to-amber-50/40 rounded-3xl p-6 sm:p-10 border border-rose-100">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs uppercase font-bold text-rose-500 tracking-wider">
                Special Value Bundles
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 mt-1">
                Special Offers & Savings
              </h2>
            </div>
            <Link
              to="/shop?filter=offers"
              className="text-xs sm:text-sm font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 group"
            >
              <span>View All Offers</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {isLoading ? (
            <ProductGridSkeleton count={4} />
          ) : specialOffers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {specialOffers.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={(p) => addToCart(p, 1)}
                />
              ))}
            </div>
          ) : (
            !error && (
              <div className="bg-white rounded-3xl p-8 text-center border border-rose-100 text-xs text-gray-500">
                No discounted products are currently active.
              </div>
            )
          )}
        </div>
      </section>

      {/* 7. WHY SHOP WITH US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-rose-100/70 shadow-xs text-center">
          <div className="max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase font-bold text-rose-400 tracking-wider">
              The Baby Bloom Promise
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 mt-1">
              Why Parents Trust Baby Bloom
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              We know every newborn is precious. Here is how we ensure each piece entering your nursery
              is safe, gentle, and heirloom quality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-left">
            <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-100/60 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
                <Leaf className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm">GOTS Organic Cotton</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Zero harmful chemicals, phthalates, chlorine bleaching, or harsh synthetic dyes.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-100/60 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm">Strict Safety Standards</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Exceeds European EN71 and US ASTM baby safety certifications for peace of mind.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-100/60 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm">Maternal Care Support</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Personal WhatsApp sizing and nursery consultation by our friendly boutique team.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-100/60 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
                <PackageCheck className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm">Island-wide Delivery</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Carefully packaged in keepsake gift boxes and delivered right to your doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. NEWSLETTER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="bg-gradient-to-r from-rose-100/60 via-amber-50 to-rose-50 rounded-3xl p-8 sm:p-14 border border-rose-200/70 text-center max-w-4xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-400 text-white flex items-center justify-center mx-auto text-xl shadow-xs">
            🌸
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
            Join The Baby Bloom Circle
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-gray-900">
            Enjoy 10% Off Your First Nursery Order
          </h3>
          <p className="text-sm text-gray-600 max-w-lg mx-auto leading-relaxed">
            Sign up for tender newborn tips, exclusive secret sales, and first access to new heirloom
            arrivals in Sri Lanka.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              alert('Welcome to the Baby Bloom Circle! Your code is BLOOM10')
            }}
            className="pt-2 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              placeholder="Enter your email address"
              className="flex-1 bg-white border border-rose-200 rounded-full px-5 py-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-rose-300 shadow-xs"
            />
            <Button variant="primary" size="md">
              Join Club
            </Button>
          </form>
        </div>
      </section>
    </div>
  )
}
