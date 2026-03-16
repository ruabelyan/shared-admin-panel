import { api, ApiResponse, PaginatedData } from './api';

// ── Summary model ────────────────────────────────────────────

export interface ReportSummaryItem {
  currentCount: number;
  previousCount: number;
  percentageChange: number;
  trend: number; // 1=up, 2=down, 3=neutral
}

export interface ReportSummary {
  clients: ReportSummaryItem;
  accounts: ReportSummaryItem;
  cards: ReportSummaryItem;
}

// ── List model ───────────────────────────────────────────────

export interface ApiReportRecord {
  userName: string;
  clientsCount: number;
  accountsCount: number;
  cardsCount: number;
}

// ── Service ──────────────────────────────────────────────────

interface GetListParams {
  pageNumber: number;
  pageSize: number;
  sortBy: string;
  desc: boolean;
  filters?: { field: string; value: string }[];
}

export const reportService = {
  async getSummary() {
    return api.get<ApiResponse<ReportSummary>>('/Report/summary');
  },

  async getList(params: GetListParams) {
    return api.post<ApiResponse<PaginatedData<ApiReportRecord>>>(
      '/Report/list',
      {
        partnerId: 1,
        query: {
          pagination: {
            pageNumber: params.pageNumber,
            pageSize: params.pageSize,
          },
          sorting: {
            sortBy: params.sortBy,
            desc: params.desc,
          },
          filters: params.filters || [],
        },
      }
    );
  },
};
