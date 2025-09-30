import { describe, it, expect, beforeEach } from 'vitest';
import cartReducer, {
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
} from '../cart.slice';

describe('Cart Slice', () => {
  let initialState;

  beforeEach(() => {
    initialState = {
      cartItems: [],
      appliedCoupon: null,
      loading: false,
      error: null,
      successMessage: null,
      shippingAddress: null,
    };
    localStorage.clear();
  });

  describe('addItemToCart', () => {
    it('should add new item to cart', () => {
      const product = {
        id: 1,
        name: 'Test Product',
        price: 100,
        countInStock: 10,
        image: 'test.jpg',
      };

      const state = cartReducer(
        initialState,
        addItemToCart({ product, quantity: 2 })
      );

      expect(state.cartItems).toHaveLength(1);
      expect(state.cartItems[0]).toEqual({
        id: 1,
        name: 'Test Product',
        price: 100,
        countInStock: 10,
        quantity: 2,
        image: 'test.jpg',
      });
      expect(state.successMessage).toBe('Item added to cart');
      expect(state.error).toBeNull();
    });

    it('should update quantity if item already exists', () => {
      const product = {
        id: 1,
        name: 'Test Product',
        price: 100,
        countInStock: 10,
      };

      let state = cartReducer(
        initialState,
        addItemToCart({ product, quantity: 2 })
      );

      state = cartReducer(state, addItemToCart({ product, quantity: 3 }));

      expect(state.cartItems).toHaveLength(1);
      expect(state.cartItems[0].quantity).toBe(5);
      expect(state.successMessage).toBe('Cart updated successfully');
    });

    it('should not exceed stock limit', () => {
      const product = {
        id: 1,
        name: 'Test Product',
        price: 100,
        countInStock: 5,
      };

      const state = cartReducer(
        initialState,
        addItemToCart({ product, quantity: 10 })
      );

      expect(state.cartItems).toHaveLength(0);
      expect(state.error).toContain('5 items available');
    });

    it('should not exceed maximum quantity of 10', () => {
      const product = {
        id: 1,
        name: 'Test Product',
        price: 100,
        countInStock: 20,
      };

      const state = cartReducer(
        initialState,
        addItemToCart({ product, quantity: 15 })
      );

      expect(state.cartItems).toHaveLength(0);
      expect(state.error).toContain('Maximum 10');
    });
  });

  describe('updateCartQuantity', () => {
    it('should update item quantity', () => {
      const initialWithItems = {
        ...initialState,
        cartItems: [
          {
            id: 1,
            name: 'Test Product',
            price: 100,
            countInStock: 10,
            quantity: 2,
          },
        ],
      };

      const state = cartReducer(
        initialWithItems,
        updateCartQuantity({ id: 1, quantity: 5 })
      );

      expect(state.cartItems[0].quantity).toBe(5);
      expect(state.error).toBeNull();
    });

    it('should enforce stock limits', () => {
      const initialWithItems = {
        ...initialState,
        cartItems: [
          {
            id: 1,
            name: 'Test Product',
            price: 100,
            countInStock: 5,
            quantity: 2,
          },
        ],
      };

      const state = cartReducer(
        initialWithItems,
        updateCartQuantity({ id: 1, quantity: 10 })
      );

      expect(state.cartItems[0].quantity).toBe(5);
      expect(state.error).toContain('5 items available');
    });

    it('should enforce minimum quantity of 1', () => {
      const initialWithItems = {
        ...initialState,
        cartItems: [
          {
            id: 1,
            name: 'Test Product',
            price: 100,
            countInStock: 10,
            quantity: 2,
          },
        ],
      };

      const state = cartReducer(
        initialWithItems,
        updateCartQuantity({ id: 1, quantity: 0 })
      );

      expect(state.cartItems[0].quantity).toBe(1);
      expect(state.error).toContain('at least 1');
    });
  });

  describe('removeFromCart', () => {
    it('should remove item from cart', () => {
      const initialWithItems = {
        ...initialState,
        cartItems: [
          { id: 1, name: 'Product 1', price: 100, quantity: 2 },
          { id: 2, name: 'Product 2', price: 200, quantity: 1 },
        ],
      };

      const state = cartReducer(
        initialWithItems,
        removeFromCart({ id: 1 })
      );

      expect(state.cartItems).toHaveLength(1);
      expect(state.cartItems[0].id).toBe(2);
      expect(state.successMessage).toBe('Item removed from cart');
    });
  });

  describe('clearCart', () => {
    it('should clear all cart items', () => {
      const initialWithItems = {
        ...initialState,
        cartItems: [
          { id: 1, name: 'Product 1', price: 100, quantity: 2 },
          { id: 2, name: 'Product 2', price: 200, quantity: 1 },
        ],
        appliedCoupon: { code: 'TEST', discount: 50 },
      };

      const state = cartReducer(initialWithItems, clearCart());

      expect(state.cartItems).toHaveLength(0);
      expect(state.appliedCoupon).toBeNull();
      expect(state.shippingAddress).toBeNull();
      expect(state.successMessage).toBe('Cart cleared');
    });
  });

  describe('applyCoupon', () => {
    it('should apply coupon', () => {
      const coupon = {
        code: 'SAVE10',
        discount: 100,
        message: 'Coupon applied successfully',
      };

      const state = cartReducer(initialState, applyCoupon(coupon));

      expect(state.appliedCoupon).toEqual(coupon);
      expect(state.successMessage).toBe('Coupon applied successfully');
    });
  });

  describe('removeCoupon', () => {
    it('should remove applied coupon', () => {
      const initialWithCoupon = {
        ...initialState,
        appliedCoupon: { code: 'SAVE10', discount: 100 },
      };

      const state = cartReducer(initialWithCoupon, removeCoupon());

      expect(state.appliedCoupon).toBeNull();
      expect(state.successMessage).toBe('Coupon removed');
    });
  });

  describe('setShippingAddress', () => {
    it('should set shipping address', () => {
      const address = {
        fullName: 'John Doe',
        mobile: '9876543210',
        pincode: '400001',
      };

      const state = cartReducer(initialState, setShippingAddress(address));

      expect(state.shippingAddress).toEqual(address);
    });
  });

  describe('setLoading', () => {
    it('should set loading state', () => {
      const state = cartReducer(initialState, setLoading(true));
      expect(state.loading).toBe(true);
    });
  });

  describe('setError', () => {
    it('should set error and clear loading', () => {
      const initialWithLoading = { ...initialState, loading: true };
      const state = cartReducer(
        initialWithLoading,
        setError('Something went wrong')
      );

      expect(state.error).toBe('Something went wrong');
      expect(state.loading).toBe(false);
    });
  });

  describe('clearMessages', () => {
    it('should clear error and success messages', () => {
      const initialWithMessages = {
        ...initialState,
        error: 'Error message',
        successMessage: 'Success message',
      };

      const state = cartReducer(initialWithMessages, clearMessages());

      expect(state.error).toBeNull();
      expect(state.successMessage).toBeNull();
    });
  });
});
