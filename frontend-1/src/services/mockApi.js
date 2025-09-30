/**
 * Mock API service for cart operations
 * Simulates backend API calls with realistic delays
 */

const MOCK_DELAY = 800; // Simulate network delay

/**
 * Simulate API delay
 */
const delay = (ms = MOCK_DELAY) => 
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Mock product inventory check
 * @param {number} productId - Product ID
 * @param {number} quantity - Requested quantity
 * @returns {Promise<object>} Stock availability
 */
export const checkStockAvailability = async (productId, quantity) => {
  await delay(500);
  
  // Mock stock data
  const stockData = {
    1: { available: 15, reserved: 3 },
    2: { available: 8, reserved: 2 },
    3: { available: 20, reserved: 5 },
  };
  
  const stock = stockData[productId] || { available: 10, reserved: 0 };
  const availableStock = stock.available - stock.reserved;
  
  return {
    success: true,
    productId,
    availableStock,
    isAvailable: quantity <= availableStock,
    message: quantity <= availableStock 
      ? 'Item is available' 
      : `Only ${availableStock} items available`,
  };
};

/**
 * Mock cart sync with backend
 * @param {array} cartItems - Cart items
 * @returns {Promise<object>} Sync result
 */
export const syncCartWithBackend = async (cartItems) => {
  await delay();
  
  // Simulate occasional sync failures
  if (Math.random() < 0.05) {
    throw new Error('Failed to sync cart. Please try again.');
  }
  
  return {
    success: true,
    syncedAt: new Date().toISOString(),
    itemCount: cartItems.length,
  };
};

/**
 * Mock apply coupon code
 * @param {string} code - Coupon code
 * @param {number} amount - Cart amount
 * @returns {Promise<object>} Discount details
 */
export const applyCouponCode = async (code, amount) => {
  await delay(600);
  
  const coupons = {
    'SAVE10': { type: 'percentage', value: 10, minAmount: 500 },
    'SAVE50': { type: 'fixed', value: 50, minAmount: 300 },
    'FIRST100': { type: 'fixed', value: 100, minAmount: 1000 },
    'WELCOME20': { type: 'percentage', value: 20, minAmount: 800 },
  };
  
  const coupon = coupons[code.toUpperCase()];
  
  if (!coupon) {
    return {
      success: false,
      message: 'Invalid coupon code',
      discount: 0,
    };
  }
  
  if (amount < coupon.minAmount) {
    return {
      success: false,
      message: `Minimum order amount of ₹${coupon.minAmount} required`,
      discount: 0,
    };
  }
  
  const discount = coupon.type === 'percentage' 
    ? (amount * coupon.value) / 100 
    : coupon.value;
  
  return {
    success: true,
    message: `Coupon applied successfully! You saved ₹${discount.toFixed(2)}`,
    discount: parseFloat(discount.toFixed(2)),
    code: code.toUpperCase(),
    type: coupon.type,
  };
};

/**
 * Mock validate delivery pincode
 * @param {string} pincode - Delivery pincode
 * @returns {Promise<object>} Delivery info
 */
export const validateDeliveryPincode = async (pincode) => {
  await delay(500);
  
  // Mock serviceable pincodes (first 3 digits)
  const serviceablePrefixes = ['110', '400', '560', '600', '700', '201', '302', '500'];
  const isServiceable = serviceablePrefixes.some(prefix => 
    pincode.startsWith(prefix)
  );
  
  if (!isServiceable) {
    return {
      success: false,
      serviceable: false,
      message: 'Delivery not available in this area',
    };
  }
  
  const estimatedDays = Math.floor(Math.random() * 3) + 2; // 2-4 days
  
  return {
    success: true,
    serviceable: true,
    estimatedDelivery: estimatedDays,
    message: `Delivery available in ${estimatedDays}-${estimatedDays + 1} days`,
  };
};

/**
 * Mock Razorpay order creation
 * @param {object} orderData - Order details
 * @returns {Promise<object>} Razorpay order
 */
export const createRazorpayOrder = async (orderData) => {
  await delay(1000);
  
  // Simulate occasional failures
  if (Math.random() < 0.02) {
    throw new Error('Payment gateway error. Please try again.');
  }
  
  const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  return {
    success: true,
    orderId,
    amount: orderData.amount * 100, // Convert to paise
    currency: 'INR',
    receipt: `receipt_${Date.now()}`,
    notes: orderData.notes || {},
  };
};

/**
 * Mock verify Razorpay payment
 * @param {object} paymentData - Payment verification data
 * @returns {Promise<object>} Verification result
 */
export const verifyRazorpayPayment = async (paymentData) => {
  await delay(800);
  
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentData;
  
  // In real implementation, verify signature on backend
  // This is a mock verification
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return {
      success: false,
      message: 'Payment verification failed',
      verified: false,
    };
  }
  
  return {
    success: true,
    verified: true,
    message: 'Payment verified successfully',
    transactionId: razorpay_payment_id,
    orderId: razorpay_order_id,
  };
};

/**
 * Mock save order to database
 * @param {object} orderDetails - Complete order details
 * @returns {Promise<object>} Saved order
 */
export const saveOrder = async (orderDetails) => {
  await delay(1000);
  
  const orderId = `ORD${Date.now()}`;
  
  return {
    success: true,
    orderId,
    message: 'Order placed successfully',
    estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN'),
    trackingUrl: `/track-order/${orderId}`,
  };
};
