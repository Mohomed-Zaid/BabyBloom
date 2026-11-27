import React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, AlertTriangle, Info, XCircle, X, ShoppingBag } from 'lucide-react'
import { useCart } from '../../hooks/useCart'

export const CartToastContainer: React.FC = () => {
  const { toasts, dismissToast, openDrawer } = useCart()

  if (toasts.length === 0) {
    return null
  }

  const getToastIcon = (type: 'success' | 'warning' | 'info' | 'error') => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500 shrink-0" />
      default:
        return <Info className="w-4 h-4 text-rose-500 shrink-0" />
    }
  }

  const getToastStyles = (type: 'success' | 'warning' | 'info' | 'error') => {
    switch (type) {
      case 'success':
        return 'bg-white border-emerald-200 text-gray-800 shadow-lg'
      case 'warning':
        return 'bg-white border-amber-200 text-gray-800 shadow-lg'
      case 'error':
        return 'bg-white border-red-200 text-gray-800 shadow-lg'
      default:
        return 'bg-white border-rose-200 text-gray-800 shadow-lg'
    }
  }

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-2xl p-4 border flex items-start gap-3 transition-all duration-300 transform translate-y-0 opacity-100 ${getToastStyles(
            toast.type
          )}`}
          role="status"
        >
          <div className="mt-0.5">{getToastIcon(toast.type)}</div>

          <div className="flex-1 min-w-0 space-y-1">
            <h5 className="text-xs font-bold leading-snug text-gray-900">{toast.title}</h5>
            <p className="text-[11px] text-gray-600 leading-snug">{toast.message}</p>
            {toast.product && (
              <p className="text-[11px] font-medium text-rose-500 truncate">{toast.product.name}</p>
            )}

            <div className="pt-1 flex items-center gap-3">
              {toast.onAction && toast.actionLabel ? (
                <button
                  type="button"
                  onClick={() => {
                    dismissToast(toast.id)
                    toast.onAction?.()
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700 underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{toast.actionLabel}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    dismissToast(toast.id)
                    openDrawer()
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700 underline flex items-center gap-1 cursor-pointer"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>Open Bag</span>
                </button>
              )}

              <Link
                to="/cart"
                onClick={() => dismissToast(toast.id)}
                className="text-[11px] text-gray-500 hover:text-gray-800 underline"
              >
                Go to Cart
              </Link>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="p-1 text-gray-400 hover:text-gray-700 rounded-lg transition-colors shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}