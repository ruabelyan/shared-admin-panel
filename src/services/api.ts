import { store } from '../store';
import { logout, setToken } from '../store/slices/authSlice';
import { clearAuthStorage } from './authService';

/** Backend base URL. Default: http://localhost:3001/api (mock server). Override with VITE_API_URL. */
export const getBaseUrl = () =>
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) || 'http://localhost:3001/api';

// ── Request / Response types ──────────────────────────────────

export interface QueryFilter {
  field: string;
  value: string;
}

export interface QueryPagination {
  pageNumber: number;
  pageSize: number;
}

export interface QuerySorting {
  sortBy: string;
  desc: boolean;
}

export interface QueryRequest {
  partnerId: number;
  query: {
    pagination: QueryPagination;
    sorting: QuerySorting;
    filters: QueryFilter[];
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  errors: string[];
  message: string;
}

export interface PaginatedData<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

// ── Track last API activity for session timeout ──────────────

let lastApiCallTime = Date.now();

export const getLastApiCallTime = () => lastApiCallTime;
export const resetApiCallTime = () => { lastApiCallTime = Date.now(); };

// ── Core fetch wrapper with interceptors ─────────────────────

class ApiError extends Error {
  status: number | string;
  errors: string[];

  constructor(status: number | string, message: string, errors: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

// ── Sign-out helper ──────────────────────────────────────────

function signOut() {
  const isLoginPage = window.location.pathname === '/login' || window.location.pathname === '/login/';
  clearAuthStorage();
  store.dispatch(logout());
  if (!isLoginPage) {
    window.location.replace('/login');
  }
}

// ── Token refresh logic ──────────────────────────────────────

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return null;

  // Avoid multiple concurrent refresh calls
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${getBaseUrl()}/Auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) return null;

      const data = await res.json();
      if (!data?.success || !data?.data?.accessToken) return null;

      // Save new tokens
      const newAccessToken = data.data.accessToken;
      const newRefreshToken = data.data.refreshToken || refreshToken;
      localStorage.setItem('accessToken', newAccessToken);
      localStorage.setItem('refreshToken', newRefreshToken);
      store.dispatch(setToken(newAccessToken));

      return newAccessToken;
    } catch {
      return null;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ── Raw fetch (no auth interceptors) ─────────────────────────

async function rawFetch(
  endpoint: string,
  options: RequestInit,
  token: string | null
): Promise<Response> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return fetch(`${getBaseUrl()}${endpoint}`, { ...options, headers });
}

// ── Main request with auth + refresh retry ───────────────────

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('accessToken');

  // Track activity
  lastApiCallTime = Date.now();

  let response: Response;
  try {
    response = await rawFetch(endpoint, options, token);
  } catch {
    // Network / CORS error — treat as potential auth failure
    const isLoginPage = window.location.pathname === '/login' || window.location.pathname === '/login/';
    if (!isLoginPage) {
      signOut();
    }
    throw new ApiError('FETCH_ERROR', 'Network error. Please check your connection.');
  }

  // ── 401 → attempt token refresh, then retry ──────────────
  if (response.status === 401) {
    const newToken = await tryRefreshToken();

    if (newToken) {
      // Retry original request with refreshed token
      try {
        response = await rawFetch(endpoint, options, newToken);
      } catch {
        signOut();
        throw new ApiError('FETCH_ERROR', 'Network error. Please check your connection.');
      }

      // If still 401 after refresh — give up
      if (response.status === 401) {
        signOut();
        throw new ApiError(401, 'Session expired. Please log in again.');
      }
    } else {
      // No refresh token or refresh failed
      signOut();
      throw new ApiError(401, 'Session expired. Please log in again.');
    }
  }

  // 403
  if (response.status === 403) {
    throw new ApiError(403, 'You do not have permission to perform this action.');
  }

  // Parse JSON
  let data: any;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(response.status, 'Invalid response from server.');
  }

  // API-level error (success: false)
  if (data && data.success === false) {
    const msg = data.message || data.errors?.[0] || 'An error occurred';
    throw new ApiError(response.status, msg, data.errors || []);
  }

  if (!response.ok) {
    throw new ApiError(response.status, data?.message || `Request failed (${response.status})`);
  }

  return data as T;
}

// ── API methods ──────────────────────────────────────────────

export const api = {
  get<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: 'GET' });
  },

  post<T>(endpoint: string, body: unknown): Promise<T> {
    return request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  put<T>(endpoint: string, body: unknown): Promise<T> {
    return request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  delete<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: 'DELETE' });
  },
};

export { ApiError };
