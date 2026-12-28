# ADS 360 PRO 2027.3.19 · Tarjetas bancarias

Candidata basada en `d69b8819298e9d17403080990bea4a3523c8547b` (2027.3.18). No se ha fusionado ni desplegado.

## Uso

1. Finanzas → Tarjetas bancarias → Añadir tarjeta. Introducir alias y tipo (débito, crédito o prepago). Nunca introducir números completos ni credenciales bancarias.
2. En Movimientos, abrir un movimiento que ya existe, elegir la tarjeta y guardar. No hay un segundo pago. También se puede elegir una tarjeta al crear un gasto desde el formulario habitual.
3. «Ver movimientos» filtra la lista existente por tarjeta. Elegir «Todas las tarjetas» para volver a verlos todos. Año, Mes, Semana y Día cambian tanto el periodo de los movimientos como el total de gastos registrados de cada tarjeta.
4. Archivar una tarjeta la quita de las opciones para nuevos gastos pero conserva sus asociaciones anteriores. Se puede reactivar.

El total de cada tarjeta es informativo: suma los movimientos de gasto del periodo, nunca se vuelve a restar del presupuesto. No es el saldo real de una cuenta ni una liquidación de crédito. Si la compra a crédito ya está registrada, no registrarla de nuevo al liquidar la tarjeta.

## Datos

`cards` y `cardLinks` son metadatos locales en el cuaderno. No se altera el formato de `fin` ni sus cálculos. Los movimientos se sincronizan exactamente como antes; las tarjetas y sus asociaciones no se envían a Supabase. Se conservan en la copia JSON personal y al cambiar de cuenta se hace una copia previa, como con las deudas. No se incluyen en los partes de empresa. No se almacenan campos de número completo, CVV, PIN o contraseña. Si se importa una copia con identificadores de movimiento repetidos, no se asigna automáticamente una tarjeta al movimiento ambiguo.

La versión 2027.3.18 no conoce las tarjetas; volver a una versión anterior podría eliminar esos nuevos metadatos de una copia local. Exportar una copia personal antes de actualizar o restaurar.

## Pruebas independientes

Ejecutadas en Chromium con servidor Supabase simulado en localhost, sin datos reales ni conexión a la cuenta del usuario.

- `node tests/e2e-tarjetas.js`: 33 comprobaciones correctas, incluidas asignación y reasignación sin alterar saldo, archivo, periodos, copia y restauración, privacidad, sincronización y 320/360 px.
- `node tests/e2e-deudas.js`: 31 correctas.
- `node tests/e2e-finanzas-premium.js`: 37 correctas.
- `node tests/e2e-valor-tiempo.js`: 78 correctas.
- `node tests/i18n-coverage.js`: pasa, cobertura general 97% sin datos / 95% con datos.
- `node scripts/check.js`: correcto.

La nueva prueba queda incorporada a `tests/run-all.sh`. Pendiente del circuito completo de GitHub y prueba en el teléfono del usuario; sin publicación.

La política de privacidad existente no se modifica en esta rama. El propio panel informa expresamente de que los alias y vínculos son locales, que no hay conexión bancaria ni pagos reales y de que los datos bancarios sensibles no deben introducirse.

Primera ejecución de GitHub: seguridad, base de datos y 30 primeras comprobaciones de tarjetas correctas. La última prueba reutilizaba la cuenta ficticia C, que e2e-sync elimina antes; por eso agotó el tiempo de inicio de sesión. Se aísla la cuenta de prueba de tarjetas. No se modifica la aplicación ni se desactiva ninguna prueba.
