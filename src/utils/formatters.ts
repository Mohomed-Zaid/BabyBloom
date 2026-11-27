/**
 * Format a number as a currency string (LKR by default for Baby Bloom Sri Lanka).
 */
export const formatCurrency = (amount: number, currency: string = 'LKR'): string => {
  if (currency === 'LKR') {
    return `LKR ${Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount)
}

/**
 * Format a date string to a human-readable format.
 */
export const formatDate = (dateString: string): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateString))
}
