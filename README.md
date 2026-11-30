# Keitaro Campaign Manager

A test assignment project for managing Keitaro campaigns, streams and offers.

- **Frontend:** Next.js 16 (App Router, React 19, Tailwind CSS)
- **Backend:** FastAPI proxy for the Keitaro Admin API
- **Container runtime:** Docker Compose

The browser talks to the FastAPI proxy, and the proxy adds the Keitaro API key
server-side so the key is never exposed to the frontend.

## Features

- Campaign list with incremental loading while scrolling.
- Campaign creation form with searchable reference lists loaded from Keitaro.
- Campaign details with streams and offers.
- Integer share redistribution, share pinning (stored in `localStorage`), and
  deferred "Push to Keitaro" / "Cancel" edits.
- Every new campaign gets two streams automatically: one editable flow and one
  country-filtered fallback stream that redirects to Google.

## Requirements

- Docker 24+
- Docker Compose v2

Node.js and Python are not required on the host if you use Docker.

## Run with Docker

1. Create the backend environment file:

   ```bash
   cp app/.env.example app/.env
   ```

2. Open `app/.env` and set the Keitaro credentials:

   ```env
   KEITARO_API_URL=https://keitaro-for-tests.etolegko.com/admin_api/v1
   KEITARO_API_KEY=your-keitaro-api-key
   ALLOW_CORS=http://localhost:3000
   ```

3. Optionally create a root `.env` if you need a different public API URL:

   ```bash
   cp .env.example .env
   ```

   This value is baked into the frontend at build time. The default is
   `http://localhost:8000/api`, which works for local Docker Compose usage.

4. Build and start the containers:

   ```bash
   docker compose up --build
   ```

5. Open the app:

   - Frontend: <http://localhost:3000>
   - Backend docs: <http://localhost:8000/docs>

To stop the containers:

```bash
docker compose down
```

To rebuild the frontend after changing `NEXT_PUBLIC_KEITARO_API_URL`:

```bash
docker compose build --no-cache frontend
docker compose up
```

## Docker notes

- The frontend is built and served with **Node.js** (`node:22-alpine`), not Bun.
- The frontend uses Next.js `output: "standalone"`, so the runtime image only
  contains the files needed to run the server.
- The backend uses `python:3.13-slim`; dependencies are installed from
  `uv.lock` with `uv` in a builder stage, and `uv` is not included in the final
  image.
- The backend reads `KEITARO_API_URL`, `KEITARO_API_KEY` and `ALLOW_CORS` from
  `app/.env` through Compose.

## Local development (optional)

### Backend

```bash
cd app
uv sync
uv run uvicorn main:app --reload --port 8000
```

The backend expects `app/.env` to exist.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Or, if you prefer Bun locally:

```bash
cd frontend
bun install
bun dev
```

Create `frontend/.env` from `frontend/.env.example` if it does not exist.

## Project structure

```text
.
├── app/                 # FastAPI Keitaro proxy
│   ├── main.py
│   ├── pyproject.toml
│   ├── uv.lock
│   └── Dockerfile
├── frontend/            # Next.js application
│   ├── src/
│   │   ├── app/         # App Router pages
│   │   ├── api/         # Keitaro API client and types
│   │   ├── components/
│   │   ├── hooks/
│   │   └── streams.ts   # Share calculation and stream helpers
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```
