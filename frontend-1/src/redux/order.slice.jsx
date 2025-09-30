import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const placeOrder = createAsyncThunk(
  'order/placeOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      console.log(orderData)
      const response = await axios.post('/api/order', orderData);

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Create a Razorpay order on the server (amount in paise)
export const createRazorpayOrder = createAsyncThunk(
  'order/createRazorpayOrder',
  async ({ amount }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/payment/razorpay/create-order', {
        amount,
        currency: 'INR',
      });
      return response.data; // expected: { id, amount, currency }
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Create order failed' });
    }
  }
);

export const getOrdersByUserId = createAsyncThunk(
  'order/getOrdersByUserId',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/order/orderbyuser/${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getOrderById = createAsyncThunk(
  'order/getOrderById',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/order/orderbyid/${orderId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getAllOrders = createAsyncThunk(
  'order/getAllOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/order');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    placeOrderLoading: false,
    placeOrderSuccess: false,
    placeOrderError: false,
    createRazorpayOrderLoading: false,
    createRazorpayOrderError: false,
    razorpayOrder: null,
    getOrdersByUserIdLoading: false,
    getOrdersByUserIdError: false,
    getOrderByIdLoading: false,
    getOrderByIdError: false,
    getAllOrdersLoading: false,
    getAllOrdersError: false,
    orders: [],
    order: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createRazorpayOrder.pending, (state) => {
        state.createRazorpayOrderLoading = true;
        state.createRazorpayOrderError = false;
        state.razorpayOrder = null;
      })
      .addCase(createRazorpayOrder.fulfilled, (state, action) => {
        state.createRazorpayOrderLoading = false;
        state.createRazorpayOrderError = false;
        state.razorpayOrder = action.payload;
      })
      .addCase(createRazorpayOrder.rejected, (state) => {
        state.createRazorpayOrderLoading = false;
        state.createRazorpayOrderError = true;
      })
      .addCase(placeOrder.pending, (state) => {
        state.placeOrderLoading = true;
        state.placeOrderSuccess = false;
        state.placeOrderError = false;
      })
      .addCase(placeOrder.fulfilled, (state) => {
        state.placeOrderLoading = false;
        state.placeOrderSuccess = true;
        state.placeOrderError = false;
      })
      .addCase(placeOrder.rejected, (state) => {
        state.placeOrderLoading = false;
        state.placeOrderSuccess = false;
        state.placeOrderError = true;
      })
      .addCase(getOrdersByUserId.pending, (state) => {
        state.getOrdersByUserIdLoading = true;
        state.getOrdersByUserIdError = false;
      })
      .addCase(getOrdersByUserId.fulfilled, (state, action) => {
        state.getOrdersByUserIdLoading = false;
        state.getOrdersByUserIdError = false;
        state.orders = action.payload;
      })
      .addCase(getOrdersByUserId.rejected, (state) => {
        state.getOrdersByUserIdLoading = false;
        state.getOrdersByUserIdError = true;
      })
      .addCase(getOrderById.pending, (state) => {
        state.getOrderByIdLoading = true;
        state.getOrderByIdError = false;
      })
      .addCase(getOrderById.fulfilled, (state, action) => {
        state.getOrderByIdLoading = false;
        state.getOrderByIdError = false;
        state.order = action.payload;
      })
      .addCase(getOrderById.rejected, (state) => {
        state.getOrderByIdLoading = false;
        state.getOrderByIdError = true;
      })
      .addCase(getAllOrders.pending, (state) => {
        state.getAllOrdersLoading = true;
        state.getAllOrdersError = false;
      })
      .addCase(getAllOrders.fulfilled, (state, action) => {
        state.getAllOrdersLoading = false;
        state.getAllOrdersError = false;
        state.orders = action.payload;
      })
      .addCase(getAllOrders.rejected, (state) => {
        state.getAllOrdersLoading = false;
        state.getAllOrdersError = true;
      });
  },
});

export default orderSlice.reducer;
