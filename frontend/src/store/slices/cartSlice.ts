import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CartItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
  vendorId: string;
  vendorName: string;
}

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
    addToCart: (state, action: PayloadAction<Omit<CartItem, 'id'>>) => {
      const existingItem = state.items.find(
        item => item.menuItemId === action.payload.menuItemId
      );

      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.items.push({
          ...action.payload,
          id: Date.now().toString(),
        });
      }

      cartSlice.caseReducers.calculateTotals(state);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      cartSlice.caseReducers.calculateTotals(state);
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find(item => item.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity;
        if (item.quantity <= 0) {
          state.items = state.items.filter(i => i.id !== action.payload.id);
        }
      }
      cartSlice.caseReducers.calculateTotals(state);
    },
    updateSpecialInstructions: (state, action: PayloadAction<{ id: string; instructions: string }>) => {
      const item = state.items.find(item => item.id === action.payload.id);
      if (item) {
        item.specialInstructions = action.payload.instructions;
      }
    },
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.deliveryFee = 0;
      state.taxAmount = 0;
      state.grandTotal = 0;
    },
    calculateTotals: (state) => {
      state.totalAmount = state.items.reduce((total, item) => total + (item.price * item.quantity), 0);
      state.deliveryFee = state.totalAmount > 0 ? 2.99 : 0;
      state.taxAmount = state.totalAmount * 0.08; // 8% tax
      state.grandTotal = state.totalAmount + state.deliveryFee + state.taxAmount;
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