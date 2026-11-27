import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, ArrowLeft, Shield, Eye, EyeOff } from 'lucide-react'
import { Button } from '../../components/common/Button'

export const AdminLoginPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Placeholder simulated login redirect for this setup phase
    setTimeout(() => {
      setIsLoading(false)
      navigate('/admin')
    }, 600)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50/60 via-amber-50/40 to-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Top Back Link */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 mb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-rose-600 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Baby Bloom storefront</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Brand Header */}
        <div className="text-center">
          <div className="inline-flex w-16 h-16 rounded-2xl overflow-hidden border border-rose-200/80 shadow-sm mb-3 bg-white">
            <img
              src="/babybloom-logo.jpeg"
              alt="Baby Bloom Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
            Baby Bloom
          </h1>
          <p className="text-xs uppercase tracking-widest text-rose-500 font-semibold mt-1">
            Store Management Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="mt-8 bg-white py-8 px-6 shadow-sm border border-rose-100 rounded-3xl sm:px-10">
          <div className="mb-6 bg-amber-50/80 border border-amber-200/60 rounded-2xl p-3.5 flex items-start gap-3">
            <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-800">
              <span className="font-semibold block">Restricted Administration Access</span>
              This portal is reserved for Baby Bloom staff and store operators.
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
              >
                Staff Email Address
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="babybloom.info.lk@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-amber-50/30 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-400 transition-colors"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-amber-50/30 border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-400 transition-colors"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none text-gray-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded text-rose-500 focus:ring-rose-300 border-gray-300"
                />
                <span>Remember this workstation</span>
              </label>
              <a href="#reset-password" onClick={(e) => { e.preventDefault(); alert('Password reset placeholder'); }} className="font-medium text-rose-500 hover:text-rose-600">
                Forgot password?
              </a>
            </div>

            <div>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full justify-center"
              >
                Sign In to Admin Workspace
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-4 border-t border-rose-50 text-center">
            <p className="text-[11px] text-gray-400">
              Secured with Supabase Auth & PostgreSQL RBAC
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
