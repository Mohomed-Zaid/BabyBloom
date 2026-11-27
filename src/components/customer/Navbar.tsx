import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Sparkles,
  ShieldAlert,
} from 'lucide-react'
import { useCart } from '../../hooks/useCart'

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { totalItems, openDrawer } = useCart()

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Categories', href: '/categories' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ]

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setMobileMenuOpen(false)
    }
  }

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-rose-100/70 transition-all shadow-xs">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-rose-100 via-rose-50 to-amber-50 px-4 py-2 text-center text-xs text-rose-800 font-medium tracking-wide flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-rose-500 shrink-0 animate-pulse" />
        <span>Island-wide Gentle Delivery in Sri Lanka | Free shipping on orders over LKR 10,000</span>
        <span className="hidden md:inline font-semibold text-rose-600">| Code: BLOOM10</span>
      </div>

      {/* Main Navigation Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo & Tagline */}
          <Link to="/" className="flex items-center gap-3 group focus:outline-none shrink-0">
            <div className="w-11 h-11 rounded-full overflow-hidden border border-rose-200/80 shadow-xs group-hover:scale-105 transition-transform bg-white shrink-0">
              <img
                src="/babybloom-logo.jpeg"
                alt="Baby Bloom Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-serif font-bold tracking-tight text-gray-900 group-hover:text-rose-600 transition-colors">
                Baby Bloom
              </span>
              <span className="text-[10px] font-semibold tracking-widest text-rose-400 uppercase">
                Little Moments Bloom
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className={`text-sm font-medium transition-colors hover:text-rose-500 relative py-1 ${
                  isActive(link.href)
                    ? 'text-rose-500 font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-rose-400 after:rounded-full'
                    : 'text-gray-600'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Trigger Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2.5 rounded-full text-gray-600 hover:text-rose-500 hover:bg-rose-50 transition-colors focus:outline-none"
              title="Search store"
              aria-label="Search store"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={openDrawer}
              className="relative p-2.5 rounded-full text-gray-600 hover:text-rose-500 hover:bg-rose-50 transition-colors focus:outline-none cursor-pointer"
              title="Open Shopping Bag"
              aria-label="Open Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-scale-in">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Admin Quick Link */}
            <Link
              to="/admin"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-gray-600 bg-amber-50 hover:bg-amber-100 hover:text-gray-900 border border-amber-200/70 transition-colors"
              title="Staff Portal"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
              <span>Admin</span>
            </Link>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-gray-700 hover:bg-rose-50 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Search Bar Drawer */}
        {searchOpen && (
          <div className="pb-4 pt-1 transition-all">
            <form onSubmit={handleSearchSubmit} className="relative w-full max-w-2xl mx-auto">
              <input
                type="text"
                autoFocus
                placeholder="Search toys, organic rompers, feeding sets, swaddles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-amber-50/60 border border-rose-200 rounded-full pl-11 pr-24 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:bg-white transition-all shadow-xs"
              />
              <Search className="w-4 h-4 text-rose-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-rose-400 hover:bg-rose-500 text-white rounded-full text-xs font-semibold transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-rose-100 bg-white/98 backdrop-blur-lg px-4 pt-4 pb-6 space-y-4 shadow-xl">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search Baby Bloom..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-amber-50/50 border border-rose-100 rounded-full pl-10 pr-4 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </form>

          {/* Links */}
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? 'bg-rose-50 text-rose-600 font-semibold'
                    : 'text-gray-700 hover:bg-rose-50/50'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-rose-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  openDrawer()
                }}
                className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 bg-rose-50/60 hover:bg-rose-100/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-rose-500" />
                  <span>My Cart</span>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white">
                  {totalItems}
                </span>
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-amber-800 bg-amber-50"
              >
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>Admin Workspace</span>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
