export const formatINR = (value) => {
  try {
    const number = Number(value) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(number);
  } catch (_) {
    return `₹${value}`;
  }
};
