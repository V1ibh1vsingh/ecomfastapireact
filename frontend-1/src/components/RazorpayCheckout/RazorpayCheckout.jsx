import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { clearCart, setShippingAddress } from '../../redux/cart.slice';
import { addressSchema, INDIAN_STATES } from '../../utils/validation';
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  saveOrder,
  validateDeliveryPincode,
} from '../../services/mockApi';
import { MapPin, Phone, Mail, User, Home, AlertCircle } from 'lucide-react';

/**
 * Razorpay Checkout Component with Indian Address Form
 * Features: Form validation, pincode verification, keyboard accessibility
 */
export default function RazorpayCheckout({ amount, cartItems, orderSummary }) {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
  });

  const [errors, setErrors] = useState({});
  const [pincodeValidation, setPincodeValidation] = useState(null);
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  // Validate pincode
  const handlePincodeValidation = async (pincode) => {
    if (pincode.length !== 6) {
      setPincodeValidation(null);
      return;
    }

    setPincodeLoading(true);
    try {
      const result = await validateDeliveryPincode(pincode);
      setPincodeValidation(result);
    } catch (err) {
      setPincodeValidation({
        success: false,
        message: 'Failed to validate pincode',
      });
    } finally {
      setPincodeLoading(false);
    }
  };

  // Handle pincode change
  const handlePincodeChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setFormData((prev) => ({
      ...prev,
      pincode: value,
    }));

    if (value.length === 6) {
      handlePincodeValidation(value);
    } else {
      setPincodeValidation(null);
    }
  };

  // Validate form
  const validateForm = async () => {
    try {
      await addressSchema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (validationErrors) {
      const errorObj = {};
      validationErrors.inner.forEach((error) => {
        errorObj[error.path] = error.message;
      });
      setErrors(errorObj);
      return false;
    }
  };

  // Handle Razorpay payment
  const handlePayment = async () => {
    // Validate form
    const isValid = await validateForm();
    if (!isValid) {
      // Focus on first error field
      const firstErrorField = Object.keys(errors)[0];
      document.getElementById(firstErrorField)?.focus();
      return;
    }

    // Check pincode serviceability
    if (!pincodeValidation?.serviceable) {
      setErrors((prev) => ({
        ...prev,
        pincode: 'Delivery not available in this area',
      }));
      return;
    }

    setLoading(true);

    try {
      // Create Razorpay order
      const orderData = await createRazorpayOrder({
        amount: amount,
        notes: {
          cartItems: cartItems.map((item) => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
          })),
        },
      });

      // Get current user from localStorage
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

      // Initialize Razorpay
      const options = {
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo_key', // Replace with your actual key
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Your Store Name',
        description: 'Order Payment',
        order_id: orderData.orderId,
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.mobile,
        },
        theme: {
          color: '#2563eb', // Blue-600
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
        handler: async (response) => {
          try {
            // Verify payment
            const verification = await verifyRazorpayPayment(response);

            if (verification.verified) {
              // Save order to database
              const savedOrder = await saveOrder({
                userId: currentUser.id || null,
                items: cartItems,
                shippingAddress: formData,
                orderSummary,
                paymentDetails: {
                  transactionId: response.razorpay_payment_id,
                  orderId: response.razorpay_order_id,
                  method: 'Razorpay',
                },
              });

              // Save shipping address to Redux
              dispatch(setShippingAddress(formData));

              // Clear cart
              dispatch(clearCart());

              // Show success
              setOrderSuccess(true);
              alert(
                `Order placed successfully! Order ID: ${savedOrder.orderId}\nEstimated Delivery: ${savedOrder.estimatedDelivery}`
              );

              // Redirect to orders page after 2 seconds
              setTimeout(() => {
                window.location.href = '/orders';
              }, 2000);
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (err) {
            alert('Payment verification failed. Please contact support.');
            console.error('Payment verification error:', err);
          } finally {
            setLoading(false);
          }
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      alert('Failed to process payment. Please try again.');
      console.error('Payment error:', err);
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Order Placed Successfully!
        </h3>
        <p className="text-gray-600">Redirecting to orders page...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
        <Home className="w-5 h-5" />
        Delivery Address
      </h3>

      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        {/* Full Name */}
        <div>
          <label
            htmlFor="fullName"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            <User className="inline w-4 h-4 mr-1" />
            Full Name *
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            className={`w-full px-3 py-2 border ${
              errors.fullName ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="Enter your full name"
            aria-required="true"
            aria-invalid={!!errors.fullName}
            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
          />
          {errors.fullName && (
            <p id="fullName-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.fullName}
            </p>
          )}
        </div>

        {/* Mobile Number */}
        <div>
          <label
            htmlFor="mobile"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            <Phone className="inline w-4 h-4 mr-1" />
            Mobile Number *
          </label>
          <input
            type="tel"
            id="mobile"
            name="mobile"
            value={formData.mobile}
            onChange={handleChange}
            maxLength="10"
            className={`w-full px-3 py-2 border ${
              errors.mobile ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="10-digit mobile number"
            aria-required="true"
            aria-invalid={!!errors.mobile}
            aria-describedby={errors.mobile ? 'mobile-error' : undefined}
          />
          {errors.mobile && (
            <p id="mobile-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.mobile}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            <Mail className="inline w-4 h-4 mr-1" />
            Email Address *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full px-3 py-2 border ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="your@email.com"
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p id="email-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        {/* Address Line 1 */}
        <div>
          <label
            htmlFor="addressLine1"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            <MapPin className="inline w-4 h-4 mr-1" />
            Address Line 1 *
          </label>
          <input
            type="text"
            id="addressLine1"
            name="addressLine1"
            value={formData.addressLine1}
            onChange={handleChange}
            className={`w-full px-3 py-2 border ${
              errors.addressLine1 ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="House no., Building name"
            aria-required="true"
            aria-invalid={!!errors.addressLine1}
            aria-describedby={errors.addressLine1 ? 'addressLine1-error' : undefined}
          />
          {errors.addressLine1 && (
            <p id="addressLine1-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.addressLine1}
            </p>
          )}
        </div>

        {/* Address Line 2 */}
        <div>
          <label
            htmlFor="addressLine2"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Address Line 2
          </label>
          <input
            type="text"
            id="addressLine2"
            name="addressLine2"
            value={formData.addressLine2}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Road name, Area, Colony"
          />
        </div>

        {/* City and State */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="city"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              City *
            </label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              className={`w-full px-3 py-2 border ${
                errors.city ? 'border-red-500' : 'border-gray-300'
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="City"
              aria-required="true"
              aria-invalid={!!errors.city}
              aria-describedby={errors.city ? 'city-error' : undefined}
            />
            {errors.city && (
              <p id="city-error" className="mt-1 text-sm text-red-600" role="alert">
                {errors.city}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="state"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              State *
            </label>
            <select
              id="state"
              name="state"
              value={formData.state}
              onChange={handleChange}
              className={`w-full px-3 py-2 border ${
                errors.state ? 'border-red-500' : 'border-gray-300'
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
              aria-required="true"
              aria-invalid={!!errors.state}
              aria-describedby={errors.state ? 'state-error' : undefined}
            >
              <option value="">Select State</option>
              {INDIAN_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
            {errors.state && (
              <p id="state-error" className="mt-1 text-sm text-red-600" role="alert">
                {errors.state}
              </p>
            )}
          </div>
        </div>

        {/* Pincode */}
        <div>
          <label
            htmlFor="pincode"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Pincode *
          </label>
          <input
            type="text"
            id="pincode"
            name="pincode"
            value={formData.pincode}
            onChange={handlePincodeChange}
            maxLength="6"
            className={`w-full px-3 py-2 border ${
              errors.pincode || (pincodeValidation && !pincodeValidation.serviceable)
                ? 'border-red-500'
                : 'border-gray-300'
            } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="6-digit pincode"
            aria-required="true"
            aria-invalid={!!errors.pincode}
            aria-describedby={
              errors.pincode || pincodeValidation ? 'pincode-error' : undefined
            }
          />
          {pincodeLoading && (
            <p className="mt-1 text-sm text-gray-600">Validating pincode...</p>
          )}
          {pincodeValidation && (
            <div
              className={`mt-2 flex items-start gap-2 text-sm ${
                pincodeValidation.serviceable ? 'text-green-600' : 'text-red-600'
              }`}
              role="alert"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{pincodeValidation.message}</span>
            </div>
          )}
          {errors.pincode && (
            <p id="pincode-error" className="mt-1 text-sm text-red-600" role="alert">
              {errors.pincode}
            </p>
          )}
        </div>

        {/* Landmark */}
        <div>
          <label
            htmlFor="landmark"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Landmark (Optional)
          </label>
          <input
            type="text"
            id="landmark"
            name="landmark"
            value={formData.landmark}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Nearby landmark"
          />
        </div>

        {/* Submit Button */}
        <button
          type="button"
          onClick={handlePayment}
          disabled={loading}
          className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Processing...' : `Pay ${amount ? `₹${amount.toFixed(2)}` : ''}`}
        </button>

        <p className="text-xs text-center text-gray-500">
          By placing this order, you agree to our terms and conditions
        </p>
      </form>
    </div>
  );
}
