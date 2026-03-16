import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  authService,
  LoginRequest,
  LoginResponseData,
  saveAuthToStorage,
  clearAuthStorage,
  getStoredToken,
} from '../../services/authService';

// ── Types ────────────────────────────────────────────────────

interface AuthUser {
  id: string;
  email: string;
  name: string;
  surname: string;
  role: string;
  image: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// ── Async thunk ──────────────────────────────────────────────

export const loginUser = createAsyncThunk<
  LoginResponseData,
  LoginRequest,
  { rejectValue: string }
>('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const res = await authService.login(credentials);
    if (!res.success) {
      return rejectWithValue(res.message || res.errors?.[0] || 'Login failed');
    }
    saveAuthToStorage(res.data);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Login failed');
  }
});

// ── Restore from localStorage on init ────────────────────────

const storedToken = getStoredToken();
const storedUserId = localStorage.getItem('userId');
const storedEmail = localStorage.getItem('email');
const storedRole = localStorage.getItem('role');
const storedName = localStorage.getItem('userName');
const storedSurname = localStorage.getItem('userSurname');
const storedImage = localStorage.getItem('userImage');

const restoredUser: AuthUser | null = storedToken && storedUserId
  ? {
      id: storedUserId,
      email: storedEmail || '',
      name: storedName || '',
      surname: storedSurname || '',
      role: storedRole || '',
      image: storedImage || '',
    }
  : null;

// ── Slice ────────────────────────────────────────────────────

const initialState: AuthState = {
  user: restoredUser,
  token: storedToken,
  isAuthenticated: !!storedToken,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      clearAuthStorage();
    },
    setToken(state, action: { payload: string }) {
      state.token = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const d = action.payload;
        state.loading = false;
        state.isAuthenticated = true;
        state.token = d.accessToken;
        const img = d.image && !d.image.startsWith('data:') && !d.image.startsWith('http')
          ? `data:image/png;base64,${d.image}`
          : d.image || '';
        state.user = {
          id: d.userId,
          email: d.email,
          name: d.name,
          surname: d.surname,
          role: d.role,
          image: img,
        };
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
      });
  },
});

export const { logout, setToken, clearError } = authSlice.actions;
export default authSlice.reducer;
