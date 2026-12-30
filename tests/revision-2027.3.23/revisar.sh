#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/../.."
node tests/mock-supabase.js "$PWD" 8390 8391 >/dev/null &
m=$!
trap 'kill "$m" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$m"
node tests/revision-2027.3.23/reloj-espacio.cjs
