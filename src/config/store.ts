/**
 * Baby Bloom Store Configuration & Central Business Constants
 */

export const STORE_CONFIG = {
  name: 'Baby Bloom',
  tagline: 'Little Moments Bloom',
  // Official company WhatsApp number (+94724442442)
  whatsappNumber: import.meta.env.VITE_STORE_WHATSAPP_NUMBER || '+94724442442',
  phone: '+94 72 444 2442',
  email: 'babybloom.info.lk@gmail.com',
  address: 'No. 42, Flower Road, Colombo 07, Sri Lanka',
  deliveryFeeNotice: 'Delivery fee will be confirmed by the store.',
  freeShippingThreshold: 10000,
} as const

/**
 * Returns clean digits for WhatsApp URLs (e.g., 94724442442).
 */
export const getCleanWhatsAppNumber = (rawNumber?: string): string => {
  const num = rawNumber || STORE_CONFIG.whatsappNumber
  // Remove all non-digits
  let cleaned = num.replace(/\D/g, '')

  // If starts with 0 (e.g. 0724442442), replace leading 0 with 94
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    cleaned = '94' + cleaned.slice(1)
  }

  // If starts with 7 and is 9 digits, prefix with 94
  if (cleaned.startsWith('7') && cleaned.length === 9) {
    cleaned = '94' + cleaned
  }

  return cleaned
}
