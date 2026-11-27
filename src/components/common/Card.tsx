import React from 'react'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean
  bordered?: boolean
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverable = false,
  bordered = true,
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-2xl ${bordered ? 'border border-rose-100/60' : ''} shadow-xs ${
        hoverable ? 'hover:shadow-md hover:-translate-y-0.5 transition-all duration-200' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
