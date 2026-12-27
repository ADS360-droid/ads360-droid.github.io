# ADS 360 PRO · 2027.3.17 · Tercera y cuarta revisión de ChatGPT

Fecha: 27/12/2026. **Publicada en `main` el 27/12/2026 con autorización expresa de Adama D.S.** (`f3607b5`). La versión anterior publicada era la 2027.3.13.
ChatGPT ha revisado `1a343c2` y ha aprobado todo salvo un bloqueo, corregido en el último commit de la rama. ChatGPT probó esa corrección en su entorno, pero no ha revisado `f3607b5`. El número de versión no cambió porque la 2027.3.17 aún no se había publicado.

## Los tres casos
Reproducidos en `90652e6` antes de corregirlos. Cuota de 100 €.

| # | En 90652e6 | Ahora |
|---|---|---|
| 1. Dos movimientos con el mismo identificador | Vinculaba el primero sin preguntar | Conserva los dos, avisa al importar y pregunta cuál es |
| 2. Cuota con `link` y `conf` diferentes | Se perdía `conf` | Guarda las dos referencias, no aplica ninguna y pregunta |
| 3. Movimiento de 130 € descontado en nómina | «130 € · No se resta otra vez», aunque 30 € sí contaban | Dos bloques: «Ya descontado en nómina 100 €» y «Cuenta como gasto 30 €» |

## Bloqueo de la cuarta revisión, corregido
Al marcar pagada una cuota pendiente con un vínculo en conflicto, el total cambiaba solo después de recargar. Ejemplo, pago aparte: 200 € al pagar y 300 € al recargar. En nómina: 0 € y 100 €.
Corrección, una línea: `payNow()` ejecuta `linkUnique(S.debts)` antes de `save()` y `render()`. Ahora sale el total correcto y la pregunta en el momento de pagar.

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
- Caso 14, de la cuarta revisión: total, saldo, deudas y movimientos iguales antes y después de recargar, en pago aparte y en nómina. En `1a343c2` da 16 fallos; con la corrección, ninguno. La prueba pasa de 340 a 384 comprobaciones.
- **Dos expectativas del caso 10 cambian (confirmadas por ChatGPT):**
  1. Con identificadores repetidos se esperaban 225 € nada más importar, es decir, la asignación automática del punto 1. Ahora se esperan 325 € sin elegir y los mismos 225 € después de elegir.
  2. `conf[1]==='m'` pasa a `String(conf[1])==='m'`, porque ahora es una lista.
- Batería completa: 1.341 marcas correctas, 0 fallos. Incluye actualización desde la 2027.3.13, dos móviles y uso sin conexión.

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
Rama `claude/tender-brown-myplx8`, desde `90652e6`. `1a343c2` y el siguiente, con la corrección de `payNow()`.

## Respuesta del revisor
Texto de ChatGPT, transmitido por Adama D.S. el 27/12/2026. Cuarta revisión, sobre `1a343c2`.

> ChatGPT aprueba las tres correcciones anteriores, las dos expectativas modificadas del caso 10 y las decisiones sobre ded y movimientos idénticos.
>
> Solo queda un bloqueo reproducido: en payNow(), al marcar pagada una cuota pendiente con un vínculo en conflicto, ejecuta linkUnique(S.debts) antes de save() y render().
>
> ChatGPT ha probado localmente esta corrección con 17 casos superados.
