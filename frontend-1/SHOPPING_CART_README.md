# Shopping Cart Component - Documentation

## Overview

An accessible, India-focused shopping cart component built with React, Redux, and Razorpay integration. This component provides a complete e-commerce cart experience with INR currency formatting, Indian address validation, keyboard accessibility, and comprehensive user feedback.

## Features

### 🇮🇳 India-Focused Features
- **INR Currency Formatting**: Proper Indian numbering system (₹1,00,000 format)
- **GST Calculation**: Automatic 18% GST calculation with breakdown
- **Indian Address Validation**: Complete validation for Indian addresses with state/pincode
- **Razorpay Integration**: Native Indian payment gateway integration
- **Regional Shipping**: Metro vs non-metro shipping calculations
- **Pincode Validation**: Real-time pincode serviceability check

### ♿ Accessibility Features
- **WCAG 2.1 AA Compliant**: Full keyboard navigation support
- **Screen Reader Friendly**: Proper ARIA labels and live regions
- **Focus Management**: Visible focus indicators for keyboard users
- **Semantic HTML**: Proper use of semantic elements
- **Error Announcements**: Errors announced to screen readers

### 🎨 User Experience
- **Responsive Design**: Mobile-first design with TailwindCSS
- **Real-time Validation**: Instant feedback on form fields
- **Toast Notifications**: Non-intrusive success/error messages
- **Loading States**: Clear loading indicators during async operations
- **Stock Warnings**: Real-time stock availability checks
- **Coupon System**: Apply discount coupons with validation

### 🔧 Technical Features
- **Redux State Management**: Centralized cart state with persistence
- **Form Validation**: Yup schema validation for address forms
- **Mock API Layer**: Realistic API simulation for development
- **Unit Tests**: Comprehensive test coverage with Vitest
- **TypeScript Ready**: JSDoc comments for type hints
- **LocalStorage Persistence**: Cart persists across sessions

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Razorpay

Create a `.env` file in the frontend root:

```env
RAZORPAY_KEY_ID=your_razorpay_key_id
```

Get your Razorpay key from: https://dashboard.razorpay.com/

### 3. Run Development Server

```bash
npm run dev
```

### 4. Run Tests

```bash
# Run all tests
npm test

# Run with UI
npm run test:ui

# Run with coverage
npm run test:coverage
```

## Usage

### Basic Implementation

```jsx
import ShoppingCart from './components/ShoppingCart';

function App() {
  return <ShoppingCart />;
}
```

### Redux Store Setup

The cart slice is already integrated. Ensure your Redux store includes:

```jsx
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './redux/cart.slice';

const store = configureStore({
  reducer: {
    cartReducer: cartReducer,
    // ... other reducers
  },
});
```

### Adding Items to Cart

```jsx
import { useDispatch } from 'react-redux';
import { addItemToCart } from './redux/cart.slice';

function ProductCard({ product }) {
  const dispatch = useDispatch();

  const handleAddToCart = () => {
    dispatch(addItemToCart({
      product: {
        id: product.id,
        name: product.name,
        price: product.price,
        countInStock: product.stock,
        image: product.image,
      },
      quantity: 1,
    }));
  };

  return (
    <button onClick={handleAddToCart}>
      Add to Cart
    </button>
  );
}
```

## Component Structure

```
src/
├── components/
│   ├── ShoppingCart/
│   │   ├── ShoppingCart.jsx       # Main cart component
│   │   ├── index.js               # Export file
│   │   └── __tests__/
│   │       └── ShoppingCart.test.jsx
│   ├── RazorpayCheckout/
│   │   ├── RazorpayCheckout.jsx   # Checkout & address form
│   │   └── index.js
│   └── Toast/
│       ├── Toast.jsx               # Toast notification
│       └── index.js
├── redux/
│   ├── cart.slice.jsx              # Cart Redux slice
│   └── __tests__/
│       └── cart.slice.test.js
├── services/
│   └── mockApi.js                  # Mock API services
├── utils/
│   ├── currency.js                 # INR formatting utilities
│   ├── validation.js               # Form validation schemas
│   └── __tests__/
│       ├── currency.test.js
│       └── validation.test.js
└── index.css                       # Custom animations & styles
```

## API Reference

### Redux Actions

#### `addItemToCart(payload)`
Adds an item to the cart or updates quantity if it exists.

```javascript
dispatch(addItemToCart({
  product: { id, name, price, countInStock, image },
  quantity: 1
}));
```

#### `updateCartQuantity(payload)`
Updates the quantity of an item in the cart.

```javascript
dispatch(updateCartQuantity({ id: 1, quantity: 5 }));
```

#### `removeFromCart(payload)`
Removes an item from the cart.

```javascript
dispatch(removeFromCart({ id: 1 }));
```

#### `clearCart()`
Clears all items from the cart.

```javascript
dispatch(clearCart());
```

#### `applyCoupon(payload)`
Applies a discount coupon.

```javascript
dispatch(applyCoupon({
  code: 'SAVE10',
  discount: 100,
  message: 'Coupon applied successfully'
}));
```

#### `removeCoupon()`
Removes the applied coupon.

```javascript
dispatch(removeCoupon());
```

### Utility Functions

#### `formatINR(amount, showSymbol = true)`
Formats a number to Indian Rupees.

