import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { reportService, ReportSummary, ApiReportRecord } from '../../services/reportService';
import { ApiError } from '../../services/api';
import { getDefaultTablePageSize } from '../../utils/userPreferences';

// ── Frontend model ───────────────────────────────────────────

export interface ReportRecord {
  userName: string;
  clientsCount: number;
  accountsCount: number;
  cardsCount: number;
}

// ── Async thunks ─────────────────────────────────────────────

export const fetchReportSummary = createAsyncThunk(
  'reports/fetchSummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await reportService.getSummary();
      return response.data;
    } catch (err) {
      if (err instanceof ApiError) return rejectWithValue(err.message);
      return rejectWithValue('Failed to fetch report summary');
    }
  }
);

interface FetchListParams {
  pageNumber: number;
  pageSize: number;
  sortBy: string;
  desc: boolean;
  filters?: { field: string; value: string }[];
}

export const fetchReportList = createAsyncThunk(
  'reports/fetchList',
  async (params: FetchListParams, { rejectWithValue }) => {
    try {
      const response = await reportService.getList(params);
      return {
        records: response.data.items.map((r: ApiReportRecord): ReportRecord => ({
          userName: r.userName,
          clientsCount: r.clientsCount,
          accountsCount: r.accountsCount,
          cardsCount: r.cardsCount,
        })),
        totalCount: response.data.totalCount,
      };
    } catch (err) {
      if (err instanceof ApiError) return rejectWithValue(err.message);
      return rejectWithValue('Failed to fetch report data');
    }
  }
);

// ── State ────────────────────────────────────────────────────

interface ReportsState {
  summary: ReportSummary | null;
  summaryLoading: boolean;
  records: ReportRecord[];
  totalCount: number;
  loading: boolean;
  error: string | null;
  currentPage: number;
  pageSize: number;
  sortKey: string;
  sortDir: 'asc' | 'desc';
}

const initialState: ReportsState = {
  summary: null,
  summaryLoading: false,
  records: [],
  totalCount: 0,
  loading: false,
  error: null,
  currentPage: 1,
  pageSize: getDefaultTablePageSize(),
  sortKey: 'userName',
  sortDir: 'asc',
};

// ── Slice ────────────────────────────────────────────────────

const reportsSlice = createSlice({
  name: 'reports',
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
      // Summary
      .addCase(fetchReportSummary.pending, (state) => {
        state.summaryLoading = true;
      })
      .addCase(fetchReportSummary.fulfilled, (state, action) => {
        state.summaryLoading = false;
        state.summary = action.payload;
      })
      .addCase(fetchReportSummary.rejected, (state) => {
        state.summaryLoading = false;
      })
      // List
      .addCase(fetchReportList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReportList.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload.records;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchReportList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to fetch report data';
      });
  },
});

export const { setCurrentPage, setPageSize, setSort } = reportsSlice.actions;
export default reportsSlice.reducer;
