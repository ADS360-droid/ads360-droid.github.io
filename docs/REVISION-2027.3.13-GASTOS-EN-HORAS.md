# ADS 360 PRO · 2027.3.13 · Gastos en horas

Fecha: 27/12/2026. **No publicada**: `main` sigue en 2027.3.11.

## Estado antes de tocar nada

La función ya existía: la hizo ChatGPT en la rama `ads360/tiempo-de-trabajo-gastos` (commit `e552eea`, PR #2, abierto). No se ha reconstruido. Esta versión une ese trabajo con la 2027.3.12 de rendimiento (`9827bb7`), que usaba el mismo número de versión.

Ya hacía bien: gastos en euros y horas, tabla por categoría, vistas de año, mes, semana y día, presupuesto o gastos registrados, horas reales de Jornada y referencia editable. Su prueba se conserva sin cambios y sigue pasando.

## Error corregido

En el mes en curso se dividía el salario del mes completo entre las horas registradas hasta hoy. Ejemplo ficticio: el día 5, con 40 h y 2.000 €, la hora salía a 50 € y una vivienda de 699 € parecía costar 13 h 59 min en lugar de unas 70 h.

- Los meses terminados usan las horas reales registradas.
- El mes en curso usa la referencia guardada, si existe.
- Si no existe, se avisa de que el cálculo es provisional.

## Mejoras

- **Referencia salarial guardada** (neto y horas). Empieza vacía, se cambia o se quita cuando se quiera, y viaja a los otros móviles. Actualizar la aplicación no pisa la referencia de otro móvil.
- **Horas para pagar deudas**: cuotas del periodo, pagadas y pendientes. Las que ya se descuentan en nómina aparecen aparte para no contarlas dos veces.
- **Horas equivalentes al ahorro**: el posible, según el presupuesto, y el registrado (ingresos − gastos − cuotas pagadas), en mes y año.
- Francés corregido de «tu» a «vous», como en el resto de la aplicación.

## Pruebas (datos ficticios, navegador Chromium)

- Batería completa: 884 comprobaciones, todas superadas, en español y francés. Incluye migración desde la versión anterior y funcionamiento sin conexión.
- `tests/e2e-gastos-horas.js`: la prueba de ChatGPT, sin cambios.
- `tests/e2e-gastos-horas-referencia.js`: nueva. Incluye dos móviles con un servidor simulado: guardar en uno, recibir en el otro, quitar y que se quite en ambos.
- Ejemplo comprobado: 2.000 € y 200 h → 10 €/h; 699 € → 69 h 54 min; 1.129 € → 112 h 54 min.

En las primeras pasadas fallaron comprobaciones de la prueba nueva, no de la aplicación: dos afirmaciones estaban mal escritas y usaba una cuenta ficticia que otra prueba borra. Ahora tiene cuenta propia.

## Incidencias pendientes

- Las deudas no se sincronizan entre móviles, por decisión anterior de privacidad. Sus horas solo salen en el teléfono donde están apuntadas.
- Si la nómina de un mes se cobra al siguiente, el mes en que se registra es el que se usa.
- El ahorro es una diferencia calculada, no el saldo del banco. Los meses sin ingresos registrados no se cuentan, y se indica cuántos son.
- Contraste bajo en algunos textos de Infracciones y Cuenta: ya existía.
- No probado en teléfonos reales.

## Pruebas necesarias en Android y iPhone

1. Exportar una copia de seguridad antes de actualizar.
2. Actualizar y comprobar que jornadas, gastos y deudas siguen ahí.
3. Finanzas → Gastos en horas: guardar una referencia, cerrar la aplicación y volver a abrirla.
4. Repetir en modo avión y recuperar la conexión: ningún gasto debe salir dos veces.
5. Con dos móviles y la misma cuenta: la referencia llega al segundo.
6. Cambiar entre año, mes, semana y día, y de español a francés.
7. iPhone: abrir desde la pantalla de inicio y comprobar que el teclado no tapa los campos.

## Versión, rama, PR y commits

- Versión 2027.3.13, rama `claude/tender-brown-myplx8`.
- Contiene `9827bb7` (2027.3.12, rendimiento) y `e552eea` (ChatGPT, PR #2).
- Si se aprueba esta rama, el PR #2 queda incluido y no hay que fusionarlo aparte.
- ChatGPT todavía no ha revisado esta versión.
