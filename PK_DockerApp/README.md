# PK_DockerApp — Standalone Containerized Environment

`PK_DockerApp` encapsulates the entirety of **Project Katch-Up** into a self-contained, multi-container Docker Compose environment with zero external service dependencies.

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

## Quick Start

From the `PK_DockerApp` directory (no `.env` file setup required for local standalone use):

```bash
cd PK_DockerApp
docker compose up --build -d
```

Or from the repository root:

```bash
docker compose -f PK_DockerApp/docker-compose.yml up --build -d
```

### Access URLs

- **Web App (Frontend):** http://localhost:5173
- **Backend API:** http://localhost:5050
- **Supabase Gateway (Auth & REST):** http://localhost:55321
- **PostgreSQL:** `localhost:55322` (user: `postgres`, database: `postgres`)

### Seeded Demo Account

On first startup (`SEED_DATABASE=true`), `supabase/seed.sql` creates a ready-to-use demo account with sample calendars and tasks:

- **Email:** `alex@example.com`
- **Password:** `password123`

You can also register new accounts directly through `/register` — email auto-confirmation is enabled in the standalone stack.

## Configuration

All environment variables have working standalone defaults in `docker-compose.yml`. To customize ports, credentials, feature flags, or connect to an external Supabase instance:

```bash
cp PK_DockerApp/.env.example PK_DockerApp/.env
```

Edit `PK_DockerApp/.env` and rebuild/restart:

```bash
docker compose -f PK_DockerApp/docker-compose.yml up --build -d
```

> **Note:** The default `POSTGRES_PASSWORD`, `JWT_SECRET`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` values are local development defaults. Rotate them before any non-local deployment.

## Useful Commands

```bash
# View container status
docker compose -f PK_DockerApp/docker-compose.yml ps

# Tail logs across all services
docker compose -f PK_DockerApp/docker-compose.yml logs -f

# Stop containers while preserving database state
docker compose -f PK_DockerApp/docker-compose.yml down

# Stop containers and wipe database volume for a clean reset
docker compose -f PK_DockerApp/docker-compose.yml down -v
```
