import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

// Matches the product returned by the backend
export interface Product {
  _id: string;
  title: string;
  description: string;
  seller: string;
  price: { amount: number; currency: string };
  images: { url: string; alt: string }[];
  createdAt: string;
  updatedAt: string;
}

interface ProductState {
  sellerProducts: Product[];
}

const initialState: ProductState = {
  sellerProducts: [],
};

const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    setSellerProducts: (state, action: PayloadAction<Product[]>) => {
      state.sellerProducts = action.payload;
    },
  },
});

export const { setSellerProducts } = productSlice.actions;

export default productSlice.reducer;
