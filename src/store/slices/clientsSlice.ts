import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { clientService, ApiClient, CLIENT_STATE_MAP } from '../../services/clientService';
import { ApiError } from '../../services/api';
import { getDefaultTablePageSize } from '../../utils/userPreferences';

// ── Frontend client model ────────────────────────────────────

export interface ClientRecord {
  id: number;
  clientCode: string;
  nameENG: string;
  surnameENG: string;
  nameArm: string;
  surnameArm: string;
  gender: string;
  email: string;
  mobileCode: string;
  mobileNumber: string;
  dateOfBirth: string;
  passportOrIdNumber: string;
  occupation: string;
  status: 'active' | 'inactive';
  creationDate: string;
  modifiedDate: string;
  createdUserFullName: string;
  agentUserFullName: string;
}

// Map API → frontend model (flatten to essential list fields)
const mapApiClient = (c: ApiClient): ClientRecord => ({
  id: c.id,
  clientCode: c.clientCode,
  nameENG: c.nameENG,
  surnameENG: c.surnameENG,
  nameArm: c.nameArm,
  surnameArm: c.surnameArm,
  gender: c.gender,
  email: c.email,
  mobileCode: c.mobileCode,
  mobileNumber: c.mobileNumber,
  dateOfBirth: c.dateOfBirth,
  passportOrIdNumber: c.passportOrIdNumber,
  occupation: c.occupation,
  status: CLIENT_STATE_MAP[c.state] || 'inactive',
  creationDate: c.creationDate,
  modifiedDate: c.modifiedDate,
  createdUserFullName: c.createdUserFullName,
  agentUserFullName: c.agentUserFullName,
});

// ── Async thunk ──────────────────────────────────────────────

interface FetchClientsParams {
  userId: string;
  pageNumber: number;
  pageSize: number;
  sortBy: string;
  desc: boolean;
  filters?: { field: string; value: string }[];
}

export const fetchClients = createAsyncThunk(
  'clients/fetchClients',
  async (params: FetchClientsParams, { rejectWithValue }) => {
    try {
      const response = await clientService.getAll(params);
      return {
        clients: response.data.items.map(mapApiClient),
        totalCount: response.data.totalCount,
        pageNumber: response.data.pageNumber,
        pageSize: response.data.pageSize,
      };
    } catch (err) {
      if (err instanceof ApiError) {
        return rejectWithValue(err.message);
      }
      return rejectWithValue('Failed to fetch clients');
    }
  }
);

// ── State ────────────────────────────────────────────────────

interface ClientsState {
  clients: ClientRecord[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  currentPage: number;
  pageSize: number;
  sortKey: string;
  sortDir: 'asc' | 'desc';
}

const initialState: ClientsState = {
  clients: [],
  totalCount: 0,
  loading: false,
  error: null,
  searchQuery: '',
  currentPage: 1,
  pageSize: getDefaultTablePageSize(),
  sortKey: 'creationDate',
  sortDir: 'desc',
};

// ── Slice ────────────────────────────────────────────────────

const clientsSlice = createSlice({
  name: 'clients',
  initialState,
  reducers: {
    deleteClientLocal(state, action: PayloadAction<number>) {
      state.clients = state.clients.filter(c => c.id !== action.payload);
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
      .addCase(fetchClients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClients.fulfilled, (state, action) => {
        state.loading = false;
        state.clients = action.payload.clients;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to fetch clients';
      });
  },
});

export const {
  deleteClientLocal,
  setSearchQuery, setCurrentPage, setPageSize, setSort, clearError,
} = clientsSlice.actions;
export default clientsSlice.reducer;