```javascript
formatINR(1000);        // "₹1,000.00"
formatINR(100000);      // "₹1,00,000.00"
formatINR(1000, false); // "1,000.00"
```

#### `calculateGST(amount, gstRate = 18)`
Calculates GST breakdown.

```javascript
calculateGST(1000);
// Returns: { base: 1000, gst: 180, gstRate: 18, total: 1180 }
```

#### `calculateShipping(amount, pincode = '')`
Calculates shipping charges.

```javascript
calculateShipping(600);           // Free shipping
calculateShipping(300, '110001'); // Metro: ₹40
calculateShipping(300, '123456'); // Standard: ₹60
```

#### `isValidIndianMobile(mobile)`
Validates Indian mobile number (10 digits, starts with 6-9).

```javascript
isValidIndianMobile('9876543210'); // true
isValidIndianMobile('1234567890'); // false
```

#### `isValidPincode(pincode)`
Validates Indian pincode (6 digits, doesn't start with 0).

```javascript
isValidPincode('110001'); // true
isValidPincode('000000'); // false
```

## Mock API

The component uses mock APIs for development. Replace these with real API calls in production.

### Available Mock APIs

- `checkStockAvailability(productId, quantity)`: Check product stock
- `applyCouponCode(code, amount)`: Validate and apply coupon
- `validateDeliveryPincode(pincode)`: Check delivery serviceability
- `createRazorpayOrder(orderData)`: Create Razorpay order
- `verifyRazorpayPayment(paymentData)`: Verify payment signature
- `saveOrder(orderDetails)`: Save order to database

### Example: Replace Mock API

```javascript
// In services/api.js (create this file)
import axios from 'axios';

export const checkStockAvailability = async (productId, quantity) => {
  const response = await axios.post('/api/cart/check-stock', {
    productId,
    quantity,
  });
  return response.data;
};
```

## Testing Coupons

Use these coupon codes in development:

- **SAVE10**: 10% off on orders above ₹500
- **SAVE50**: ₹50 flat discount on orders above ₹300
- **FIRST100**: ₹100 flat discount on orders above ₹1000
- **WELCOME20**: 20% off on orders above ₹800

## Accessibility Guidelines

### Keyboard Navigation

- **Tab**: Navigate through interactive elements
- **Shift+Tab**: Navigate backwards
- **Enter/Space**: Activate buttons and links
- **Arrow Keys**: Navigate within quantity controls

### Screen Reader Support

All interactive elements have proper ARIA labels:
- Cart items announced with product name
- Quantity controls clearly labeled
- Error messages announced via live regions
- Loading states communicated

### Focus Management

- Visible focus indicators on all interactive elements
- Focus trapped within modal dialogs
- Focus moved to error fields on validation failure

## Customization

### Styling

Customize colors in `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#2563eb', // Change primary color
      },
    },
  },
};
```

### GST Rate

Change GST rate in `utils/currency.js`:

```javascript
export const calculateGST = (amount, gstRate = 12) => {
  // Changed from 18% to 12%
  // ... rest of the code
};
```

### Shipping Logic

Customize shipping in `utils/currency.js`:

```javascript
export const calculateShipping = (amount, pincode = '') => {
  if (amount >= 1000) { // Changed from 500
    return { charges: 0, isFree: true, message: 'Free shipping' };
  }
  // ... rest of the logic
};
```

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Android)

## Performance

- Lazy loading for Razorpay script
- Debounced API calls for validation
- Optimized Redux updates
- Memoized calculations

## Security Considerations

1. **Payment**: All payment processing happens on Razorpay's secure servers
2. **No Card Details**: Card information never touches your servers
3. **Environment Variables**: Keep Razorpay keys in environment variables
4. **HTTPS Only**: Use HTTPS in production
5. **Backend Verification**: Always verify payment signatures on backend

## Troubleshooting

### Cart Not Persisting

Check if localStorage is enabled in the browser:

```javascript
try {
  localStorage.setItem('test', 'test');
  localStorage.removeItem('test');
} catch (e) {
  console.error('LocalStorage not available');
}
```

### Razorpay Not Loading

Ensure the script is loaded:

```javascript
useEffect(() => {
  if (!window.Razorpay) {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }
}, []);
```

### Tests Failing

Clear cache and reinstall dependencies:

```bash
rm -rf node_modules package-lock.json
npm install
npm test
```

## Production Deployment

### 1. Environment Variables

Set production Razorpay keys:

```env
RAZORPAY_KEY_ID=rzp_live_your_key_here
```

### 2. Replace Mock APIs

Replace all mock API calls with real backend endpoints.

### 3. Enable Backend Verification

Always verify Razorpay signatures on your backend:

```javascript
const crypto = require('crypto');

function verifyPaymentSignature(orderId, paymentId, signature) {
  const text = orderId + '|' + paymentId;
  const generated = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(text)
    .digest('hex');
  
  return generated === signature;
}
```

### 4. Build for Production

```bash
npm run build
```

## Contributing

When contributing, ensure:

1. All tests pass: `npm test`
2. Code is formatted: `npm run lint`
3. Accessibility is maintained
4. Documentation is updated

## License

This component is part of the ecomfastapireact project.

## Support

For issues or questions, please open an issue on GitHub or contact the development team.

---

**Last Updated**: September 30, 2025  
**Version**: 1.0.0
