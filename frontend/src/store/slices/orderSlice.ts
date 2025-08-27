import { createSlice } from '@reduxjs/toolkit';

interface OrderState {
  // Define order-related state here
  orders: any[]; // Placeholder
  isLoading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  isLoading: false,
  error: null,
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    // Define order-related actions here
  },
});

export const { } = orderSlice.actions;
export default orderSlice.reducer;