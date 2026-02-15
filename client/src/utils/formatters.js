// Format number with commas
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '-';
  return num.toLocaleString();
};

// Format currency
export const formatCurrency = (amount, currency = 'INR') => {
  if (amount === null || amount === undefined) return '-';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Format date
export const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// Format date with time
export const formatDateTime = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Format percentage
export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined) return '-';
  return `${value.toFixed(decimals)}%`;
};

// Truncate text
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '-';
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

// Get stock status
export const getStockStatus = (current, minimum) => {
  if (current === null || minimum === null) return 'unknown';
  if (current <= 0) return 'out-of-stock';
  if (current <= minimum) return 'low-stock';
  if (current <= minimum * 1.5) return 'warning';
  return 'in-stock';
};

// Get stock status color
export const getStockStatusColor = (status) => {
  const colors = {
    'out-of-stock': 'text-red-600 bg-red-100',
    'low-stock': 'text-orange-600 bg-orange-100',
    'warning': 'text-yellow-600 bg-yellow-100',
    'in-stock': 'text-green-600 bg-green-100',
    'unknown': 'text-gray-600 bg-gray-100',
  };
  return colors[status] || colors['unknown'];
};

// Capitalize first letter
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};
