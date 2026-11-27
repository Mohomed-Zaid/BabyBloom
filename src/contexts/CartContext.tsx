import React, { useState, useEffect, useCallback, useRef } from 'react'
import type { CartItem, CartToast, Product } from '../types'
import { CartContext } from './CartContextDef'
import { fetchProductsByIds } from '../services/productService'

const CART_STORAGE_KEY = 'babybloom_cart_v3'

interface StoredCartState {
  items: {
    id: string
    productId: string
    quantity: number
    selectedVariant?: string
    cachedProduct?: Product
  }[]
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [toasts, setToasts] = useState<CartToast[]>([])

  // Toast Management
  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (toast: Omit<CartToast, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const newToast: CartToast = { ...toast, id }
      setToasts((prev) => [...prev.slice(-3), newToast])

      // Auto dismiss after 3.8s
      setTimeout(() => {
        dismissToast(id)
      }, 3800)
    },
    [dismissToast]
  )

  // Initialize cart from localStorage with fail-safe parsing
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY)
      if (raw) {
        const parsed: StoredCartState = JSON.parse(raw)
        if (Array.isArray(parsed.items)) {
          return parsed.items
            .filter((item) => item && item.productId && item.cachedProduct)
            .map((item) => ({
              id: item.id,
              productId: item.productId,
              product: item.cachedProduct as Product,
              quantity: Math.max(1, Number(item.quantity) || 1),
              selectedVariant: item.selectedVariant || 'Standard Edition',
              isAvailable:
                Boolean(item.cachedProduct?.inStock) &&
                (item.cachedProduct?.stockQuantity || 0) > 0,
            }))
        }
      }
    } catch (err) {
      console.warn('[CartProvider] Failed to read cart from localStorage. Resetting.', err)
      localStorage.removeItem(CART_STORAGE_KEY)
    }
    return []
  })

  // Persist minimal cart data to localStorage
  useEffect(() => {
    try {
      const stateToStore: StoredCartState = {
        items: cartItems.map((item) => ({
          id: item.id,
          productId: item.productId,
          quantity: item.quantity,
          selectedVariant: item.selectedVariant,
          cachedProduct: item.product,
        })),
      }
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(stateToStore))
    } catch (err) {
      console.error('[CartProvider] Could not write cart to localStorage:', err)
    }
  }, [cartItems])

  // Prevent background scroll when Cart Drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      const originalOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = originalOverflow
      }
    }
  }, [isDrawerOpen])

  // Live validation of cart items against Supabase
  const isValidatingRef = useRef(false)
  const refreshCartProducts = useCallback(async () => {
    if (isValidatingRef.current || cartItems.length === 0) return
    isValidatingRef.current = true

    try {
      const uniqueProductIds = Array.from(new Set(cartItems.map((i) => i.productId)))
      const { data: liveProducts, error } = await fetchProductsByIds(uniqueProductIds)

      if (error) {
        console.warn('[CartProvider] Could not validate live products:', error)
        return
      }

      const liveMap = new Map<string, Product>()
      for (const p of liveProducts) {
        liveMap.set(p.id, p)
      }

      setCartItems((prevItems) => {
        let changed = false
        const nextItems = prevItems.map((item) => {
          const live = liveMap.get(item.productId)
          if (!live) {
            // Product no longer exists in DB or is deactivated
            if (item.isAvailable !== false) {
              changed = true
              return { ...item, isAvailable: false }
            }
            return item
          }

          const isStockValid = live.inStock && live.stockQuantity > 0
          const clampedQty = Math.min(item.quantity, Math.max(1, live.stockQuantity))

          if (
            item.product.price !== live.price ||
            item.product.stockQuantity !== live.stockQuantity ||
            item.quantity !== clampedQty ||
            item.isAvailable !== isStockValid
          ) {
            changed = true
            return {
              ...item,
              product: live,
              quantity: isStockValid ? clampedQty : item.quantity,
              isAvailable: isStockValid,
            }
          }
          return item
        })

        return changed ? nextItems : prevItems
      })
    } catch (err) {
      console.warn('[CartProvider] Error during live cart validation:', err)
    } finally {
      isValidatingRef.current = false
    }
  }, [cartItems])

  // Trigger live refresh on initial mount
  useEffect(() => {
    refreshCartProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Add to cart with strict stock and availability checks
  const addToCart = useCallback(
    (product: Product, quantity: number = 1, variant?: string): boolean => {
      const requestedQty = Math.max(1, quantity)
      const selectedVariant = variant || 'Standard Edition'

      // Check stock and availability
      if (!product.inStock || product.stockQuantity <= 0) {
        showToast({
          type: 'error',
          title: 'Out of Stock',
          message: `"${product.name}" is currently out of stock and cannot be added.`,
        })
        return false
      }

      let succeeded = false

      setCartItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === product.id && item.selectedVariant === selectedVariant
        )

        if (existingIndex > -1) {
          const currentItem = prev[existingIndex]
          const newTotal = currentItem.quantity + requestedQty

          if (newTotal > product.stockQuantity) {
            const availableToAdd = product.stockQuantity - currentItem.quantity

            if (availableToAdd <= 0) {
              showToast({
                type: 'warning',
                title: 'Stock Limit Reached',
                message: `You already have all ${product.stockQuantity} available items in your cart.`,
              })
              succeeded = false
              return prev
            }

            // Partially fill up to max stock
            const next = [...prev]
            next[existingIndex] = {
              ...currentItem,
              quantity: product.stockQuantity,
              product, // update to freshest product data
              isAvailable: true,
            }

            showToast({
              type: 'warning',
              title: 'Added Max Available',
              message: `Added ${availableToAdd} more to reach the stock limit of ${product.stockQuantity}.`,
              product,
            })
            succeeded = true
            return next
          }

          // Full increase
          const next = [...prev]
          next[existingIndex] = {
            ...currentItem,
            quantity: newTotal,
            product,
            isAvailable: true,
          }

          showToast({
            type: 'success',
            title: 'Cart Updated',
            message: `Increased quantity of "${product.name}" (${newTotal} in cart).`,
            product,
            actionLabel: 'View Cart',
            onAction: () => setIsDrawerOpen(true),
          })
          succeeded = true
          return next
        }

        // New item
        const finalQty = Math.min(requestedQty, product.stockQuantity)
        const newItem: CartItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          productId: product.id,
          product,
          quantity: finalQty,
          selectedVariant,
          isAvailable: true,
        }

        showToast({
          type: 'success',
          title: 'Added to Cart',
          message: `Added ${finalQty}x "${product.name}" to your cart.`,
          product,
          actionLabel: 'View Cart',
          onAction: () => setIsDrawerOpen(true),
        })
        succeeded = true
        return [...prev, newItem]
      })

      return succeeded
    },
    [showToast]
  )

  // Update quantity controls
  const updateQuantity = useCallback(
    (cartItemId: string, newQuantity: number): boolean => {
      // Rule 6: Minimum quantity is 1. Removing requires a deliberate remove action.
      if (newQuantity < 1) {
        return false
      }

      let succeeded = false

      setCartItems((prev) => {
        return prev.map((item) => {
          if (item.id !== cartItemId) return item

          const maxStock = item.product.stockQuantity || 0
          if (newQuantity > maxStock) {
            showToast({
              type: 'warning',
              title: 'Stock Limit',
              message: `Only ${maxStock} items available for "${item.product.name}".`,
            })
            succeeded = false
            return {
              ...item,
              quantity: maxStock,
            }
          }

          succeeded = true
          return {
            ...item,
            quantity: newQuantity,
          }
        })
      })

      return succeeded
    },
    [showToast]
  )

  // Deliberate removal
  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCartItems((prev) => {
        const itemToRemove = prev.find((i) => i.id === cartItemId)
        if (itemToRemove) {
          showToast({
            type: 'info',
            title: 'Item Removed',
            message: `Removed "${itemToRemove.product.name}" from your cart.`,
          })
        }
        return prev.filter((i) => i.id !== cartItemId)
      })
    },
    [showToast]
  )

  // Clear cart
  const clearCart = useCallback(() => {
    setCartItems([])
    showToast({
      type: 'info',
      title: 'Cart Cleared',
      message: 'All items have been removed from your shopping cart.',
    })
  }, [showToast])

  // Computed values
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0)
  const rawSubtotal = cartItems.reduce(
    (acc, item) => acc + (item.isAvailable !== false ? item.product.price * item.quantity : 0),
    0
  )
  const subtotal = Math.round(rawSubtotal * 100) / 100
  const hasUnavailableItems = cartItems.some(
    (item) => item.isAvailable === false || item.product.stockQuantity <= 0
  )

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), [])

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        subtotal,
        isDrawerOpen,
        hasUnavailableItems,
        toasts,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        dismissToast,
        showToast,
        refreshCartProducts,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
