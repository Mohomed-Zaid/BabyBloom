/**
 * Sri Lankan Phone & Mobile Number Validation Utilities
 */

export interface PhoneValidationResult {
  isValid: boolean
  normalized: string // e.g. +94724442442
  displayFormat: string // e.g. +94 72 444 2442
  cleanDigits: string // e.g. 94724442442
  error?: string
}

const VALID_SL_MOBILE_PREFIXES = ['70', '71', '72', '74', '75', '76', '77', '78']

/**
 * Validates and normalizes Sri Lankan mobile and landline numbers.
 * Supports numbers starting with +94, 94, 0, or directly 7X.
 */
export const validateSriLankanPhone = (input: string): PhoneValidationResult => {
  if (!input || !input.trim()) {
    return {
      isValid: false,
      normalized: '',
      displayFormat: '',
      cleanDigits: '',
      error: 'Phone number is required.',
    }
  }

  // Remove spaces, hyphens, parentheses, and plus sign
  const rawCleaned = input.trim()
  const digitsOnly = rawCleaned.replace(/\D/g, '')

  let standardDigits = ''

  if (digitsOnly.startsWith('94') && digitsOnly.length === 11) {
    // Format: 947XXXXXXXX
    standardDigits = digitsOnly
  } else if (digitsOnly.startsWith('0') && digitsOnly.length === 10) {
    // Format: 07XXXXXXXX -> convert to 947XXXXXXXX
    standardDigits = '94' + digitsOnly.slice(1)
  } else if (digitsOnly.length === 9 && digitsOnly.startsWith('7')) {
    // Format: 7XXXXXXXX -> convert to 947XXXXXXXX
    standardDigits = '94' + digitsOnly
  } else {
    return {
      isValid: false,
      normalized: '',
      displayFormat: input,
      cleanDigits: digitsOnly,
      error: 'Please enter a valid 10-digit Sri Lankan phone number (e.g. 072 444 2442 or +94 72 444 2442).',
    }
  }

  // Check the 2 digits after '94' (mobile prefix)
  const mobilePrefix = standardDigits.slice(2, 4)
  const isMobile = VALID_SL_MOBILE_PREFIXES.includes(mobilePrefix)

  if (!isMobile) {
    // Also accept valid Sri Lanka landline area codes (e.g., 11 for Colombo, 81 for Kandy, etc.)
    const landlinePrefix = standardDigits.slice(2, 4)
    const validLandline = ['11', '21', '23', '24', '25', '26', '27', '31', '32', '33', '34', '35', '36', '37', '38', '41', '45', '47', '51', '52', '54', '55', '57', '63', '65', '66', '67', '81', '91'].includes(landlinePrefix)

    if (!validLandline) {
      return {
        isValid: false,
        normalized: '',
        displayFormat: input,
        cleanDigits: standardDigits,
        error: `The prefix '0${mobilePrefix}' is not a recognized Sri Lankan operator prefix.`,
      }
    }
  }

  const normalized = `+${standardDigits}`
  // Pretty display format: +94 7X XXX XXXX
  const displayFormat = `+94 ${standardDigits.slice(2, 4)} ${standardDigits.slice(4, 7)} ${standardDigits.slice(7)}`

  return {
    isValid: true,
    normalized,
    displayFormat,
    cleanDigits: standardDigits,
  }
}
