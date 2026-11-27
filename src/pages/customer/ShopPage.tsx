import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react'
import { ProductCard } from '../../components/customer/ProductCard'
import { Button } from '../../components/common/Button'
import { ProductGridSkeleton } from '../../components/common/ProductSkeleton'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import type { Category, Product } from '../../types'
import { fetchAllActiveProducts } from '../../services/productService'
import { fetchAllActiveCategories } from '../../services/categoryService'
import { useCart } from '../../hooks/useCart'

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { addToCart } = useCart()

  const searchQuery = searchParams.get('q') || ''
  const selectedCategory = searchParams.get('category') || 'all'
  const initialFilter = searchParams.get('filter') || ''

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured')
  const [onlyInStock, setOnlyInStock] = useState(false)

  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetchAllActiveProducts(),
        fetchAllActiveCategories(),
      ])

      if (prodRes.error || catRes.error) {
        setError(prodRes.error?.message || catRes.error?.message || 'Database fetch failed.')
      } else {
        setError(null)
      }

      setProducts(prodRes.data || [])
      setCategories(catRes.data || [])
    } catch (err: any) {
      console.error('[ShopPage] loadData error:', err)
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

  // Update query when search input changes
  const handleSearchChange = (val: string) => {
    if (val.trim()) {
      searchParams.set('q', val.trim())
    } else {
      searchParams.delete('q')
    }
    setSearchParams(searchParams, { replace: true })
  }

  // Update category
  const handleCategorySelect = (slug: string) => {
    if (slug === 'all') {
      searchParams.delete('category')
    } else {
      searchParams.set('category', slug)
    }
    setSearchParams(searchParams, { replace: true })
  }

  const handleResetFilters = () => {
    setSortBy('featured')
    setOnlyInStock(false)
    setSearchParams({}, { replace: true })
  }

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const matchName = product.name.toLowerCase().includes(query)
        const matchDesc = product.description.toLowerCase().includes(query)
        const matchCategory = product.category.toLowerCase().includes(query)
        const matchTags = product.tags?.some((t) => t.toLowerCase().includes(query))
        if (!matchName && !matchDesc && !matchCategory && !matchTags) {
          return false
        }
      }

      // Category filter
      if (selectedCategory !== 'all' && product.categorySlug !== selectedCategory) {
        return false
      }

      // Special offer / new arrival quick param filters
      if (initialFilter === 'offers' && !product.isSpecialOffer && !product.compareAtPrice) {
        return false
      }
      if (initialFilter === 'new' && !product.isNewArrival) {
        return false
      }

      // In stock
      if (onlyInStock && !product.inStock) {
        return false
      }

      return true
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      if (sortBy === 'rating') return (b.rating || 5) - (a.rating || 5)
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)
    })
  }, [products, searchQuery, selectedCategory, initialFilter, onlyInStock, sortBy])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-rose-100/50 via-amber-50 to-rose-50/50 rounded-3xl p-8 sm:p-12 border border-rose-100">
        <div className="max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-wider text-rose-500 mb-1">
            Baby Bloom Boutique
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900">
            Shop All Collections
          </h1>
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">
            Discover our complete assortment of natural wooden toys, organic clothing, and gentle nursery
            goods designed for precious beginnings.
          </p>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <ErrorMessage
          title="Database Connection Notice"
          message={`Notice: ${error} - Please verify your Supabase database schema has been executed.`}
          onRetry={handleRetry}
        />
      )}

      {/* Filter & Search Bar Toolbar */}
      <div className="bg-white rounded-3xl p-5 border border-rose-100/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-lg">
            <input
              type="text"
              placeholder="Search products, materials, tags..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-amber-50/40 border border-rose-100 rounded-full pl-10 pr-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:bg-white transition-all"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Right Toolbar Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Stock Toggle */}
            <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none bg-amber-50/50 px-3.5 py-2 rounded-full border border-rose-100">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="rounded text-rose-500 focus:ring-rose-300 border-gray-300"
              />
              <span>In Stock Only</span>
            </label>

            {/* Sort Select */}
            <div className="flex items-center gap-2 bg-amber-50/50 px-3.5 py-2 rounded-full border border-rose-100">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-semibold text-gray-700 focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            {/* Reset Filters */}
            {(searchQuery || selectedCategory !== 'all' || onlyInStock) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 rounded-full transition-colors"
                title="Reset all filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="pt-2 border-t border-rose-50 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => handleCategorySelect('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium shrink-0 transition-all ${
              selectedCategory === 'all'
                ? 'bg-rose-400 text-white shadow-xs'
                : 'bg-amber-50/60 text-gray-600 hover:bg-rose-50 hover:text-rose-600 border border-rose-100/60'
            }`}
          >
            All Products ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySelect(cat.slug)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium shrink-0 transition-all ${
                selectedCategory === cat.slug
                  ? 'bg-rose-400 text-white shadow-xs'
                  : 'bg-amber-50/60 text-gray-600 hover:bg-rose-50 hover:text-rose-600 border border-rose-100/60'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count & Product Grid */}
      <div>
        <div className="flex items-center justify-between text-xs text-gray-500 mb-6">
          <span>
            Showing <strong className="text-gray-900">{filteredProducts.length}</strong> products
          </span>
          {selectedCategory !== 'all' && (
            <span className="text-rose-600 font-medium">
              Filtered by: {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
            </span>
          )}
        </div>

        {isLoading ? (
          <ProductGridSkeleton count={8} />
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(p) => addToCart(p, 1)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-rose-100 space-y-4 max-w-md mx-auto">
            <div className="text-4xl">🧸</div>
            <h3 className="font-serif text-xl font-bold text-gray-800">No matching baby items found</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              We couldn&apos;t find any products matching your filters. Try clearing your search term or
              viewing all categories.
            </p>
            <div className="pt-2">
              <Button variant="primary" size="sm" onClick={handleResetFilters}>
                Clear All Filters
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
