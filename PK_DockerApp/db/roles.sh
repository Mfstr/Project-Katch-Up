#!/bin/sh
set -eu

export PGHOST="${PGHOST:-db}"
export PGPORT="${PGPORT:-5432}"
export PGUSER="${PGUSER:-supabase_admin}"
export PGDATABASE="${PGDATABASE:-postgres}"
export PGPASSWORD="${POSTGRES_PASSWORD:-local-dev-postgres-password-change-me}"

echo "[db-roles] Synchronizing Supabase service role passwords..."
psql -v ON_ERROR_STOP=1 -v pw="$PGPASSWORD" <<'SQL'
ALTER USER supabase_auth_admin WITH PASSWORD :'pw';
ALTER USER authenticator WITH PASSWORD :'pw';
SQL

echo "[db-roles] Role passwords synchronized."
