import { configureStore, GetDefaultMiddleware } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import vendorSlice from './slices/vendorSlice';
import orderSlice from './slices/orderSlice';
import cartSlice from './slices/cartSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    vendor: vendorSlice,
    order: orderSlice,
    cart: cartSlice,
  },
  middleware: (getDefaultMiddleware: GetDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

// Export RootState and AppDispatch types directly from here
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;