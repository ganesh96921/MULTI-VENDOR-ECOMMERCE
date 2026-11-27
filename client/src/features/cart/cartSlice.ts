import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import type { CartItem } from '@/storefront/types';

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

/** Cart lines are unique per product + variant, so two variants never merge. */
export function cartLineId(productId: string, variant?: string): string {
  return variant ? `${productId}::${variant}` : productId;
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: {
      reducer(state, action: PayloadAction<CartItem>) {
        const existing = state.items.find((item) => item.lineId === action.payload.lineId);
        if (existing) {
          existing.quantity += action.payload.quantity;
        } else {
          state.items.push(action.payload);
        }
      },
      prepare(input: Omit<CartItem, 'quantity' | 'lineId'> & { quantity?: number }) {
        const quantity = input.quantity ?? 1;
        return {
          payload: { ...input, quantity, lineId: cartLineId(input.productId, input.variant) },
        };
      },
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.lineId !== action.payload);
    },
    incrementQuantity(state, action: PayloadAction<string>) {
      const item = state.items.find((entry) => entry.lineId === action.payload);
      if (item) {
        item.quantity += 1;
      }
    },
    decrementQuantity(state, action: PayloadAction<string>) {
      const item = state.items.find((entry) => entry.lineId === action.payload);
      if (item) {
        item.quantity = Math.max(1, item.quantity - 1);
      }
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addToCart, removeFromCart, incrementQuantity, decrementQuantity, clearCart } =
  cartSlice.actions;

export const cartReducer = cartSlice.reducer;

export const selectCartItems = (state: RootState): CartItem[] => state.cart.items;

export const selectCartCount = (state: RootState): number =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0);

export const selectCartSubtotal = (state: RootState): number =>
  state.cart.items.reduce((total, item) => total + item.price * item.quantity, 0);

export const isInCart = (state: RootState, productId: string): boolean =>
  state.cart.items.some((item) => item.productId === productId);
