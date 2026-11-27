import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import type { AuthSession, AuthUser } from '@/storefront/types';
import { clearStoredAuth, readStoredAuth, writeStoredAuth } from './authStorage';

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  /** Phone awaiting OTP verification during the login flow. */
  pendingPhone: string | null;
}

const persisted = readStoredAuth();

const initialState: AuthState = {
  token: persisted?.token ?? null,
  user: persisted?.user ?? null,
  pendingPhone: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setPendingPhone(state, action: PayloadAction<string | null>) {
      state.pendingPhone = action.payload;
    },
    setCredentials(state, action: PayloadAction<AuthSession>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.pendingPhone = null;
      writeStoredAuth(action.payload);
    },
    signOut(state) {
      state.token = null;
      state.user = null;
      state.pendingPhone = null;
      clearStoredAuth();
    },
  },
});

export const { setPendingPhone, setCredentials, signOut } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectAuthUser = (state: RootState): AuthUser | null => state.auth.user;
export const selectAuthToken = (state: RootState): string | null => state.auth.token;
export const selectPendingPhone = (state: RootState): string | null => state.auth.pendingPhone;
export const selectIsAuthenticated = (state: RootState): boolean =>
  Boolean(state.auth.token && state.auth.user);
