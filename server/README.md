# Mock API Backend (localhost:3001)

Runs at **http://localhost:3001**. All routes live under `/api`. Request/response shapes match the frontend (see `src/services/api.ts` and `*Service.ts`).

## Endpoints (all return mock data)

- **Auth:** `POST /api/Auth/login`, `POST /api/Auth/refresh-token`
- **User:** `POST /api/User/list`, `POST /api/User/create`, `GET /api/User/list-agents`
- **Client:** `POST /api/Client/list`, `GET /api/Client/:id`, `POST /api/Client/create`, `POST /api/Client/update`, `DELETE /api/Client/:id`, `POST /api/Client/check-client-exist`, `POST /api/Client/get-existingclient-Info`
- **Attachment:** `POST /api/Attachment/upload`, `GET /api/Attachment/download/:id`
- **History:** `POST /api/History/list`
- **Report:** `GET /api/Report/summary`, `POST /api/Report/list`
- **Settings:** `GET /api/Settings/countries`, `GET /api/Settings/phone-formats`, `GET /api/Settings/communities`

## Run the backend

From the project root:

```bash
yarn server
# or: npm run server
```

The server binds to **http://localhost:3001** (port 3001). The frontend is configured to use `http://localhost:3001/api` by default.

## Use with the frontend

The frontend is configured to use `http://localhost:3001/api` when `VITE_API_URL` is not set. So:

1. Start the mock server: `yarn server`
2. Start the app: `yarn dev`
3. Open the app and log in with any email/password (mock login accepts any credentials)

To point the app at a different API, set `VITE_API_URL` in a `.env` file (e.g. `VITE_API_URL=https://your-api.com/api`).
