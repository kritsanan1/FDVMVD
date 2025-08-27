import { createSlice } from '@reduxjs/toolkit';

interface VendorState {
  // Define vendor-related state here
  vendors: any[]; // Placeholder
  isLoading: boolean;
  error: string | null;
}

const initialState: VendorState = {
  vendors: [],
  isLoading: false,
  error: null,
};

const vendorSlice = createSlice({
  name: 'vendor',
  initialState,
  reducers: {
    // Define vendor-related actions here
  },
});

export const { } = vendorSlice.actions;
export default vendorSlice.reducer;