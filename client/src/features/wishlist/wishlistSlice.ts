import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';

export interface WishlistState {
  productIds: string[];
}

const initialState: WishlistState = {
  productIds: [],
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.productIds = state.productIds.includes(id)
        ? state.productIds.filter((productId) => productId !== id)
        : [...state.productIds, id];
    },
    removeFromWishlist(state, action: PayloadAction<string>) {
      state.productIds = state.productIds.filter((productId) => productId !== action.payload);
    },
    clearWishlist(state) {
      state.productIds = [];
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;

export const wishlistReducer = wishlistSlice.reducer;

export const selectWishlistIds = (state: RootState): string[] => state.wishlist.productIds;

export const selectWishlistCount = (state: RootState): number => state.wishlist.productIds.length;

export const isInWishlist = (state: RootState, productId: string): boolean =>
  state.wishlist.productIds.includes(productId);
