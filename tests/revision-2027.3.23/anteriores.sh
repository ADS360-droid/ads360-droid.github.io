#!/usr/bin/env bash
# Los siete diagnósticos del ZIP de 2027.3.22, aislados de run-all.
set -eu
cd "$(dirname "$0")/../.."
node tests/mock-supabase.js "$PWD" 8290 8291 >/dev/null &
m=$!
trap 'kill "$m" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$m"
rc=0
for caso in ADS360_cierre desafia importa copias mensajes aviso revision-local; do
  echo "== $caso"
  node "tests/revision-2027.3.23/322/$caso.cjs" || rc=1
done
exit "$rc"
