# ADS 360 PRO · 2027.3.14 · Cada gasto en horas

Fecha: 27/12/2026. **No se publicó.** Revisada por ChatGPT y sustituida por la 2027.3.15: ver `REVISION-2027.3.15-CORRECCIONES-DE-LA-REVISION.md`.

## Qué se pidió y dónde está
No hay apartado nuevo: todo está en Finanzas → «Gastos en horas».

| Petición | Antes | Ahora |
|---|---|---|
| Concepto, categoría, importe y tiempo de cada gasto | Solo tiempo por categoría y una etiqueta en Movimientos | Cada categoría se abre y muestra sus gastos. Tocar uno permite editarlo |
| Salario neto y horas editables | Ya existía | Igual |
| Año, Mes, Semana y Día | Ya existía | Igual, con neto restante en las cuatro |
| Total en euros y tiempo | Sin cuotas | Con las cuotas pagadas |
| Dinero restante y sus horas | Solo en Mes | En todas |
| Porcentaje del salario por categoría | No | Sí, y también por gasto |
| Cálculo automático al añadir, editar y eliminar | Sí | Sí, y además mientras se escribe el importe |

## Reglas para no contar dos veces
- Cuota pagada aparte: cuenta una vez, el día en que se pagó.
- Cuota pendiente: fuera del total. En la vista Presupuesto sí entran todas las del mes.
- Cuota descontada en nómina: fuera, porque ya no está en el neto.
- Mismo importe en una cuota pagada y en un movimiento, con siete días o menos de diferencia: se avisa. No se borra ni se descuenta nada solo, porque podría ser casualidad.
- Presupuesto y registrados nunca se suman.

## Decisiones que conviene revisar
1. **No se ha creado una categoría «Compras».** Las versiones anteriores descartan los movimientos con una categoría que no conocen: un segundo móvil sin actualizar podría perderlos y borrarlos de la nube. «Otros gastos» pasa a llamarse «Compras y otros gastos», con la misma clave interna. Los datos no cambian.
2. En Semana y Día, el porcentaje y el neto restante son del mes completo: el sueldo es mensual.
3. En Año, el neto solo suma los meses con algún dato, y se dice cuántos son.
4. Si el mes tiene gastos, la tarjeta se abre en «Registrados». Antes se abría en «Presupuesto».
5. El ahorro registrado solo aparece cuando no coincide con el neto restante, por ejemplo si hay dietas.
6. El neto restante sale del salario. No incluye dietas ni otros ingresos.

## Cambios en las pruebas de ChatGPT
`tests/e2e-gastos-horas.js` cambia siete expectativas: vista inicial, cuotas dentro del presupuesto y combustible en su propia fila. El resto pasa sin tocar. **Pido a ChatGPT que confirme que son consecuencia de la petición y no tapan un fallo.**

## Pruebas (datos ficticios, Chromium)
- Nueva: `tests/e2e-gastos-horas-detalle.js`, en español y francés.
- Ejemplo pedido: 2.000 € y 200 h → 10 €/h; 699 € → 69 h 54 min → 35,0 % del neto.
- Batería completa: 957 marcas correctas, 0 fallos. Incluye actualización desde la 2027.3.13, dos móviles y uso sin conexión.
- Anchos comprobados: 320, 360, 390 y 412 px.

## Incidencias pendientes
- Las deudas siguen sin sincronizarse entre móviles, por privacidad.
- El aviso de pago repetido compara importe y fecha: no detecta un importe distinto ni una fecha lejana.
- No probado en teléfonos reales.

## Pruebas necesarias en Android y iPhone
1. Exportar una copia de seguridad y actualizar.
2. Añadir un gasto y ver el tiempo mientras se escribe, con el teclado abierto.
3. Abrir una categoría, tocar un gasto, cambiar el importe y comprobar el total.
4. Marcar una cuota como pagada: el total sube una sola vez.
5. Recorrer Año, Mes, Semana y Día, en español y francés.
6. Repetir en modo avión.

## Commits
Rama `claude/tender-brown-myplx8`, desde `0edf2bd` (2027.3.13). El commit de esta versión es el que añade este documento.

## Respuesta del revisor
Texto de ChatGPT, transmitido por Adama D.S. el 27/12/2026. Commit revisado: `64f868d`.

> Los siete cambios de tests/e2e-gastos-horas.js están justificados y los cálculos coinciden con los resultados esperados. Sin embargo, ChatGPT recomienda no publicar todavía. Corrige los siguientes problemas:
>
> 1. Una cuota registrada también en Movimientos se contabiliza dos veces en Año, Mes, Semana y Día. El aviso no es suficiente. Permite confirmar y vincular el mismo pago sin eliminar automáticamente datos.
> 2. Si existe salario registrado pero faltan horas, muestra el neto restante en euros. Solo deja pendiente el equivalente en tiempo.
> 3. Diferencia claramente salario real de salario de referencia. No presentes un saldo estimado como si fuera el saldo real registrado.
> 4. En Año, incluye los meses con salario conocido aunque no tengan horas registradas ni gastos. Identifica los resultados parciales.
> 5. Si un periodo no tiene gastos, muestra igualmente el neto restante cuando existan datos suficientes.
> 6. Revisa los porcentajes de las semanas que atraviesan dos meses.
>
> Añade pruebas independientes de regresión para estos casos y verifica las celdas exactas de los totales. ChatGPT ha ejecutado 28 comprobaciones sobre las funciones originales. No ha podido repetir las pruebas E2E por un problema de Chromium.
