# PK_DockerApp — Standalone Containerized Setup & Usage Guide

`PK_DockerApp` encapsulates the entirety of **Project Katch-Up** (React/Vite frontend, Express/TypeScript backend, Supabase Auth, PostgREST, Kong API Gateway, and PostgreSQL 15) into a self-contained Docker Compose environment with zero external dependencies.

---

## Prerequisites

* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (v24.0+) or Docker Engine with **Docker Compose v2** (`docker compose version`)
* Docker daemon running locally before starting the stack
* No local Node.js, PostgreSQL, or Supabase CLI installation is required

---

## Step-by-Step Setup

1. **Navigate to the repository (or directly into `PK_DockerApp`):**
   ```bash
   git clone https://github.com/Mfstr/Project-Katch-Up.git
   cd Project-Katch-Up
   ```

2. **(Optional) Customize environment variables:**
   All settings have working standalone local defaults in `docker-compose.yml`, so you can skip this step for default local usage. To customize ports, secrets, or connect to an external Supabase project:
   ```bash
   cp PK_DockerApp/.env.example PK_DockerApp/.env
   ```

3. **Build and launch the entire stack:**
   ```bash
   docker compose -f PK_DockerApp/docker-compose.yml up --build -d
   ```
   *(Or run `cd PK_DockerApp && docker compose up --build -d`.)*

   On first boot, the stack automatically:
   * Derives local `anon` and `service_role` JWT keys from `JWT_SECRET` (`pk-keys-init`) if not supplied
   * Configures internal PostgreSQL roles (`pk-db-roles`) and starts GoTrue Auth (`pk-auth`)
   * Applies all SQL migrations in `supabase/migrations/` idempotently (`pk-db-init`)
   * Seeds sample data from `supabase/seed.sql` when `SEED_DATABASE=true`

4. **Verify all containers are healthy:**
   ```bash
   docker compose -f PK_DockerApp/docker-compose.yml ps
   ```
   Wait until `pk-postgres`, `pk-auth`, `pk-kong`, `pk-backend`, and `pk-frontend` show `healthy` (or `Up`), and `pk-keys-init`, `pk-db-roles`, and `pk-db-init` show `Exited (0)`.

5. **Open the application:**
   * **Web Client (Frontend):** http://localhost:5173
   * **Backend API:** http://localhost:5050
   * **Supabase Gateway (Auth & REST):** http://localhost:55321
   * **PostgreSQL:** `localhost:55322` (user: `postgres`, database: `postgres`)

---

## Using the App

### Demo Credentials (Pre-Seeded)

When `SEED_DATABASE=true` (the default), `supabase/seed.sql` provisions a demo user with sample calendars and tasks:

* **Email:** `alex@example.com`
* **Password:** `password123`

### Registering New Accounts

You can also create new accounts directly at http://localhost:5173/register. Email auto-confirmation (`GOTRUE_MAILER_AUTOCONFIRM=true`) is enabled in the standalone stack so new accounts can log in immediately without SMTP configuration.

### Quick API Verification

```bash
# Log in as the seeded demo user and retrieve an access token
TOKEN=$(curl -s -X POST http://localhost:5050/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alex@example.com","password":"password123"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d.session?.access_token||'')")

# Query tasks for the authenticated user
curl -s http://localhost:5050/api/tasks \
  -H "Authorization: Bearer $TOKEN"
```

---

## Architecture

Running this stack starts all application layers on an isolated Docker bridge network (`pk-network`):

| Service | Container | Port (Host) | Purpose |
| --- | --- | --- | --- |
| `frontend` | `pk-frontend` | `5173` | Multi-stage Vite/React build served by Nginx with SPA fallback & `/api/` proxy |
| `backend` | `pk-backend` | `5050` | Multi-stage TypeScript/Node 22 Express API server |
| `kong` | `pk-kong` | `55321` | Supabase-compatible API gateway routing `/auth/v1/*` and `/rest/v1/*` |
| `auth` | `pk-auth` | internal (`9999`) | Supabase GoTrue authentication service (`GOTRUE_MAILER_AUTOCONFIRM=true`) |
| `rest` | `pk-rest` | internal (`3000`) | PostgREST server enforcing Supabase Row Level Security (RLS) |
| `keys-init` | `pk-keys-init` | one-shot | Derives matching `anon` and `service_role` JWTs from `JWT_SECRET` when omitted |
| `db-roles` | `pk-db-roles` | one-shot | Synchronizes internal PostgreSQL role passwords before Auth/PostgREST boot |
| `db-init` | `pk-db-init` | one-shot | Applies `supabase/migrations/*.sql` idempotently and seeds `supabase/seed.sql` |
| `db` | `pk-postgres` | `55322` | Supabase PostgreSQL 15 instance with persistent volume `pk_postgres_data` |

> **Note:** Standalone Supabase gateway and PostgreSQL ports default to `55321` and `55322` so they do not conflict if you also run `npx supabase start` (`54321`/`54322`).

---

## Configuration

Copy [PK_DockerApp/.env.example](.env.example) to `PK_DockerApp/.env` to override defaults:

| Variable | Default | Description |
| --- | --- | --- |
| `FRONTEND_PORT` | `5173` | Host port for the Nginx frontend |
| `BACKEND_PORT` | `5050` | Host port for the Express API server |
| `SUPABASE_PORT` | `55321` | Host port for Kong (Auth & REST gateway) |
| `POSTGRES_PORT` | `55322` | Host port for PostgreSQL |
| `VITE_API_URL` | `http://localhost:5050` | Browser-facing backend API URL baked into the frontend build |
| `ENABLE_CALENDAR` | `true` | Feature flag for `/api/calendars` routes |
| `SEED_DATABASE` | `true` | Seed `supabase/seed.sql` on first database initialization |
| `SUPABASE_URL` | `http://kong:8000` | Override to point the backend at an external Supabase instance |

> **Security Note:** The default `POSTGRES_PASSWORD` and `JWT_SECRET` values are local development defaults. Rotate them in `PK_DockerApp/.env` before any non-local deployment.

---

## Common Operations & Troubleshooting

```bash
# View container status
docker compose -f PK_DockerApp/docker-compose.yml ps

# Tail logs across all services (or inspect initialization logs)
docker compose -f PK_DockerApp/docker-compose.yml logs -f
docker logs pk-db-init
docker logs pk-backend

# Read this usage guide from inside the backend container
docker exec pk-backend cat /app/README.md

# Rebuild after pulling code changes
docker compose -f PK_DockerApp/docker-compose.yml up --build -d

# Stop containers while preserving database data
docker compose -f PK_DockerApp/docker-compose.yml down

# Stop containers and wipe database volume for a clean reset
docker compose -f PK_DockerApp/docker-compose.yml down -v
```

* **Port already allocated (`5050` or `5173`):** Stop any local `npm run dev` servers or set `FRONTEND_PORT` / `BACKEND_PORT` (and matching `VITE_API_URL`) in `PK_DockerApp/.env`.
* **Changes to `VITE_API_URL` not taking effect:** `VITE_API_URL` is a Vite build-time argument; pass `--build` (`docker compose -f PK_DockerApp/docker-compose.yml up --build -d`) after changing it.
