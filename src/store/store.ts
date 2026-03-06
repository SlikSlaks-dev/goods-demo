import { configureStore } from '@reduxjs/toolkit';

import authReducer from './authSlice';
import { baseApi } from './baseApi';
import productsReducer from './productsSlice';

export const store = configureStore({
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
    products: productsReducer,
  },
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
