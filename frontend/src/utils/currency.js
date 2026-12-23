/**
 * Format a numeric value in Indian Rupees (INR / ₹) using the Indian numbering system.
 * Example: formatINR(1299) -> "₹1,299"
 */
export function formatINR(amount, { showDecimals = false } = {}) {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
}

export const CURRENCY_CODE = 'INR';
export const CURRENCY_SYMBOL = '₹';
