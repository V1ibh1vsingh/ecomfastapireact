import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  removeFromCart,
  updateCartQuantity,
  clearCart,
  clearMessages,
  applyCoupon as applyCouponAction,
  removeCoupon,
} from '../../redux/cart.slice';
import { formatINR, calculateGST, calculateShipping } from '../../utils/currency';
import { applyCouponCode, checkStockAvailability } from '../../services/mockApi';
import {
  Trash2,
  ShoppingCart as CartIcon,
  Minus,
  Plus,
  Tag,
  AlertCircle,
  CheckCircle,
  Package,
  X,
} from 'lucide-react';
import RazorpayCheckout from '../RazorpayCheckout/RazorpayCheckout';
import Toast from '../Toast/Toast';

/**
 * Accessible Shopping Cart Component for India-focused E-commerce
 * Features: Razorpay integration, INR formatting, keyboard accessibility,
 * form validation, responsive design, and user feedback
 */
export default function ShoppingCart() {
  const dispatch = useDispatch();
  const cartState = useSelector((state) => state.cartReducer);
  const { cartItems, appliedCoupon, error, successMessage } = cartState;

  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [localError, setLocalError] = useState('');
  const [stockWarnings, setStockWarnings] = useState({});

  const couponInputRef = useRef(null);
  const checkoutButtonRef = useRef(null);

  // Calculate totals
  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const amountAfterDiscount = subtotal - discount;
  const { gst, total: totalWithGST } = calculateGST(amountAfterDiscount);
  const shipping = calculateShipping(subtotal);
  const finalTotal = totalWithGST + shipping.charges;

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        dispatch(clearMessages());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage, dispatch]);

  // Verify stock availability on mount
  useEffect(() => {
    const verifyStock = async () => {
      const warnings = {};
      for (const item of cartItems) {
        try {
          const result = await checkStockAvailability(item.id, item.quantity);
          if (!result.isAvailable) {
            warnings[item.id] = result.message;
          }
        } catch (err) {
          console.error('Stock check failed:', err);
        }
      }
      setStockWarnings(warnings);
    };

    if (cartItems.length > 0) {
      verifyStock();
    }
  }, [cartItems]);

  // Handle quantity change
  const handleQuantityChange = async (item, newQuantity) => {
    const qty = parseInt(newQuantity);
    if (isNaN(qty) || qty < 1) return;

    // Check stock before updating
    try {
      const result = await checkStockAvailability(item.id, qty);
      if (!result.isAvailable) {
        setLocalError(result.message);
        return;
      }
    } catch (err) {
      console.error('Stock check failed:', err);
    }

    dispatch(updateCartQuantity({ id: item.id, quantity: qty }));
  };

  // Handle coupon application
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setLocalError('Please enter a coupon code');
      return;
    }

    setCouponLoading(true);
    setLocalError('');

    try {
      const result = await applyCouponCode(couponCode, subtotal);
      if (result.success) {
        dispatch(applyCouponAction(result));
        setCouponCode('');
      } else {
        setLocalError(result.message);
      }
    } catch (err) {
      setLocalError('Failed to apply coupon. Please try again.');
    } finally {
      setCouponLoading(false);
    }
  };

  // Handle remove coupon
  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
  };

  // Handle clear cart
  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear the cart?')) {
      dispatch(clearCart());
    }
  };

  // Keyboard handler for coupon input
  const handleCouponKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleApplyCoupon();
    }
  };

  // Empty cart state
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-16">
            <CartIcon className="w-24 h-24 mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              Your Cart is Empty
            </h2>
            <p className="text-gray-500 mb-6">
              Add items to your cart to get started
            </p>
            <a
              href="/"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Continue Shopping
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4" role="main">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Shopping Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
          </h1>
          <button
            onClick={handleClearCart}
            className="text-red-600 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 rounded px-3 py-2 transition-colors"
            aria-label="Clear entire cart"
          >
            Clear Cart
          </button>
        </div>

        {/* Toast Messages */}
        {(error || successMessage || localError) && (
          <Toast
            type={error || localError ? 'error' : 'success'}
            message={error || localError || successMessage}
            onClose={() => {
              setLocalError('');
              dispatch(clearMessages());
            }}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, index) => (
              <article
                key={item.id}
                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
                aria-label={`Cart item: ${item.name}`}
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Product Image */}
                  {item.image && (
                    <div className="flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                    </div>
                  )}

                  {/* Product Details */}
                  <div className="flex-grow">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {item.name}
                    </h3>
                    <p className="text-2xl font-bold text-blue-600">
                      {formatINR(item.price)}
                    </p>

                    {/* Stock Warning */}
                    {stockWarnings[item.id] && (
                      <div className="mt-2 flex items-start gap-2 text-sm text-amber-600 bg-amber-50 p-2 rounded">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{stockWarnings[item.id]}</span>
                      </div>
                    )}

                    {/* Quantity Controls */}
                    <div className="mt-4 flex items-center gap-4">
                      <label htmlFor={`quantity-${item.id}`} className="sr-only">
                        Quantity for {item.name}
                      </label>
                      <div
                        className="flex items-center border border-gray-300 rounded-lg"
                        role="group"
                        aria-label="Quantity controls"
                      >
                        <button
                          onClick={() =>
                            handleQuantityChange(item, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-l-lg"
                          aria-label="Decrease quantity"
                          type="button"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          id={`quantity-${item.id}`}
                          type="number"
                          value={item.quantity}
                          onChange={(e) =>
                            handleQuantityChange(item, e.target.value)
                          }
                          min="1"
                          max={item.countInStock}
                          className="w-16 text-center border-x border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          aria-label={`Quantity: ${item.quantity}`}
                        />
                        <button
                          onClick={() =>
                            handleQuantityChange(item, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.countInStock}
                          className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-r-lg"
                          aria-label="Increase quantity"
                          type="button"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <span className="text-gray-600">
                        {item.countInStock} in stock
                      </span>
                    </div>

                    {/* Item Total */}
                    <div className="mt-3">
                      <span className="text-sm text-gray-600">Item Total: </span>
                      <span className="text-lg font-semibold text-gray-900">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => dispatch(removeFromCart(item))}
                    className="flex-shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors self-start"
                    aria-label={`Remove ${item.name} from cart`}
                    type="button"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Order Summary
              </h2>

              {/* Coupon Section */}
              <div className="mb-6">
                <label
                  htmlFor="coupon-code"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  <Tag className="inline w-4 h-4 mr-1" />
                  Have a coupon?
                </label>
                <div className="flex gap-2">
                  <input
                    ref={couponInputRef}
                    id="coupon-code"
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyPress={handleCouponKeyPress}
                    placeholder="Enter code"
                    disabled={!!appliedCoupon}
                    className="flex-grow px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    aria-describedby="coupon-hint"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={couponLoading || !!appliedCoupon}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    type="button"
                  >
                    {couponLoading ? 'Applying...' : 'Apply'}
                  </button>
                </div>
                <p id="coupon-hint" className="mt-1 text-xs text-gray-500">
                  Try: SAVE10, SAVE50, FIRST100
                </p>

                {/* Applied Coupon */}
                {appliedCoupon && (
                  <div className="mt-3 flex items-center justify-between bg-green-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800">
                        {appliedCoupon.code} Applied
                      </span>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-red-600 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 rounded"
                      aria-label="Remove coupon"
                      type="button"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-{formatINR(discount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-700">
                  <span>GST (18%)</span>
                  <span>{formatINR(gst)}</span>
                </div>

                <div className="flex justify-between text-gray-700">
                  <div className="flex items-center gap-1">
                    <Package className="w-4 h-4" />
                    <span>Shipping</span>
                  </div>
                  <span>
                    {shipping.isFree ? (
                      <span className="text-green-600 font-medium">FREE</span>
                    ) : (
                      formatINR(shipping.charges)
                    )}
                  </span>
                </div>
                {shipping.message && (
                  <p className="text-xs text-gray-500">{shipping.message}</p>
                )}
              </div>

              {/* Total */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-blue-600">
                  {formatINR(finalTotal)}
                </span>
              </div>

              {/* Checkout Button */}
              {!showCheckout ? (
                <button
                  ref={checkoutButtonRef}
                  onClick={() => setShowCheckout(true)}
                  className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                  type="button"
                >
                  Proceed to Checkout
                </button>
              ) : (
                <div className="space-y-4">
                  <button
                    onClick={() => setShowCheckout(false)}
                    className="w-full px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                    type="button"
                  >
                    Back to Cart
                  </button>
                  <RazorpayCheckout
                    amount={finalTotal}
                    cartItems={cartItems}
                    orderSummary={{
                      subtotal,
                      discount,
                      gst,
                      shipping: shipping.charges,
                      total: finalTotal,
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
