import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { userService, ApiUser, ROLE_MAP, STATE_MAP } from '../../services/userService';
import { ApiError } from '../../services/api';
import { getDefaultTablePageSize } from '../../utils/userPreferences';

// ── Frontend user model ──────────────────────────────────────

export interface UserRecord {
  id: string;
  name: string;
  surname: string;
  email: string;
  image: string;
  partnerId: number;
  role: string;
  status: 'active' | 'inactive';
}

// Convert raw base64 image string to a data URI
const toImageSrc = (raw: string | null | undefined): string => {
  if (!raw) return '';
  if (raw.startsWith('data:') || raw.startsWith('http')) return raw;
  return `data:image/png;base64,${raw}`;
};

// Map API → frontend model
const mapApiUser = (u: ApiUser): UserRecord => ({
  id: u.id,
  name: u.name,
  surname: u.surname,
  email: u.email,
  image: toImageSrc(u.image),
  partnerId: u.partnerId,
  role: ROLE_MAP[u.role] || `Role ${u.role}`,
  status: STATE_MAP[u.state] || 'inactive',
});

// ── Async thunk ──────────────────────────────────────────────

interface FetchUsersParams {
  pageNumber: number;
  pageSize: number;
  sortBy: string;
  desc: boolean;
  filters?: { field: string; value: string }[];
}

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (params: FetchUsersParams, { rejectWithValue }) => {
    try {
      const response = await userService.getAll(params);
      return {
        users: response.data.items.map(mapApiUser),
        totalCount: response.data.totalCount,
        pageNumber: response.data.pageNumber,
        pageSize: response.data.pageSize,
      };
    } catch (err) {
      if (err instanceof ApiError) {
        return rejectWithValue(err.message);
      }
      return rejectWithValue('Failed to fetch users');
    }
  }
);

// ── State ────────────────────────────────────────────────────

interface UsersState {
  users: UserRecord[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  currentPage: number;
  pageSize: number;
  sortKey: string;
  sortDir: 'asc' | 'desc';
}

const initialState: UsersState = {
  users: [],
  totalCount: 0,
  loading: false,
  error: null,
  searchQuery: '',
  currentPage: 1,
  pageSize: getDefaultTablePageSize(),
  sortKey: 'name',
  sortDir: 'asc',
};

// ── Slice ────────────────────────────────────────────────────

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    // Local optimistic updates (still useful for add/edit/delete)
    addUserLocal(state, action: PayloadAction<UserRecord>) {
      state.users.unshift(action.payload);
      state.totalCount += 1;
    },
    updateUserLocal(state, action: PayloadAction<UserRecord>) {
      const idx = state.users.findIndex(u => u.id === action.payload.id);
      if (idx !== -1) state.users[idx] = action.payload;
    },
    deleteUserLocal(state, action: PayloadAction<string>) {
      state.users = state.users.filter(u => u.id !== action.payload);
      state.totalCount -= 1;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
      state.currentPage = 1;
    },
    setCurrentPage(state, action: PayloadAction<number>) {
      state.currentPage = action.payload;
    },
    setPageSize(state, action: PayloadAction<number>) {
      state.pageSize = action.payload;
      state.currentPage = 1;
    },
    setSort(state, action: PayloadAction<string>) {
      if (state.sortKey === action.payload) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortKey = action.payload;
        state.sortDir = 'asc';
      }
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to fetch users';
      });
  },
});

export const {
  addUserLocal, updateUserLocal, deleteUserLocal,
  setSearchQuery, setCurrentPage, setPageSize, setSort, clearError,
} = usersSlice.actions;
export default usersSlice.reducer;
