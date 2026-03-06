import type { PayloadAction } from '@reduxjs/toolkit';

import { createSlice } from '@reduxjs/toolkit';

import { clearTokens, loadRememberMe, loadTokens, saveTokens } from '../utils/tokenStorage';

interface AuthState {
  accessToken: null | string;
  refreshToken: null | string;
  rememberMe: boolean;
}

const storedTokens = loadTokens();

const initialState: AuthState = {
  accessToken: storedTokens?.accessToken ?? null,
  refreshToken: storedTokens?.refreshToken ?? null,
  rememberMe: loadRememberMe(),
};

const authSlice = createSlice({
  initialState,
  name: 'auth',
  reducers: {
    logout(state) {
      state.accessToken = null;
      state.refreshToken = null;
      clearTokens();
    },
    setCredentials(state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      saveTokens(action.payload, state.rememberMe);
    },
    setRememberMe(state, action: PayloadAction<boolean>) {
      state.rememberMe = action.payload;
    },
  },
});

export const { logout, setCredentials, setRememberMe } = authSlice.actions;
export default authSlice.reducer;
