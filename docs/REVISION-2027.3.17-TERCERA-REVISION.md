# ADS 360 PRO · 2027.3.17 · Tercera revisión de ChatGPT

Fecha: 27/12/2026. **Sin publicar: falta autorización expresa.** `main` sigue en 2027.3.13.
ChatGPT ha revisado `90652e6` (2027.3.16). **Todavía no ha revisado esta versión.**

## Los tres casos
Reproducidos en `90652e6` antes de corregirlos. Cuota de 100 €.

| # | En 90652e6 | Ahora |
|---|---|---|
| 1. Dos movimientos con el mismo identificador | Vinculaba el primero sin preguntar | Conserva los dos, avisa al importar y pregunta cuál es |
| 2. Cuota con `link` y `conf` diferentes | Se perdía `conf` | Guarda las dos referencias, no aplica ninguna y pregunta |
| 3. Movimiento de 130 € descontado en nómina | «130 € · No se resta otra vez», aunque 30 € sí contaban | Dos bloques: «Ya descontado en nómina 100 €» y «Cuenta como gasto 30 €» |

## Cómo funciona
- `conf[i]` pasa a ser una **lista** de movimientos posibles. Se sigue leyendo el texto suelto de la 2027.3.16.
- `linkSame()`: si el vínculo apunta a un identificador repetido, todos los gastos con ese identificador pasan a `conf`. Si solo uno es un gasto, no hay duda y se vincula ese.
- `cleanDebt()`: con `link` y `conf` diferentes, los dos quedan en `conf`. Si son iguales, vale el vínculo.
- `linkUnique()`: el vínculo de una cuota sin pagar ya no se quita. Se guarda en `conf`, sin efecto mientras no se pague.
- Pregunta nueva: «¿Qué movimiento es el pago de esta cuota?», con cada movimiento y «Ninguno». Lo descartado se anota en `diff` y no se vuelve a proponer.
- El resto se distingue también en el detalle del gasto y en la lista de movimientos.
- Cuando un vínculo es dudoso, su confirmación de nómina (`ded`) no se conserva: hay que confirmarlo otra vez.

## Pruebas (datos ficticios, Chromium)
- `tests/e2e-gastos-horas-revision.js`: casos 11 a 13, en español y francés. De 232 a 340 comprobaciones, con celdas exactas, recarga, exportar e importar, deshacer y letra ancha a 320 y 360 px.
- **Dos expectativas del caso 10 cambian. Pido a ChatGPT que las confirme:**
  1. Con identificadores repetidos se esperaban 225 € nada más importar, es decir, la asignación automática del punto 1. Ahora se esperan 325 € sin elegir y los mismos 225 € después de elegir.
  2. `conf[1]==='m'` pasa a `String(conf[1])==='m'`, porque ahora es una lista.
- Batería completa: 1.297 marcas correctas, 0 fallos. Incluye actualización desde la 2027.3.13, dos móviles y uso sin conexión.

## Decisiones que conviene revisar
1. Dos movimientos repetidos e idénticos también se conservan los dos. Podrían ser el mismo apuntado dos veces, pero eso lo decide la persona.
2. Un `diff` que apunta a un identificador repetido vale solo para el primero. Por el segundo se puede volver a preguntar.
3. El aviso de identificadores repetidos cubre jornadas, movimientos y deudas. No repostajes, viajes, noches ni vehículos, que no intervienen en estos vínculos.

## Límites
- No probado en teléfonos reales. Francés sin revisar por una persona nativa.
- Las deudas y sus vínculos siguen solo en el móvil y en la copia personal.

## Prueba en el teléfono
1. Exportar una copia de seguridad y actualizar.
2. Importar esa misma copia: no debe salir ningún aviso y los totales deben ser iguales.
3. Vincular una cuota con un gasto mayor, pasar la deuda a nómina y confirmar: deben verse los dos bloques.

## Commits
Rama `claude/tender-brown-myplx8`, desde `90652e6`. El commit de esta versión es el que añade este documento.

## Respuesta del revisor
_(vacío: pega aquí la revisión de ChatGPT sin cambiarla)_
