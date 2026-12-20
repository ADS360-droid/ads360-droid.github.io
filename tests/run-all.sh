#!/usr/bin/env bash
# ADS 360 PRO · Ejecuta todas las pruebas de funcionamiento con un Supabase SIMULADO (no toca la base de datos real).
# Uso: bash tests/run-all.sh   (necesita Node 18+ y Playwright con Chromium)
set -u
cd "$(dirname "$0")/.."
node tests/mock-supabase.js "$PWD" 8090 8091 > /tmp/ads360-mock.log 2>&1 &
MOCK=$!
trap 'kill $MOCK 2>/dev/null' EXIT
sleep 1
rc=0
echo "== Sincronización, cuentas, conflictos y aislamiento" && node tests/e2e-sync.js || rc=1
echo "== Actualizaciones automáticas y modo sin conexión" && node tests/e2e-update.js || rc=1
echo "== Presupuesto mensual, deudas y copia de seguridad (cifras inventadas)" && node tests/e2e-deudas.js || rc=1
echo "== Idiomas (cobertura del francés)" && node tests/i18n-coverage.js || rc=1
exit $rc
