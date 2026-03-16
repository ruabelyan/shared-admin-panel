import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { historyService, ApiHistoryRecord } from '../../services/historyService';
import { ApiError } from '../../services/api';
import { getDefaultTablePageSize } from '../../utils/userPreferences';

// ── Helper: convert base64 to data URI ───────────────────────

const toImageSrc = (base64: string | null): string | undefined => {
  if (!base64) return undefined;
  return `data:image/png;base64,${base64}`;
};

// ── Frontend model ───────────────────────────────────────────

export interface HistoryRecord {
  id: number;
  createdByUser: string;
  createdByUserImage?: string;
  clientName: string;
  clientId?: number;
  agentUser: string;
  agentUserImage?: string;
  type: string;
  action: string;
  creationDate: string;
}

const mapApiHistory = (h: ApiHistoryRecord): HistoryRecord => ({
  id: h.id,
  createdByUser: h.createdByUser,
  createdByUserImage: toImageSrc(h.createdByUserImage),
  clientName: h.clientName,
  clientId: h.clientId,
  agentUser: h.agentUser,
  agentUserImage: toImageSrc(h.agentUserImage),
  type: h.type,
  action: h.action,
  creationDate: h.creationDate,
});

// ── Async thunk ──────────────────────────────────────────────

interface FetchHistoryParams {
  pageNumber: number;
  pageSize: number;
  sortBy: string;
  desc: boolean;
  filters?: { field: string; value: string }[];
}

export const fetchHistory = createAsyncThunk(
  'history/fetchHistory',
  async (params: FetchHistoryParams, { rejectWithValue }) => {
    try {
      const response = await historyService.getAll(params);
      return {
        records: response.data.items.map(mapApiHistory),
        totalCount: response.data.totalCount,
        pageNumber: response.data.pageNumber,
        pageSize: response.data.pageSize,
      };
    } catch (err) {
      if (err instanceof ApiError) {
        return rejectWithValue(err.message);
      }
      return rejectWithValue('Failed to fetch history');
    }
  }
);

// ── State ────────────────────────────────────────────────────

interface HistoryState {
  records: HistoryRecord[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  currentPage: number;
  pageSize: number;
  sortKey: string;
  sortDir: 'asc' | 'desc';
}

const initialState: HistoryState = {
  records: [],
  totalCount: 0,
  loading: false,
  error: null,
  currentPage: 1,
  pageSize: getDefaultTablePageSize(),
  sortKey: 'creationDate',
  sortDir: 'desc',
};

// ── Slice ────────────────────────────────────────────────────

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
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
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload.records;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to fetch history';
      });
  },
});

export const { setCurrentPage, setPageSize, setSort } = historySlice.actions;
export default historySlice.reducer;
