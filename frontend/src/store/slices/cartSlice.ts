import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem } from '@/types'; // Updated import path

interface CartState {
  items: CartItem[];
  totalAmount: number;
  deliveryFee: number;
  taxAmount: number;
  grandTotal: number;
}

const initialState: CartState = {
  items: [],
  totalAmount: 0,
  deliveryFee: 0,
  taxAmount: 0,
  grandTotal: 0,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state: CartState, action: PayloadAction<Omit<CartItem, 'id'>>) => {
      const existingItem = state.items.find(
        (item: CartItem) => item.menuItemId === action.payload.menuItemId
      );

      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.items.push({
          ...action.payload,
          id: Date.now().toString(), // Generate a unique ID for cart item
        });
      }

      cartSlice.caseReducers.calculateTotals(state);
    },
    removeFromCart: (state: CartState, action: PayloadAction<string>) => {
      state.items = state.items.filter((item: CartItem) => item.id !== action.payload);
      cartSlice.caseReducers.calculateTotals(state);
    },
    updateQuantity: (state: CartState, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find((item: CartItem) => item.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity;
        if (item.quantity <= 0) {
          state.items = state.items.filter((i: CartItem) => i.id !== action.payload.id);
        }
      }
      cartSlice.caseReducers.calculateTotals(state);
    },
    updateSpecialInstructions: (state: CartState, action: PayloadAction<{ id: string; instructions: string }>) => {
      const item = state.items.find((item: CartItem) => item.id === action.payload.id);
      if (item) {
        item.specialInstructions = action.payload.instructions;
      }
    },
    clearCart: (state: CartState) => {
      state.items = [];
      state.totalAmount = 0;
      state.deliveryFee = 0;
      state.taxAmount = 0;
      state.grandTotal = 0;
    },
    calculateTotals: (state: CartState) => {
      state.totalAmount = state.items.reduce((total: number, item: CartItem) => total + (item.price * item.quantity), 0);
      state.deliveryFee = state.totalAmount > 0 ? 2.99 : 0;
      state.taxAmount = parseFloat((state.totalAmount * 0.08).toFixed(2)); // 8% tax, fixed to 2 decimal places
      state.grandTotal = parseFloat((state.totalAmount + state.deliveryFee + state.taxAmount).toFixed(2));
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  updateSpecialInstructions,
  clearCart,
  calculateTotals,
} = cartSlice.actions;

export default cartSlice.reducer;