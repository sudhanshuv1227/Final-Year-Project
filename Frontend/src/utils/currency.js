// Currency symbol mapping
const currencySymbols = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
};

// Get currency symbol from user's currency preference
export const getCurrencySymbol = (currency = 'USD') => {
  return currencySymbols[currency] || '$';
};

// Format amount with currency symbol
export const formatCurrency = (amount, currency = 'USD') => {
  const symbol = getCurrencySymbol(currency);
  return `${symbol}${parseFloat(amount).toFixed(2)}`;
};
