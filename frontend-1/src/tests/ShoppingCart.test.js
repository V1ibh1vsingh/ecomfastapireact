import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../redux/cartSlice';
import ShoppingCart from '../components/ShoppingCart/ShoppingCart';

const renderWithRedux = (
  ui,
  { initialState, store = configureStore({ reducer: { cart: cartReducer }, preloadedState: initialState }) } = {}
) => {
  return {
    ...render(<Provider store={store}>{ui}</Provider>),
    store,
  };
};

describe('ShoppingCart', () => {
  it('renders empty cart message', () => {
    renderWithRedux(<ShoppingCart />);
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('renders cart items', () => {
    const initialState = {
      cart: {
        items: [{ id: 1, name: 'Test Product', price: 100, quantity: 1, image: '' }],
      },
    };
    renderWithRedux(<ShoppingCart />, { initialState });
    expect(screen.getByText('Test Product')).toBeInTheDocument();
  });
});
