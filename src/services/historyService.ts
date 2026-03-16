import { api, ApiResponse, PaginatedData } from './api';

// ── API History model (matches backend response) ─────────────

export interface ApiHistoryRecord {
  id: number;
  createdByUser: string;
  createdByUserImage: string | null;
  clientName: string;
  clientId?: number;
  agentUser: string;
  agentUserImage: string | null;
  type: string;
  action: string;
  creationDate: string;
}

// ── Service ──────────────────────────────────────────────────

interface GetAllParams {
  pageNumber: number;
  pageSize: number;
  sortBy: string;
  desc: boolean;
  filters?: { field: string; value: string }[];
}

export const historyService = {
  async getAll(params: GetAllParams) {
    return api.post<ApiResponse<PaginatedData<ApiHistoryRecord>>>(
      '/History/list',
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
