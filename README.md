## Зависимости прода

- Docker 24+
- Docker Compose v2

## Как это запустить

1. Создаем корневой `.env` файл:

   ```bash
   cp .env.example .env
   ```

2. Открываем `.env` и вставляем токен от апи Keitaro:

   ```env
   KEITARO_API_KEY=your-keitaro-api-key
   ```

3. Просим докер сделать магические штуки:

   ```bash
   docker compose up -d --build
   ```

4. Открываем в браузере ссылку ниже и радуемся работающему сайту, наверное:
   - <http://localhost:3000>


## Скорее всего никому не нужная инструкция для локальной разработки, но китайский товарищ постарался и написал, так что пусть будет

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