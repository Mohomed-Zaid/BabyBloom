import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../components/common/Button'

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-20 h-20 rounded-full bg-rose-100 flex items-center justify-center text-4xl mb-4 shadow-xs">
        🌸
      </div>
      <span className="text-xs font-bold uppercase tracking-widest text-rose-500">
        404 Page Not Found
      </span>
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900 mt-2">
        Oops, this page took a little nap!
      </h1>
      <p className="text-sm text-gray-600 max-w-md mt-2">
        The link you followed may be broken or the product may have moved to a new collection.
      </p>
      <div className="mt-6">
        <Link to="/">
          <Button variant="primary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Baby Bloom Home
          </Button>
        </Link>
      </div>
    </div>
  )
}
