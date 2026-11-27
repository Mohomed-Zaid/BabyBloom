import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, Mail, ShieldCheck, Truck, RotateCcw, Award, Phone, MapPin } from 'lucide-react'

const currentYear = new Date().getFullYear()

export const Footer: React.FC = () => {
  return (
    <footer className="bg-amber-50/70 border-t border-rose-100 text-gray-700 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Why Shop With Us Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 border-b border-rose-200/60">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100/80 flex items-center justify-center text-rose-500 shrink-0 shadow-xs">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 text-sm">Island-wide Delivery</h4>
              <p className="text-xs text-gray-500 mt-0.5">Prompt 2-4 day delivery across Sri Lanka</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100/80 flex items-center justify-center text-rose-500 shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 text-sm">100% Baby-Safe</h4>
              <p className="text-xs text-gray-500 mt-0.5">Non-toxic, BPA-free & GOTS organic certified</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100/80 flex items-center justify-center text-rose-500 shrink-0 shadow-xs">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 text-sm">Gentle Exchanges</h4>
              <p className="text-xs text-gray-500 mt-0.5">14-day hassle-free size & gift exchanges</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100/80 flex items-center justify-center text-rose-500 shrink-0 shadow-xs">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 text-sm">Curated with Love</h4>
              <p className="text-xs text-gray-500 mt-0.5">Trusted by thousands of happy Sri Lankan parents</p>
            </div>
          </div>
        </div>

        {/* Links & Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 py-12">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-rose-200/80 shadow-xs bg-white shrink-0">
                <img
                  src="/babybloom-logo.jpeg"
                  alt="Baby Bloom Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl text-gray-900">Baby Bloom</h3>
                <p className="text-[10px] text-rose-400 font-semibold uppercase tracking-widest">
                  Little Moments Bloom
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600 max-w-sm leading-relaxed">
              Sri Lanka&apos;s premier boutique for heirloom wooden toys, gentle organic clothing, and
              curated baby essentials. Thoughtfully designed to surround your little one with gentleness,
              warmth, and pure safety.
            </p>
            <div className="space-y-1.5 text-xs text-gray-600 pt-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>No. 42, Flower Road, Colombo 07, Sri Lanka</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <a href="tel:+94724442442" className="hover:text-rose-600 transition-colors">
                  +94 72 444 2442
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <a href="mailto:babybloom.info.lk@gmail.com" className="text-rose-500 font-medium hover:underline">
                  babybloom.info.lk@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Column: Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900">
              Categories
            </h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link to="/category/baby-toys" className="hover:text-rose-500 transition-colors">
                  Baby Toys
                </Link>
              </li>
              <li>
                <Link to="/category/kids-toys" className="hover:text-rose-500 transition-colors">
                  Kids Toys
                </Link>
              </li>
              <li>
                <Link to="/category/baby-clothing" className="hover:text-rose-500 transition-colors">
                  Baby Clothing
                </Link>
              </li>
              <li>
                <Link to="/category/baby-care" className="hover:text-rose-500 transition-colors">
                  Baby Care
                </Link>
              </li>
              <li>
                <Link to="/category/feeding-accessories" className="hover:text-rose-500 transition-colors">
                  Feeding Accessories
                </Link>
              </li>
              <li>
                <Link to="/category/baby-essentials" className="hover:text-rose-500 transition-colors">
                  Baby Essentials
                </Link>
              </li>
            </ul>
          </div>

          {/* Column: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link to="/shop" className="hover:text-rose-500 transition-colors">
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-rose-500 transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-rose-500 transition-colors">
                  Our Story & Values
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-rose-500 transition-colors">
                  Contact & WhatsApp
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-rose-500 transition-colors">
                  View Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-xs text-amber-700 hover:text-amber-900 font-medium transition-colors">
                  Staff Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Column: Newsletter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900">
              The Bloom Club
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Subscribe for gentle newborn parenting tips, nursery decor drops, and VIP promotions in Sri Lanka.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Thank you for subscribing to Baby Bloom!'); }} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  className="w-full bg-white border border-rose-200 rounded-full pl-4 pr-10 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300 shadow-xs"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-rose-400 hover:bg-rose-500 text-white flex items-center justify-center transition-colors shadow-xs"
                  aria-label="Subscribe"
                >
                  <Mail className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-[11px] text-gray-400 block">We respect your privacy. No spam.</span>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-rose-200/60 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {currentYear} Baby Bloom (Pvt) Ltd. All rights reserved. Little Moments Bloom™.</p>
          <div className="flex items-center gap-6">
            <Link to="/contact" className="hover:underline">
              Help & Support
            </Link>
            <div className="flex items-center gap-1 text-gray-400">
              <span>Crafted with</span>
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 inline" />
              <span>for precious beginnings</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
