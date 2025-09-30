import { createSlice } from '@reduxjs/toolkit';
import { validateQuantity } from '../utils/validation';

const cartItems = localStorage.getItem('cartItems')
  ? JSON.parse(localStorage.getItem('cartItems'))
  : [];

const appliedCoupon = localStorage.getItem('appliedCoupon')
  ? JSON.parse(localStorage.getItem('appliedCoupon'))
  : null;

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cartItems: cartItems,
    appliedCoupon: appliedCoupon,
    loading: false,
    error: null,
    successMessage: null,
    shippingAddress: null,
  },
  reducers: {
    addItemToCart: (state, action) => {
      const { product, quantity } = action.payload;
      const { name, id, price, countInStock, image } = product;

      const existingItem = state.cartItems.find((item) => item.id === id);

      const validation = validateQuantity(
        existingItem ? existingItem.quantity + quantity : quantity,
        countInStock
      );

      if (!validation.valid) {
        state.error = validation.message;
        return;
      }

      if (existingItem) {
        existingItem.quantity = validation.value;
        state.successMessage = 'Cart updated successfully';
      } else {
        state.cartItems.push({
          name,
          id,
          price,
          countInStock,
          quantity: validation.value,
          image: image || '',
        });
        state.successMessage = 'Item added to cart';
      }

      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
      state.error = null;
    },

    updateCartQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.cartItems.find((item) => item.id === id);

      if (item) {
        const validation = validateQuantity(quantity, item.countInStock);
        
        if (!validation.valid) {
          state.error = validation.message;
          item.quantity = validation.value;
        } else {
          item.quantity = validation.value;
          state.error = null;
        }

        localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
      }
    },

    removeFromCart: (state, action) => {
      const { id } = action.payload;
      state.cartItems = state.cartItems.filter((item) => item.id !== id);
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
      state.successMessage = 'Item removed from cart';
      state.error = null;
    },

    clearCart: (state) => {
      state.cartItems = [];
      state.appliedCoupon = null;
      state.shippingAddress = null;
      localStorage.removeItem('cartItems');
      localStorage.removeItem('appliedCoupon');
      state.successMessage = 'Cart cleared';
    },

    applyCoupon: (state, action) => {
      state.appliedCoupon = action.payload;
      localStorage.setItem('appliedCoupon', JSON.stringify(action.payload));
      state.successMessage = action.payload.message;
    },

    removeCoupon: (state) => {
      state.appliedCoupon = null;
      localStorage.removeItem('appliedCoupon');
      state.successMessage = 'Coupon removed';
    },

    setShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
});

export const {
  addItemToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon,
  setShippingAddress,
  setLoading,
  setError,
  clearMessages,
} = cartSlice.actions;

export default cartSlice.reducer;
