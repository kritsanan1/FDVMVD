import { configureStore } from '@reduxjs/toolkit'; // Removed MiddlewareArray
import authSlice from './slices/authSlice';
import vendorSlice from './slices/vendorSlice';
import orderSlice from './slices/orderSlice';
import cartSlice from './slices/cartSlice';
// Removed import of RootState from '../types' to avoid circular dependency

export const store = configureStore({
  reducer: {
    auth: authSlice,
    vendor: vendorSlice,
    order: orderSlice,
    cart: cartSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

// Export RootState and AppDispatch types directly from here
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;