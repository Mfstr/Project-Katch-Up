#!/bin/sh
set -eu

export PGHOST="${PGHOST:-db}"
export PGPORT="${PGPORT:-5432}"
export PGUSER="${PGUSER:-supabase_admin}"
export PGDATABASE="${PGDATABASE:-postgres}"
export PGPASSWORD="${POSTGRES_PASSWORD:-local-dev-postgres-password-change-me}"

echo "[db-init] Waiting for PostgreSQL at ${PGHOST}:${PGPORT}..."
until pg_isready -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" >/dev/null 2>&1; do
  sleep 1
done

echo "[db-init] Waiting for auth.users table (created by GoTrue)..."
until [ "$(psql -tAc "SELECT to_regclass('auth.users') IS NOT NULL")" = "t" ]; do
  sleep 1
done

echo "[db-init] Ensuring migration tracking table exists..."
psql -v ON_ERROR_STOP=1 <<'SQL'
CREATE TABLE IF NOT EXISTS public._pk_docker_migrations (
  filename text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
SQL

echo "[db-init] Applying migrations from /migrations..."
for file in /migrations/*.sql; do
  [ -e "$file" ] || continue
  filename=$(basename "$file")
  already_applied=$(psql -tAc "SELECT 1 FROM public._pk_docker_migrations WHERE filename = '${filename}'" | tr -d '[:space:]')
  if [ "$already_applied" = "1" ]; then
    echo "[db-init] Skipping already-applied migration: ${filename}"
  else
    echo "[db-init] Applying migration: ${filename}"
    psql -v ON_ERROR_STOP=1 -f "$file"
    psql -v ON_ERROR_STOP=1 -c "INSERT INTO public._pk_docker_migrations (filename) VALUES ('${filename}') ON CONFLICT DO NOTHING;"
  fi
done

if [ "${SEED_DATABASE:-true}" = "true" ] && [ -f /seed.sql ]; then
  seed_exists=$(psql -tAc "SELECT 1 FROM auth.users WHERE id = 'a1111111-1111-1111-1111-111111111111'" | tr -d '[:space:]')
  if [ "$seed_exists" = "1" ]; then
    echo "[db-init] Seed user already present, skipping /seed.sql"
  else
    echo "[db-init] Seeding initial demo data from /seed.sql..."
    {
      echo "SET search_path = public, extensions, auth;"
      cat /seed.sql
    } | psql -v ON_ERROR_STOP=1
  fi
fi

echo "[db-init] Ensuring schema privileges and reloading PostgREST schema cache..."
psql -v ON_ERROR_STOP=1 <<'SQL'
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
NOTIFY pgrst, 'reload schema';
SQL

echo "[db-init] Database initialization complete."
