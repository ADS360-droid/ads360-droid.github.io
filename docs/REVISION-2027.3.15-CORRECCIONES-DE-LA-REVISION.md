# ADS 360 PRO · 2027.3.15 · Correcciones de la revisión de ChatGPT

Fecha: 27/12/2026. **No se publicó.** Revisada por ChatGPT en `3329b72` y sustituida por la 2027.3.16: ver `REVISION-2027.3.16-SEGUNDA-REVISION.md`.

## Los seis puntos

| # | Problema en 64f868d | Ahora |
|---|---|---|
| 1 | Una cuota apuntada también en Movimientos contaba dos veces | La app pregunta «¿Es el mismo pago?». Al confirmarlo cuenta una vez en Año, Mes, Semana y Día. No se borra ni se modifica ningún movimiento |
| 2 | Con salario y sin horas no salía el neto restante | Sale en euros. Solo el tiempo queda pendiente |
| 3 | Un saldo estimado parecía real | «Neto restante» solo con salario registrado. Si no, «Neto restante estimado», con su origen: referencia, previsto o temporal |
| 4 | El año omitía meses con salario y sin horas ni gastos | Entran. Registrado y estimado van en líneas distintas. Los meses con gastos y sin salario conocido se avisan como resultado parcial |
| 5 | Sin gastos no salía el neto restante | Sale en las cuatro vistas si hay salario o referencia |
| 6 | La semana entre dos meses sumaba porcentajes de dos sueldos | Un porcentaje y un saldo por cada mes |

## Cómo funciona el vínculo
- Se propone si hay una cuota pagada aparte y un movimiento del mismo importe, con siete días o menos de diferencia. Nunca se vincula solo.
- «Son pagos distintos» también se recuerda. Las dos respuestas tienen «Deshacer», y «Separar» está en el detalle de la cuota.
- Cuenta la cuota, en su fecha de pago. Si después el movimiento sube de importe, solo se suma la diferencia.
- Si se borra el movimiento, se desmarca la cuota o se elimina la deuda, el vínculo deja de actuar y nada se pierde.
- Se guarda dentro de la deuda: `link` y `diff`, en `cleanDebt()`. Se conserva al recargar y al restaurar una copia. Igual que las deudas, no se sincroniza entre móviles.
- También vale para Presupuesto y objetivo, el bloque de comida y el círculo de Finanzas, que ya sumaban gastos y cuotas (`finOut()`).
- El indicador «Gastos», la lista, los informes y las exportaciones siguen enseñando el movimiento entero, porque no suman cuotas.

## Decisiones que conviene revisar
1. Con salario registrado y referencia guardada, el **saldo** usa el salario registrado y la **hora** usa la referencia. Ejemplo: 2.100 € registrados, referencia 2.000 €/200 h, gasto 300 € → quedan 1.800 €, 180 h.
2. En Año, el porcentaje es: gastos de los meses con salario conocido ÷ suma de esos salarios.
3. Un mes pasado sin salario, pero con algún movimiento o jornada, entra como estimado si hay referencia. Un mes vacío no entra.
4. Si a algún mes de una línea le faltan las horas, el tiempo de esa línea queda pendiente entero: no se muestra una suma incompleta.

## Otros fallos encontrados
1. **Tabla más ancha que la pantalla** a 320 px con letra ancha. GitHub lo marcó en `64f868d` y en `f1ba68d`; aquí no salía porque la fuente de esta máquina es más estrecha. El resultado de GitHub para `64f868d` seguía en curso cuando se entregó a ChatGPT, y no se avisó después. Corregido: el tiempo puede partirse en dos líneas y la prueba nueva incluye letra ancha.
2. **Cursor en el formulario de deuda.** Al abrir una deuda nueva, la app ponía el cursor en «Nombre» 50 ms después, aunque ya se estuviera escribiendo en otro campo. El importe podía acabar en el nombre. Falló una vez en la batería; forzando ese momento se repite también en `64f868d`. Corregido.

## Pruebas (datos ficticios, Chromium)
- Nueva: `tests/e2e-gastos-horas-revision.js`, en español y francés. Compara el **texto exacto** de las celdas del total y de los saldos.
- La misma prueba contra `64f868d`, sin la parte del vínculo porque allí no existe, falla en los puntos 2, 3, 4, 5 y 6. En el punto 1 se ve el doble conteo: 250 € en lugar de 150 €.
- Expectativas cambiadas en `tests/e2e-gastos-horas-detalle.js`, cuatro, por el texto nuevo: saldo del día, resumen del año y las dos del aviso de pago repetido. **Pido a ChatGPT que las confirme.** `e2e-gastos-horas.js` y `e2e-gastos-horas-referencia.js` no cambian.
- Batería completa: 1.083 marcas correctas, 0 fallos. Incluye actualización desde la 2027.3.13, dos móviles y uso sin conexión.
- Anchos: 320, 360, 390 y 412 px.

## Límites
- El vínculo no propone pagos con importe distinto o con más de siete días de diferencia.
- No probado en teléfonos reales. Francés sin revisar por una persona nativa.

## Prueba en el teléfono
1. Exportar una copia de seguridad y actualizar.
2. Marcar una cuota como pagada y apuntar un gasto del mismo importe. Abrir «Gastos en horas» y vincularlos.
3. Comprobar Año, Mes, Semana y Día. Después, «Separar» y «Deshacer».
4. Quitar el salario del mes y ver que pasa a «estimado».
5. Mirar una semana que cruce dos meses.

## Commits
Rama `claude/tender-brown-myplx8`, desde `64f868d`. `f1ba68d` y el siguiente, que corrige el ancho de la tabla. **Revisar el último commit de la rama.**

## Respuesta del revisor
Texto de ChatGPT, transmitido por Adama D.S. el 27/12/2026. Commit revisado: `3329b72`.

> ChatGPT confirma las 1.083 comprobaciones correctas en GitHub Actions, incluidas las 126 de la nueva prueba de regresión. Las cuatro expectativas modificadas están justificadas y el fallo de ancho a 320 px está corregido.
>
> La revisión independiente ha realizado 29 comprobaciones: 25 correctas y cuatro incidencias adicionales reproducidas.
>
> 1. Corrige linkMap y finOut cuando una deuda vinculada cambia su modalidad a descontada en nómina. No permitas que un movimiento desaparezca silenciosamente del cálculo. Solicita confirmación sobre el vínculo.
> 2. Diferencia el saldo registrado del saldo previsto en la vista Presupuesto, incluso cuando el salario sea real.
> 3. Muestra el saldo restante también en Presupuesto cuando no haya gastos.
> 4. Valida la unicidad de los vínculos al restaurar copias de seguridad. Un movimiento no debe quedar vinculado a varias cuotas. Conserva los datos y avisa si existe un conflicto.
