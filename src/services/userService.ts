import { api, ApiResponse, PaginatedData, QueryRequest } from './api';

// ── API User model (matches backend response) ───────────────

export interface ApiUser {
  id: string;
  name: string;
  surname: string;
  email: string;
  image: string;
  partnerId: number;
  role: number;      // 1 = Admin, 2 = Editor, 3 = Viewer, etc.
  state: number;     // 1 = Active, 2 = Inactive, etc.
}

// ── Role / State mappers ─────────────────────────────────────

export const ROLE_MAP: Record<number, string> = {
  1: 'Admin',
  2: 'Editor',
  3: 'Viewer',
};

export const STATE_MAP: Record<number, 'active' | 'inactive'> = {
  1: 'active',
  2: 'inactive',
};

export const ROLE_REVERSE_MAP: Record<string, number> = {
  Admin: 1,
  Editor: 2,
  Viewer: 3,
};

export const STATE_REVERSE_MAP: Record<string, number> = {
  active: 1,
  inactive: 2,
};

// ── Create request model ─────────────────────────────────────

export interface UserCreateRequest {
  name: string;
  surname: string;
  email: string;
  partnerId: number;
  role: number;
}

// ── Service methods ──────────────────────────────────────────

export const userService = {
  async create(data: UserCreateRequest) {
    return api.post<ApiResponse<any>>('/User/create', data);
  },

  async getAll(params: {
    pageNumber: number;
    pageSize: number;
    sortBy: string;
    desc: boolean;
    filters?: { field: string; value: string }[];
    partnerId?: number;
  }) {
    const body: QueryRequest = {
      partnerId: params.partnerId ?? 0,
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
    };

    return api.post<ApiResponse<PaginatedData<ApiUser>>>('/User/list', body);
  },
};
