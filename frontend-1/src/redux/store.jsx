import { configureStore } from '@reduxjs/toolkit';
import {
  registerUserSlice,
  loginSlice,
  updateSlice,
  getAllUsersSlice,
  deleteUserSlice,
} from './user.slice';
import productSlice from './product.slice';
import orderSlice from './order.slice';
import cartSlice from './cart.slice';

const store = configureStore({
  reducer: {
    registerReducer: registerUserSlice.reducer,
    loginReducer: loginSlice.reducer,
    updateUserReducer: updateSlice.reducer,
    getAllUsersReducer: getAllUsersSlice.reducer,
    deleteUserReducer: deleteUserSlice.reducer,
    productReducer: productSlice,
    orderReducer: orderSlice,
    cartReducer: cartSlice,
  },
});

// Persist cart items to localStorage without reducer side-effects
try {
  store.subscribe(() => {
    const { cartReducer } = store.getState();
    const items = cartReducer?.cartItems ?? [];
    localStorage.setItem('cartItems', JSON.stringify(items));
  });
} catch (_) {
  // ignore if localStorage is unavailable (tests/SSR)
}

export default store;
