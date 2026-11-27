import React from 'react'

export interface BadgeProps {
  children: React.ReactNode
  variant?: 'pink' | 'cream' | 'gray' | 'success' | 'warning'
  size?: 'sm' | 'md'
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'pink',
  size = 'sm',
  className = '',
}) => {
  const sizeStyles = {
    sm: 'text-xs px-2.5 py-0.5 font-medium',
    md: 'text-sm px-3 py-1 font-medium',
  }

  const variantStyles = {
    pink: 'bg-rose-100/80 text-rose-700 border border-rose-200/50',
    cream: 'bg-amber-100/70 text-amber-800 border border-amber-200/50',
    gray: 'bg-gray-100 text-gray-700 border border-gray-200',
    success: 'bg-emerald-100 text-emerald-700 border border-emerald-200/60',
    warning: 'bg-orange-100 text-orange-700 border border-orange-200/60',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full transition-colors ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
