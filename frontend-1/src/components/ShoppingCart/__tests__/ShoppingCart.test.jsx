import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../../../redux/cart.slice';
import ShoppingCart from '../ShoppingCart';
import * as mockApi from '../../../services/mockApi';

// Mock the API
vi.mock('../../../services/mockApi', () => ({
  checkStockAvailability: vi.fn(),
  applyCouponCode: vi.fn(),
}));

const renderWithStore = (initialState = {}) => {
  const store = configureStore({
    reducer: {
      cartReducer: cartReducer,
    },
    preloadedState: {
      cartReducer: {
        cartItems: [],
        appliedCoupon: null,
        loading: false,
        error: null,
        successMessage: null,
        shippingAddress: null,
        ...initialState,
      },
    },
  });

  return render(
    <Provider store={store}>
      <ShoppingCart />
    </Provider>
  );
};

describe('ShoppingCart Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApi.checkStockAvailability.mockResolvedValue({
      isAvailable: true,
      message: 'Item is available',
    });
  });

  describe('Empty Cart', () => {
    it('should display empty cart message', () => {
      renderWithStore();
      expect(screen.getByText(/Your Cart is Empty/i)).toBeInTheDocument();
      expect(screen.getByText(/Add items to your cart/i)).toBeInTheDocument();
    });

    it('should display continue shopping link', () => {
      renderWithStore();
      const link = screen.getByText(/Continue Shopping/i);
      expect(link).toBeInTheDocument();
      expect(link.closest('a')).toHaveAttribute('href', '/');
    });
  });

  describe('Cart with Items', () => {
    const cartItems = [
      {
        id: 1,
        name: 'Test Product 1',
        price: 500,
        quantity: 2,
        countInStock: 10,
        image: 'test1.jpg',
      },
      {
        id: 2,
        name: 'Test Product 2',
        price: 300,
        quantity: 1,
        countInStock: 5,
        image: 'test2.jpg',
      },
    ];

    it('should display cart items', () => {
      renderWithStore({ cartItems });
      expect(screen.getByText('Test Product 1')).toBeInTheDocument();
      expect(screen.getByText('Test Product 2')).toBeInTheDocument();
    });

    it('should display item count in header', () => {
      renderWithStore({ cartItems });
      expect(screen.getByText(/Shopping Cart \(2 items\)/i)).toBeInTheDocument();
    });

    it('should display correct prices', () => {
      renderWithStore({ cartItems });
      expect(screen.getByText(/₹500.00/)).toBeInTheDocument();
      expect(screen.getByText(/₹300.00/)).toBeInTheDocument();
    });

    it('should display quantity controls', () => {
      renderWithStore({ cartItems });
      const quantityInputs = screen.getAllByRole('spinbutton');
      expect(quantityInputs).toHaveLength(2);
      expect(quantityInputs[0]).toHaveValue(2);
      expect(quantityInputs[1]).toHaveValue(1);
    });

    it('should calculate subtotal correctly', () => {
      renderWithStore({ cartItems });
      // Subtotal: (500 * 2) + (300 * 1) = 1300
      expect(screen.getByText(/₹1,300.00/)).toBeInTheDocument();
    });

    it('should display GST calculation', () => {
      renderWithStore({ cartItems });
      // GST 18% on 1300 = 234
      expect(screen.getByText(/GST \(18%\)/i)).toBeInTheDocument();
    });

    it('should display shipping information', () => {
      renderWithStore({ cartItems });
      expect(screen.getByText(/Shipping/i)).toBeInTheDocument();
    });
  });

  describe('Quantity Updates', () => {
    const cartItems = [
      {
        id: 1,
        name: 'Test Product',
        price: 500,
        quantity: 2,
        countInStock: 10,
      },
    ];

    it('should have decrease button', () => {
      renderWithStore({ cartItems });
      const decreaseButtons = screen.getAllByLabelText(/Decrease quantity/i);
      expect(decreaseButtons).toHaveLength(1);
    });

    it('should have increase button', () => {
      renderWithStore({ cartItems });
      const increaseButtons = screen.getAllByLabelText(/Increase quantity/i);
      expect(increaseButtons).toHaveLength(1);
    });

    it('should disable decrease button when quantity is 1', () => {
      const items = [{ ...cartItems[0], quantity: 1 }];
      renderWithStore({ cartItems: items });
      const decreaseButton = screen.getByLabelText(/Decrease quantity/i);
      expect(decreaseButton).toBeDisabled();
    });

    it('should disable increase button when quantity equals stock', () => {
      const items = [{ ...cartItems[0], quantity: 10, countInStock: 10 }];
      renderWithStore({ cartItems: items });
      const increaseButton = screen.getByLabelText(/Increase quantity/i);
      expect(increaseButton).toBeDisabled();
    });
  });

  describe('Coupon Application', () => {
    const cartItems = [
      {
        id: 1,
        name: 'Test Product',
        price: 500,
        quantity: 2,
        countInStock: 10,
      },
    ];

    it('should display coupon input field', () => {
      renderWithStore({ cartItems });
      expect(screen.getByPlaceholderText(/Enter code/i)).toBeInTheDocument();
    });

    it('should display apply button', () => {
      renderWithStore({ cartItems });
      const applyButtons = screen.getAllByRole('button', { name: /Apply/i });
      expect(applyButtons.length).toBeGreaterThan(0);
    });

    it('should show applied coupon', () => {
      const appliedCoupon = {
        code: 'SAVE10',
        discount: 100,
        message: 'Coupon applied',
      };
      renderWithStore({ cartItems, appliedCoupon });
      expect(screen.getByText(/SAVE10 Applied/i)).toBeInTheDocument();
    });

    it('should display discount in price breakdown', () => {
      const appliedCoupon = {
        code: 'SAVE10',
        discount: 100,
        message: 'Coupon applied',
      };
      renderWithStore({ cartItems, appliedCoupon });
      expect(screen.getByText(/Discount/i)).toBeInTheDocument();
      expect(screen.getByText(/-₹100.00/)).toBeInTheDocument();
    });
  });

  describe('Checkout Button', () => {
    const cartItems = [
      {
        id: 1,
        name: 'Test Product',
        price: 500,
        quantity: 2,
        countInStock: 10,
      },
    ];

    it('should display proceed to checkout button', () => {
      renderWithStore({ cartItems });
      expect(screen.getByText(/Proceed to Checkout/i)).toBeInTheDocument();
    });

    it('should show checkout form when clicked', () => {
      renderWithStore({ cartItems });
      const checkoutButton = screen.getByText(/Proceed to Checkout/i);
      fireEvent.click(checkoutButton);
      expect(screen.getByText(/Delivery Address/i)).toBeInTheDocument();
    });
  });

  describe('Clear Cart', () => {
    const cartItems = [
      {
        id: 1,
        name: 'Test Product',
        price: 500,
        quantity: 2,
        countInStock: 10,
      },
    ];

    it('should display clear cart button', () => {
      renderWithStore({ cartItems });
      expect(screen.getByText(/Clear Cart/i)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    const cartItems = [
      {
        id: 1,
        name: 'Test Product',
        price: 500,
        quantity: 2,
        countInStock: 10,
      },
    ];

    it('should have proper ARIA labels', () => {
      renderWithStore({ cartItems });
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByLabelText(/Cart item:/i)).toBeInTheDocument();
    });

    it('should have accessible quantity controls', () => {
      renderWithStore({ cartItems });
      expect(screen.getByLabelText(/Quantity:/i)).toBeInTheDocument();
      expect(screen.getByRole('group', { name: /Quantity controls/i })).toBeInTheDocument();
    });

    it('should have accessible remove button', () => {
      renderWithStore({ cartItems });
      expect(screen.getByLabelText(/Remove Test Product from cart/i)).toBeInTheDocument();
    });
  });
});
