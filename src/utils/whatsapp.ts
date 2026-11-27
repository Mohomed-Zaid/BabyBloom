import type { Order, OrderItem } from '../types'
import { formatCurrency } from './formatters'
import { STORE_CONFIG, getCleanWhatsAppNumber } from '../config/store'

/**
 * Builds the official Baby Bloom WhatsApp order confirmation message
 * conforming strictly to Phase 5 specifications.
 */
export const buildWhatsAppOrderMessage = (order: Order, items: OrderItem[]): string => {
  const itemsText = items
    .map((item, index) => {
      const variantNote = item.selectedVariant && item.selectedVariant !== 'Standard Edition'
        ? ` (${item.selectedVariant})`
        : ''
      return `${index + 1}. ${item.productName}${variantNote}
   Quantity: ${item.quantity}
   Unit Price: ${formatCurrency(item.unitPrice)}
   Subtotal: ${formatCurrency(item.itemSubtotal)}`
    })
    .join('\n\n')

  const notesList: string[] = []
  if (order.deliveryInstructions?.trim()) {
    notesList.push(`Delivery Instructions: ${order.deliveryInstructions.trim()}`)
  }
  if (order.orderNotes?.trim()) {
    notesList.push(`Customer Notes: ${order.orderNotes.trim()}`)
  }
  const additionalNotesText = notesList.length > 0 ? notesList.join(' | ') : 'None'

  const message = `BABY BLOOM - NEW ORDER

Order Reference: ${order.orderReference}

Customer Name: ${order.customerName}
Phone: ${order.phone}
WhatsApp: ${order.whatsappNumber}

Delivery Address: ${order.deliveryAddress}
City: ${order.city}

Order Items:
${itemsText}

Additional Notes: ${additionalNotesText}

Subtotal: ${formatCurrency(order.subtotal)}
Delivery Fee: To be confirmed
Total: ${formatCurrency(order.total)}`

  return message
}

/**
 * Generates the direct WhatsApp URL for sending the order confirmation.
 */
export const generateWhatsAppOrderUrl = (
  order: Order,
  items: OrderItem[],
  customStoreNumber?: string
): string => {
  const cleanDestination = getCleanWhatsAppNumber(customStoreNumber || STORE_CONFIG.whatsappNumber)
  const message = buildWhatsAppOrderMessage(order, items)
  return `https://wa.me/${cleanDestination}?text=${encodeURIComponent(message)}`
}
