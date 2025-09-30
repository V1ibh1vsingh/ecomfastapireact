import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import store from '../redux/store.jsx';
import ShoppingCart from '../components/ShoppingCart.jsx';

const renderWithStore = (ui) => render(<Provider store={store}>{ui}</Provider>);

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(
    'currentUser',
    JSON.stringify({ id: 1, name: 'Test User', email: 'test@example.com', is_staff: false, is_active: true })
  );
  // Seed cart
  store.dispatch({
    type: 'cart/addItemToCart',
    payload: { product: { name: 'Item A', id: 101, price: 250, countInStock: 5 }, quantity: 2 },
  });
});

describe('ShoppingCart', () => {
  it('renders subtotal and pays via Razorpay mock', async () => {
    renderWithStore(<ShoppingCart />);
    // Subtotal should show INR
    expect(screen.getByTestId('subtotal-value').textContent).toContain('₹');

    // Fill required address fields
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByLabelText(/Phone/i), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByLabelText(/Address line 1/i), { target: { value: '221B Baker Street' } });
    fireEvent.change(screen.getByLabelText(/^City$/i), { target: { value: 'Mumbai' } });
    fireEvent.change(screen.getByLabelText(/State/i), { target: { value: 'Maharashtra' } });
    fireEvent.change(screen.getByLabelText(/PIN code/i), { target: { value: '400001' } });

    // Click pay
    fireEvent.click(screen.getByRole('button', { name: /Pay Now with Razorpay/i }));

    await waitFor(() => {
      // Success message appears
      expect(screen.getByText(/Your Order Placed Successfully/i)).toBeInTheDocument();
    });
  });
});
