/**
 * Mock API backend — runs on http://localhost:3001
 * Request/response shapes match frontend services (api.ts, *Service.ts).
 */

import express from 'express';
import cors from 'cors';
import {
  mockLoginResponse,
  mockUsers,
  mockClients,
  mockHistory,
  mockReportSummary,
  mockReportList,
  mockCountries,
  mockPhoneFormats,
  mockCommunities,
  mockAgents,
  CLIENT_CHECK,
  success,
  paginate,
} from './mockData.js';

const app = express();
const PORT = 3001;
const HOST = 'localhost';

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// ── Request model helpers (match frontend QueryRequest, ClientQueryRequest, etc.) ──

function getPagination(body) {
  const query = body?.query || {};
  const p = query.pagination || {};
  return {
    pageNumber: Math.max(1, Number(p.pageNumber) || 1),
    pageSize: Math.max(1, Math.min(100, Number(p.pageSize) || 10)),
  };
}

// ── Auth ─────────────────────────────────────────────────────
// Request: { email, password }  →  Response: ApiResponse<LoginResponseData>

app.post('/api/Auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      data: null,
      errors: ['Email and password required'],
      message: 'Invalid credentials',
    });
  }
  const data = {
    ...mockLoginResponse,
    email,
    name: (email.split('@')[0] || 'User').replace(/^\w/, (c) => c.toUpperCase()),
    surname: 'User',
  };
  res.json(success(data));
});

// Request: { refreshToken }  →  Response: ApiResponse<{ accessToken, refreshToken }>

app.post('/api/Auth/refresh-token', (req, res) => {
  const { refreshToken } = req.body || {};
  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      data: null,
      errors: ['Refresh token required'],
      message: 'Invalid request',
    });
  }
  res.json(
    success({
      accessToken: 'mock-access-token-refreshed-' + Date.now(),
      refreshToken,
    })
  );
});

// ── User ─────────────────────────────────────────────────────
// Request: QueryRequest { partnerId, query: { pagination, sorting, filters } }
// Response: ApiResponse<PaginatedData<ApiUser>>

app.post('/api/User/list', (req, res) => {
  const body = req.body || {};
  const { pageNumber, pageSize } = getPagination(body);
  const result = paginate(mockUsers, pageNumber, pageSize);
  res.json(success(result));
});

// Request: UserCreateRequest { name, surname, email, partnerId, role }
// Response: ApiResponse<{ id }>

app.post('/api/User/create', (req, res) => {
  res.json(success({ id: 'user-new-' + Date.now() }));
});

// Response: ApiResponse<AgentUser[]>

app.get('/api/User/list-agents', (req, res) => {
  res.json(success(mockAgents));
});

// ── Client ───────────────────────────────────────────────────
// Request: ClientQueryRequest { userId, query: { pagination, sorting, filters } }
// Response: ApiResponse<PaginatedData<ApiClient>>

app.post('/api/Client/list', (req, res) => {
  const body = req.body || {};
  const { pageNumber, pageSize } = getPagination(body);
  const result = paginate(mockClients, pageNumber, pageSize);
  res.json(success(result));
});

// Response: ApiResponse<ApiClient>

app.get('/api/Client/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const client = mockClients.find((c) => c.id === id);
  if (!client) {
    return res.status(404).json({
      success: false,
      data: null,
      errors: ['Client not found'],
      message: 'Client not found',
    });
  }
  res.json(success(client));
});

// Request: ClientCreateRequest (full client payload)
// Response: ApiResponse<ApiClient>

app.post('/api/Client/create', (req, res) => {
  const newId = Math.max(...mockClients.map((c) => c.id), 0) + 1;
  const client = { ...mockClients[0], id: newId, ...req.body };
  res.json(success(client));
});

// Request: { id, ...ClientCreateRequest }
// Response: ApiResponse<ApiClient>

app.post('/api/Client/update', (req, res) => {
  res.json(success(mockClients[0]));
});

// Response: ApiResponse<null>

app.delete('/api/Client/:id', (req, res) => {
  res.json(success(null));
});

// Query: ?passport=  →  Response: ApiResponse<ClientCheckStatusEnum>

app.post('/api/Client/check-client-exist', (req, res) => {
  const passport = req.query.passport || '';
  const status = passport === 'AN123456' ? CLIENT_CHECK.Exist : CLIENT_CHECK.NotFound;
  res.json(success(status));
});

// Query: ?passport=  →  Response: ApiResponse<ApiClient | null>

app.post('/api/Client/get-existingclient-Info', (req, res) => {
  const passport = req.query.passport || '';
  const client = passport === 'AN123456' ? mockClients[0] : null;
  res.json(success(client));
});

// ── Attachment ───────────────────────────────────────────────

app.post('/api/Attachment/upload', (req, res) => {
  res.json(success('mock-attachment-id-' + Date.now()));
});

app.get('/api/Attachment/download/:id', (req, res) => {
  res.setHeader('Content-Type', 'application/octet-stream');
  res.send(Buffer.from('mock file content'));
});

// ── History ──────────────────────────────────────────────────
// Request: { partnerId, query: { pagination, sorting, filters } }
// Response: ApiResponse<PaginatedData<ApiHistoryRecord>>

app.post('/api/History/list', (req, res) => {
  const body = req.body || {};
  const { pageNumber, pageSize } = getPagination(body);
  const result = paginate(mockHistory, pageNumber, pageSize);
  res.json(success(result));
});

// ── Report ───────────────────────────────────────────────────
// Response: ApiResponse<ReportSummary>

app.get('/api/Report/summary', (req, res) => {
  res.json(success(mockReportSummary));
});

// Request: { partnerId, query: { pagination, sorting, filters } }
// Response: ApiResponse<PaginatedData<ApiReportRecord>>

app.post('/api/Report/list', (req, res) => {
  const body = req.body || {};
  const { pageNumber, pageSize } = getPagination(body);
  const result = paginate(mockReportList, pageNumber, pageSize);
  res.json(success(result));
});

// ── Settings ─────────────────────────────────────────────────

app.get('/api/Settings/countries', (req, res) => {
  res.json(success(mockCountries));
});

app.get('/api/Settings/phone-formats', (req, res) => {
  res.json(success(mockPhoneFormats));
});

app.get('/api/Settings/communities', (req, res) => {
  res.json(success(mockCommunities));
});

// ── Start ───────────────────────────────────────────────────

app.listen(PORT, HOST, () => {
  console.log(`Mock API backend: http://${HOST}:${PORT}/api`);
});
