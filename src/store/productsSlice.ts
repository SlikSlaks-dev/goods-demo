import type { PayloadAction } from '@reduxjs/toolkit';

import { createSlice } from '@reduxjs/toolkit';

import type { Product } from '../types/product';

interface ProductsState {
  deletedIds: number[];
  localProducts: Product[];
}

const initialState: ProductsState = {
  deletedIds: [],
  localProducts: [],
};

const productsSlice = createSlice({
  initialState,
  name: 'products',
  reducers: {
    addProduct(state, action: PayloadAction<Omit<Product, 'id'>>) {
      state.localProducts.push({
        ...action.payload,
        id: Date.now(),
      });
    },
    deleteProduct(state, action: PayloadAction<number>) {
      const localIndex = state.localProducts.findIndex((p) => p.id === action.payload);
      if (localIndex !== -1) {
        state.localProducts.splice(localIndex, 1);
      } else {
        state.deletedIds.push(action.payload);
      }
    },
    editProduct(state, action: PayloadAction<Product>) {
      const localIndex = state.localProducts.findIndex((p) => p.id === action.payload.id);
      if (localIndex !== -1) {
        state.localProducts[localIndex] = action.payload;
      } else {
        state.localProducts.push(action.payload);
      }
    },
  },
});

export const { addProduct, deleteProduct, editProduct } = productsSlice.actions;
export default productsSlice.reducer;
