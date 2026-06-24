import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { clearCart } from './cartSlice';

const API_BASE = 'http://localhost:5157/api/orders';

// Async Thunks
export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (orderData, { getState, dispatch, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to place order');
      
      // Clear cart on successful order placement
      dispatch(clearCart());
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMyOrders',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await fetch(`${API_BASE}/my-orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch order history');
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchAdminOrders = createAsyncThunk(
  'orders/fetchAdminOrders',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await fetch(`${API_BASE}/admin-orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch admin orders');
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchOrderById',
  async (orderId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await fetch(`${API_BASE}/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch order details');
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ orderId, statusData }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await fetch(`${API_BASE}/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(statusData)
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to update order status');
      return data; // returns updated OrderResponseDto
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    orders: [],
    adminOrders: [],
    activeOrder: null,
    loading: false,
    error: null,
    success: false
  },
  reducers: {
    clearOrderSuccess: (state) => {
      state.success = false;
    },
    clearActiveOrder: (state) => {
      state.activeOrder = null;
    },
    updateActiveOrder: (state, action) => {
      state.activeOrder = action.payload;
      
      // Also update in orders list if present
      const customerIndex = state.orders.findIndex(o => o.id === action.payload.id);
      if (customerIndex !== -1) {
        state.orders[customerIndex] = action.payload;
      }
      
      // Also update in adminOrders list if present
      const adminIndex = state.adminOrders.findIndex(o => o.id === action.payload.id);
      if (adminIndex !== -1) {
        state.adminOrders[adminIndex] = action.payload;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Place Order
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.activeOrder = action.payload;
        state.orders.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch My Orders
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch Admin Orders
      .addCase(fetchAdminOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.adminOrders = action.payload;
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Order By Id (for tracking page)
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.activeOrder = action.payload;
      })
      
      // Update Order Status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        // Update in adminOrders list
        const adminIndex = state.adminOrders.findIndex(o => o.id === action.payload.id);
        if (adminIndex !== -1) {
          state.adminOrders[adminIndex] = action.payload;
        }
        
        // Update in customer orders list
        const customerIndex = state.orders.findIndex(o => o.id === action.payload.id);
        if (customerIndex !== -1) {
          state.orders[customerIndex] = action.payload;
        }

        // Update active tracking order if it matches
        if (state.activeOrder && state.activeOrder.id === action.payload.id) {
          state.activeOrder = action.payload;
        }
      });
  }
});

export const { clearOrderSuccess, clearActiveOrder, updateActiveOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
