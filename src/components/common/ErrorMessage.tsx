import React from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

export interface ErrorMessageProps {
  title?: string
  message?: string
  onRetry?: () => void
  className?: string
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  title = 'Unable to Load Products',
  message = 'We could not reach the database. Please check your internet connection or verify that the Supabase database migrations have been executed.',
  onRetry,
  className = '',
}) => {
  return (
    <div
      className={`bg-white rounded-3xl p-8 sm:p-10 border border-rose-200/80 shadow-xs text-center max-w-lg mx-auto space-y-4 ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto shadow-xs">
        <AlertCircle className="w-7 h-7" />
      </div>

      <h3 className="font-serif text-xl font-bold text-gray-900">{title}</h3>

      <p className="text-xs text-gray-600 leading-relaxed">{message}</p>

      {onRetry && (
        <div className="pt-2">
          <Button
            variant="primary"
            size="sm"
            onClick={onRetry}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Try Again
          </Button>
        </div>
      )}
    </div>
  )
}
