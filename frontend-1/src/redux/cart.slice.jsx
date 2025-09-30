import { createSlice } from '@reduxjs/toolkit';

const cartItems = localStorage.getItem('cartItems')
  ? JSON.parse(localStorage.getItem('cartItems'))
  : [];

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cartItems: cartItems,
  },
  reducers: {
    addItemToCart: (state, action) => {
      const { product, quantity } = action.payload;
      const { name, id, price, countInStock } = product;

      const existingItem = state.cartItems.find((item) => item.id === id);

      const clampedQty = Math.max(1, Math.min(quantity, countInStock || quantity));

      if (existingItem) {
        existingItem.quantity = Math.max(
          1,
          Math.min(existingItem.quantity + clampedQty, existingItem.countInStock || existingItem.quantity + clampedQty)
        );
      } else {
        state.cartItems.push({
          name,
          id,
          price,
          countInStock,
          quantity: clampedQty,
        });
      }
    },

    updateCartQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.cartItems.find((item) => item.id === id);

      if (item) {
        const q = Number(quantity) || 1;
        item.quantity = Math.max(1, Math.min(q, item.countInStock || q));
      }
    },

    removeFromCart: (state, action) => {
      const { id } = action.payload;
      state.cartItems = state.cartItems.filter((item) => item.id !== id);
    },

    clearCart: (state) => {
      state.cartItems = [];
    },
  },
});

export const { addItemToCart, updateCartQuantity, removeFromCart, clearCart } =
  cartSlice.actions;

export default cartSlice.reducer;
