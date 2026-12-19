#!/usr/bin/env bash
# Uso: PGHOST=... PGPORT=... PGUSER=postgres bash tests/sql/run.sh
set -euo pipefail
cd "$(dirname "$0")"
psql -v ON_ERROR_STOP=1 -q -c 'drop database if exists ads360_test' -c 'create database ads360_test'
export PGDATABASE=ads360_test
psql -v ON_ERROR_STOP=1 -q -f 00-simular-supabase.sql
psql -v ON_ERROR_STOP=1 -q -f ../../supabase/ads360_supabase.sql > /dev/null
psql -v ON_ERROR_STOP=1 -q -f ../../supabase/ads360_supabase.sql > /dev/null   # dos veces: debe ser idempotente
psql -v ON_ERROR_STOP=1 -q -f 10-pruebas-rls.sql
