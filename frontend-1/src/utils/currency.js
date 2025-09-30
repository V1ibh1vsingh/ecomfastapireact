/**
 * Format amount to Indian Rupees (INR) with proper localization
 * @param {number} amount - Amount to format
 * @param {boolean} showSymbol - Whether to show ₹ symbol
 * @returns {string} Formatted amount
 */
export const formatINR = (amount, showSymbol = true) => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return showSymbol ? '₹0.00' : '0.00';
  }

  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (showSymbol) {
    return formatter.format(amount);
  }

  return formatter.format(amount).replace('₹', '').trim();
};

/**
 * Parse INR formatted string to number
 * @param {string} value - INR formatted string
 * @returns {number} Parsed number
 */
export const parseINR = (value) => {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  
  // Remove currency symbol, commas, and spaces
  const cleaned = value.replace(/[₹,\s]/g, '');
  const parsed = parseFloat(cleaned);
  
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Calculate GST (18% standard rate in India)
 * @param {number} amount - Base amount
 * @param {number} gstRate - GST rate (default 18%)
 * @returns {object} Object with base, gst, and total
 */
export const calculateGST = (amount, gstRate = 18) => {
  const base = parseFloat(amount) || 0;
  const gst = (base * gstRate) / 100;
  const total = base + gst;

  return {
    base: parseFloat(base.toFixed(2)),
    gst: parseFloat(gst.toFixed(2)),
    gstRate,
    total: parseFloat(total.toFixed(2)),
  };
};

/**
 * Calculate shipping charges based on amount and location
 * @param {number} amount - Cart amount
 * @param {string} pincode - Delivery pincode
 * @returns {object} Shipping details
 */
export const calculateShipping = (amount, pincode = '') => {
  // Free shipping for orders above ₹500
  if (amount >= 500) {
    return {
      charges: 0,
      isFree: true,
      message: 'Free shipping on orders above ₹500',
    };
  }

  // Metro cities (sample pincodes) - ₹40 shipping
  const metroPincodes = ['110001', '400001', '560001', '600001', '700001'];
  const isMetro = metroPincodes.some(metro => pincode.startsWith(metro.substring(0, 3)));

  if (isMetro) {
    return {
      charges: 40,
      isFree: false,
      message: 'Metro city shipping',
    };
  }

  // Default shipping - ₹60
  return {
    charges: 60,
    isFree: false,
    message: 'Standard shipping',
  };
};
