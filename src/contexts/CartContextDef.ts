import { createContext, useContext } from 'react'
import type { CartItem, CartToast, Product } from '../types'

export interface CartContextType {
  cartItems: CartItem[]
  totalItems: number
  subtotal: number
  isDrawerOpen: boolean
  hasUnavailableItems: boolean
  toasts: CartToast[]
  addToCart: (product: Product, quantity?: number, variant?: string) => boolean
  removeFromCart: (cartItemId: string) => void
  updateQuantity: (cartItemId: string, newQuantity: number) => boolean
  clearCart: () => void
  openDrawer: () => void
  closeDrawer: () => void
  toggleDrawer: () => void
  dismissToast: (id: string) => void
  showToast: (toast: Omit<CartToast, 'id'>) => void
  refreshCartProducts: () => Promise<void>
}

export const CartContext = createContext<CartContextType | undefined>(undefined)

export const useCart = (): CartContextType => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
