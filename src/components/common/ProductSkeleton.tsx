import React from 'react'

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl border border-rose-100/70 overflow-hidden shadow-xs p-5 flex flex-col justify-between animate-pulse">
      {/* Image Skeleton */}
      <div className="aspect-square w-full rounded-2xl bg-amber-50/70 mb-4" />

      {/* Text Skeletons */}
      <div className="space-y-2.5">
        <div className="h-3 bg-rose-100/60 rounded-full w-1/3" />
        <div className="h-4 bg-gray-200/70 rounded-full w-4/5" />
        <div className="h-3 bg-gray-100 rounded-full w-full" />
      </div>

      {/* Bottom Row Skeleton */}
      <div className="pt-4 border-t border-rose-50 flex items-center justify-between mt-4">
        <div className="h-5 bg-rose-100/80 rounded-full w-20" />
        <div className="h-8 bg-rose-200/60 rounded-full w-16" />
      </div>
    </div>
  )
}

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}
