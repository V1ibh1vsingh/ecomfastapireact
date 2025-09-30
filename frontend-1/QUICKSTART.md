# Shopping Cart - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
cd frontend-1
npm install
```

### Step 2: Set Up Environment Variables

Create `.env` file in `frontend-1` directory:

```env
RAZORPAY_KEY_ID=rzp_test_your_key_here
```

> Get your Razorpay test key from https://dashboard.razorpay.com/

### Step 3: Run the Application

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### Step 4: Test the Cart

**Try these demo coupons:**
- `SAVE10` - 10% off on orders above ₹500
- `SAVE50` - ₹50 flat off on orders above ₹300
- `FIRST100` - ₹100 flat off on orders above ₹1000
- `WELCOME20` - 20% off on orders above ₹800

**Test pincodes for shipping:**
- `110001` - Delhi (Metro - ₹40 shipping)
- `400001` - Mumbai (Metro - ₹40 shipping)
- `560001` - Bangalore (Metro - ₹40 shipping)
- `123456` - Other (Standard - ₹60 shipping)

---

## 📦 Key Files Created

### Components
- `src/components/ShoppingCart/ShoppingCart.jsx` - Main cart component
- `src/components/RazorpayCheckout/RazorpayCheckout.jsx` - Checkout with address form
- `src/components/Toast/Toast.jsx` - Toast notifications

### Redux
- `src/redux/cart.slice.jsx` - Enhanced cart state management

### Utilities
- `src/utils/currency.js` - INR formatting and calculations
- `src/utils/validation.js` - Form validation schemas

### Services
- `src/services/mockApi.js` - Mock API calls

### Tests
- `src/utils/__tests__/currency.test.js`
- `src/utils/__tests__/validation.test.js`
- `src/redux/__tests__/cart.slice.test.js`
- `src/components/ShoppingCart/__tests__/ShoppingCart.test.jsx`

### Configuration
- `vitest.config.js` - Test configuration
- `src/test/setup.js` - Test setup file

---

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

---

## 🎯 Quick Integration

### 1. Import the Cart Component

```jsx
import ShoppingCart from './components/ShoppingCart';

function CartPage() {
  return <ShoppingCart />;
}
```

### 2. Add Items to Cart from Product Page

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

### 3. Display Cart Icon with Count

```jsx
import { useSelector } from 'react-redux';
import { ShoppingCart } from 'lucide-react';

function CartIcon() {
  const cartItems = useSelector((state) => state.cartReducer.cartItems);
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <a href="/cart" className="relative">
      <ShoppingCart className="w-6 h-6" />
      {count > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
          {count}
        </span>
      )}
    </a>
  );
}
```

---

## 🔧 Configuration Options

### Change GST Rate

In `src/utils/currency.js`:

```javascript
export const calculateGST = (amount, gstRate = 18) => {
  // Change 18 to your desired rate
};
```

### Modify Free Shipping Threshold

In `src/utils/currency.js`:

```javascript
export const calculateShipping = (amount, pincode = '') => {
  if (amount >= 500) { // Change 500 to your threshold
    return { charges: 0, isFree: true };
  }
  // ...
};
```

### Add More Coupons

In `src/services/mockApi.js`:

```javascript
const coupons = {
  'YOURCOUPON': { type: 'percentage', value: 15, minAmount: 600 },
  // Add more coupons here
};
```

---

## 🐛 Common Issues

### Cart Items Not Persisting?

Check browser console for localStorage errors. Clear localStorage:

```javascript
localStorage.clear();
```

### Razorpay Not Loading?

1. Check internet connection
2. Verify RAZORPAY_KEY_ID in `.env`
3. Check browser console for errors

### Tests Failing?

Clear dependencies and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Full Documentation

For complete documentation, see [SHOPPING_CART_README.md](./SHOPPING_CART_README.md)

---

## ✅ Feature Checklist

- ✅ INR currency formatting with Indian numbering
- ✅ GST calculation (18%)
- ✅ Shipping calculation (free above ₹500)
- ✅ Razorpay payment integration
- ✅ Indian address validation
- ✅ Pincode serviceability check
- ✅ Coupon system
- ✅ Stock validation
- ✅ Keyboard accessibility
- ✅ Screen reader support
- ✅ Responsive design
- ✅ Toast notifications
- ✅ Redux state management
- ✅ LocalStorage persistence
- ✅ Unit tests
- ✅ Form validation

---

## 🎨 Keyboard Shortcuts

- `Tab` - Navigate forward
- `Shift + Tab` - Navigate backward
- `Enter` / `Space` - Activate buttons
- `Escape` - Close modals

---

## 📞 Support

For questions or issues:
1. Check [SHOPPING_CART_README.md](./SHOPPING_CART_README.md)
2. Review [examples/CartExample.jsx](./src/examples/CartExample.jsx)
3. Open an issue on GitHub

---

**Happy Coding! 🎉**
