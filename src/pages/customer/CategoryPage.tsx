import React, { useState, useEffect, useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { ProductCard } from '../../components/customer/ProductCard'
import { Button } from '../../components/common/Button'
import { ProductGridSkeleton } from '../../components/common/ProductSkeleton'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import type { Category, Product } from '../../types'
import { fetchProductsByCategory } from '../../services/productService'
import { fetchCategoryBySlug, fetchAllActiveCategories } from '../../services/categoryService'
import { useCart } from '../../hooks/useCart'

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const { addToCart } = useCart()

  const [category, setCategory] = useState<Category | null>(null)
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([])
  const [allCategories, setAllCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadCategoryData = useCallback(async () => {
    if (!slug) return

    try {
      const [catRes, prodRes, allCatRes] = await Promise.all([
        fetchCategoryBySlug(slug),
        fetchProductsByCategory(slug),
        fetchAllActiveCategories(),
      ])

      if (catRes.error || prodRes.error) {
        setError(catRes.error?.message || prodRes.error?.message || 'Failed to load category data.')
      } else {
        setError(null)
      }

      setCategory(catRes.data)
      setCategoryProducts(prodRes.data || [])
      setAllCategories(allCatRes.data || [])
    } catch (err: any) {
      console.error('[CategoryPage] loadCategoryData error:', err)
      setError(err?.message || 'Unexpected connection error.')
    } finally {
      setIsLoading(false)
    }
  }, [slug])

  const handleRetry = () => {
    setIsLoading(true)
    loadCategoryData()
  }

  useEffect(() => {
    loadCategoryData()
  }, [loadCategoryData])

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <div className="h-4 w-32 bg-rose-100 rounded-full animate-pulse" />
        <div className="h-48 w-full bg-amber-50/70 rounded-3xl animate-pulse" />
        <ProductGridSkeleton count={4} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <ErrorMessage
          title="Could Not Load Category"
          message={error}
          onRetry={handleRetry}
        />
      </div>
    )
  }

  if (!category) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="text-4xl">🧸</div>
        <h2 className="text-2xl font-serif font-bold text-gray-900">Category Not Found</h2>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          The category you are looking for does not exist or has been relocated in the Baby Bloom store.
        </p>
        <Link to="/categories">
          <Button variant="primary" size="md">
            View All Categories
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-gray-500">
        <Link to="/" className="hover:text-rose-600 transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link to="/categories" className="hover:text-rose-600 transition-colors">
          Categories
        </Link>
        <span>/</span>
        <span className="font-semibold text-gray-900">{category.name}</span>
      </nav>

      {/* Category Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-rose-100/70 via-amber-50 to-rose-50 border border-rose-100 p-8 sm:p-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 text-rose-600 text-xs font-semibold shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Baby Bloom Collection</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900">
              {category.name}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-xl leading-relaxed">
              {category.description}
            </p>
            <div className="pt-2 text-xs font-medium text-gray-500">
              Showing {categoryProducts.length} certified baby-safe items
            </div>
          </div>

          <div className="md:col-span-4 flex justify-center md:justify-end">
            <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden shadow-md border-2 border-white">
              <img
                src={category.imageUrl}
                alt={category.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Product List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-rose-100 pb-4">
          <h2 className="text-lg font-serif font-bold text-gray-900">
            Available in {category.name}
          </h2>
          <Link
            to="/shop"
            className="text-xs font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1"
          >
            <span>View All Store Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {categoryProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categoryProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(p) => addToCart(p, 1)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-rose-100 space-y-3">
            <p className="text-sm text-gray-500">
              No products are currently available in the {category.name} collection.
            </p>
            <Link to="/shop">
              <Button variant="primary" size="sm">
                Explore Other Products
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Other Categories Slider / Grid */}
      {allCategories.length > 1 && (
        <div className="pt-8 border-t border-rose-100 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-gray-900">
              Other Collections You May Like
            </h3>
            <Link to="/categories" className="text-xs font-semibold text-rose-500 hover:underline">
              All Categories
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {allCategories
              .filter((c) => c.slug !== slug)
              .slice(0, 5)
              .map((c) => (
                <Link
                  key={c.id}
                  to={`/category/${c.slug}`}
                  className="group bg-white rounded-2xl p-3 border border-rose-100 hover:border-rose-300 transition-all text-center shadow-xs hover:shadow-md"
                >
                  <div className="aspect-square rounded-xl overflow-hidden mb-2">
                    <img
                      src={c.imageUrl}
                      alt={c.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="text-xs font-semibold text-gray-800 group-hover:text-rose-600 truncate">
                    {c.name}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{c.itemCount} items</div>
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}

export const CategoriesOverviewPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetchAllActiveCategories()
      if (res.error) throw res.error
      setCategories(res.data || [])
      setError(null)
    } catch (err: any) {
      console.error('[CategoriesOverviewPage] load error:', err)
      setError(err?.message || 'Could not load categories.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleRetryOverview = () => {
    setIsLoading(true)
    loadCategories()
  }

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-rose-100/60 via-amber-50/60 to-rose-50 rounded-3xl p-8 sm:p-12 border border-rose-100 text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs uppercase font-bold text-rose-500 tracking-wider">
          Curated For Every Milestone
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900">
          Baby Bloom Collections
        </h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          From tiny newborn swaddles to sensory toddler toys, explore our gentle boutique categories
          curated with organic fabrics and child-safe materials.
        </p>
      </div>

      {error && (
        <ErrorMessage
          title="Database Notice"
          message={`Could not load categories: ${error}`}
          onRetry={handleRetryOverview}
        />
      )}

      {/* Visual Category Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl p-6 border border-rose-100 animate-pulse space-y-4"
            >
              <div className="aspect-4/3 rounded-2xl bg-amber-50/80" />
              <div className="h-5 w-3/4 bg-gray-200 rounded-full" />
              <div className="h-3 w-full bg-gray-100 rounded-full" />
            </div>
          ))}
        </div>
      ) : categories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group bg-white rounded-3xl p-6 border border-rose-100/80 shadow-xs hover:shadow-xl hover:shadow-rose-100/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="aspect-4/3 rounded-2xl overflow-hidden bg-rose-50/40 mb-5 relative">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-semibold text-rose-600 shadow-xs">
                    {cat.itemCount} items
                  </div>
                </div>

                <h2 className="font-serif text-xl font-bold text-gray-900 group-hover:text-rose-600 transition-colors">
                  {cat.name}
                </h2>

                <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-rose-50 flex items-center justify-between text-xs font-semibold text-rose-500 group-hover:text-rose-600">
                <span>Explore Collection</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        !error && (
          <div className="bg-white rounded-3xl p-12 text-center border border-rose-100 text-sm text-gray-500">
            No active categories found in database.
          </div>
        )
      )}
    </div>
  )
}
