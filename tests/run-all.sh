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
echo "== Trayectos de la jornada (datos ficticios)" && node tests/e2e-trayectos.js || rc=1
echo "== Registros anteriores: datos de la versión publicada (main) abiertos con la nueva"
if git fetch -q --depth=1 origin main 2>/dev/null; then
  MIG=$(mktemp -d); mkdir -p "$MIG/anterior" "$MIG/nueva"
  git archive FETCH_HEAD | tar -x -C "$MIG/anterior"
  cp index.html i18n.js ads360-config.js service-worker.js version.json manifest.json privacidad.html ./*.png "$MIG/nueva/"
  python3 -m http.server 8096 -d "$MIG" > /dev/null 2>&1 &
  WEB=$!; sleep 1
  node tests/e2e-migracion.js http://localhost:8096/ || rc=1
  kill $WEB 2>/dev/null; rm -rf "$MIG"
else echo "  (sin acceso a main: prueba omitida)"; fi
echo "== Presupuesto mensual, deudas y copia de seguridad (cifras inventadas)" && node tests/e2e-deudas.js || rc=1
echo "== Finanzas premium: círculo, Año/Mes/Semana/Día, sin restar dos veces (cifras inventadas)" && node tests/e2e-finanzas-premium.js || rc=1
echo "== Varios trayectos en una jornada (Sevilla → Madrid → Burgos → Girona, ficticio)" && node tests/e2e-varios-trayectos.js || rc=1
echo "== Cierre de jornada sin repetir datos (ficticio)" && node tests/e2e-cierre.js || rc=1
echo "== Pausa en curso, botones rápidos y Ruta completa (ficticio)" && node tests/e2e-ruta-pausa.js || rc=1
echo "== Presupuesto y objetivo: cálculo automático, cuotas sin duplicar, objetivo opcional y meses en español (ficticio, ES y FR)" && node tests/e2e-presupuesto.js && IDIOMA=fr node tests/e2e-presupuesto.js || rc=1
echo "== Valor de mi tiempo: salario, día y hora naturales, gastos en meses, días y horas, dos móviles (ES y FR)" && node tests/e2e-valor-tiempo.js || rc=1
echo "== Gastos en tiempo, presupuesto y registrados por separado (ES y FR)" && node tests/e2e-gastos-horas.js || rc=1
echo "== Gastos en tiempo: cada gasto, cuotas una sola vez, neto restante, porcentajes y tiempo al apuntar (ES y FR)" && node tests/e2e-gastos-horas-detalle.js || rc=1
echo "== Gastos en tiempo: regresión de la revisión de ChatGPT (mismo pago, salario real o estimado, año parcial, semana entre dos meses)" && node tests/e2e-gastos-horas-revision.js || rc=1
echo "== «1 min sin clasificar»: prevención al elegir la actividad y reparación de huecos cortos (ficticio, ES y FR)" && node tests/e2e-sin-clasificar.js && IDIOMA=fr node tests/e2e-sin-clasificar.js || rc=1
echo "== Parte semanal con los trayectos de Jornada: Sevilla → Madrid → Burgos → Girona, viaje antiguo, duplicados y exportación (ficticio)" && node tests/e2e-parte-semanal.js || rc=1
echo "== Colores del aro de la pausa: 39:59, 40:00, 44:59, 45:00, 52:00 y sin datos (360 y 390 px)" && node tests/e2e-pausa-colores.js && IDIOMA=fr ANCHA=1 node tests/e2e-pausa-colores.js || rc=1
echo "== Inicio y Jornada: datos mostrados = datos calculados (ficticios)" && node tests/e2e-inicio-jornada.js || rc=1
echo "== Inicio y Jornada a 360, 390 y 412 px (sin jornada, activa, finalizada): nada tapado ni cortado" && node tests/ui/capturas.js http://localhost:8090/ "${TMPDIR:-/tmp}/ads360-capturas" && IDIOMA=fr ANCHA=1 node tests/ui/capturas.js http://localhost:8090/ "${TMPDIR:-/tmp}/ads360-capturas-fr" || rc=1
echo "== Finanzas con historial largo: mismas cifras sin recalcular los viajes, e interruptores con nombre (ficticio, ES y FR)" && node tests/e2e-rendimiento.js || rc=1
echo "== Tarjetas bancarias: movimientos sin duplicar, copia, privacidad y ES/FR (ficticio)" && node tests/e2e-tarjetas.js || rc=1
echo "== Calendario laboral: festivos, vacaciones, puentes, estadísticas, dos ventanas y dos móviles (ficticio, ES y FR)" && node tests/e2e-calendario.js || rc=1
echo "== Ventanas a la vez: 20.000 partidas al azar" && node tests/ventanas-azar.js && node tests/ventanas-azar.js 5000 12 || rc=1
echo "== Idiomas (cobertura del francés)" && node tests/i18n-coverage.js || rc=1
echo '== Conflictos y puentes del calendario laboral' && node tests/e2e-conflictos-calendario.js || rc=1
echo '== Cierre forzado durante el guardado: dos ventanas, sin conexión, cambio de cuenta y recuperación (ficticio)' && node tests/e2e-cierre-forzado.js || rc=1
echo '== Dos y tres ventanas: deshacer, misma jornada, ajustes, sin turnos y sin espacio (ficticio)' && node tests/e2e-ventanas.js || rc=1
echo '== Dos ventanas y otro móvil con la misma cuenta, sincronizando a la vez (ficticio)' && node tests/e2e-dos-ventanas-cuenta.js || rc=1
echo '== Reloj atrasado, almacenamiento lleno y cambio de cuenta interrumpido (ficticio)' && node tests/e2e-reloj-y-sitio.js || rc=1
echo '== Revisión independiente de ChatGPT de la 2027.3.23: reloj, espacio, compactación, importación y actualización' && bash tests/revision-2027.3.23/revisar.sh || rc=1
exit $rc
