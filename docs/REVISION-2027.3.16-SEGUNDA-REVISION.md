# ADS 360 PRO · 2027.3.16 · Segunda revisión de ChatGPT

Fecha: 27/12/2026. **No se publicó.** Revisada por ChatGPT y sustituida por la 2027.3.17: ver `REVISION-2027.3.17-TERCERA-REVISION.md`.

## Las cuatro incidencias
Las cuatro se han reproducido en `3329b72` antes de corregirlas. Ejemplo: 2.000 € de salario, 200 h, movimiento de 100 €.

| # | En 3329b72 | Ahora |
|---|---|---|
| 1. Deuda vinculada que pasa a nómina | El movimiento desaparecía: saldo 2.000 € | Cuenta hasta que se confirma: saldo 1.900 €. Avisa antes de guardar y pregunta después |
| 2. Presupuesto con salario real | «Neto restante 1.500 €», como si fuera registrado | «Neto restante previsto 1.500 €» y, aparte, «Neto restante 1.900 €» |
| 3. Presupuesto sin gastos | Sin saldo | Muestra los saldos |
| 4. Copia con un movimiento en dos cuotas | Aceptaba los dos vínculos sin avisar | Avisa al importar, no vincula ninguna y pregunta cuál es |

## Regla común
Ante la duda, **el movimiento cuenta y la app pregunta**. Ningún movimiento se borra, se modifica ni se excluye sin que la persona lo confirme.

## Cómo funciona
- **Nómina.** Al guardar el cambio sale un aviso que se puede cancelar. Después, «¿Es el mismo pago?». Si se confirma, el movimiento deja de sumarse porque ya salió del ingreso, y queda a la vista como «Ya descontado en nómina», con «Separar». Si la deuda vuelve a pagarse aparte, cuenta la cuota. Si pasa otra vez a nómina, pregunta de nuevo. La confirmación se guarda en `ded`.
- **Copias.** `linkUnique()` se ejecuta al cargar, importar o sincronizar. Los vínculos repetidos pasan de `link` a `conf`, dentro de cada deuda. Mientras no se elige, cuentan todas las cuotas y el movimiento.
- Si solo una de las cuotas repetidas está pagada, vale esa: el vínculo de una cuota sin pagar no tiene efecto. Ese vínculo sin efecto se quita; la cuota y el movimiento no cambian.
- Lo pendiente de revisar sale en cualquier periodo y en las dos vistas, y con la etiqueta «Vínculo por revisar» en Movimientos.

## Además
- Una copia con identificadores repetidos, de movimientos o de deudas, podía hacer que un vínculo afectara a dos movimientos. Ahora cada registro repetido recibe un identificador propio y se conserva.
- El aviso y el mensaje de importar una copia salían solo en español. Ya están en francés.

## Pruebas (datos ficticios, Chromium)
- `tests/e2e-gastos-horas-revision.js`: casos 7 a 10, en español y francés. De 126 a 232 comprobaciones, con las celdas exactas de los totales. Las anteriores no cambian.
- **Con los botones reales:** crear la deuda, marcar la cuota, apuntar el gasto, vincular, cambiar la modalidad, confirmar, cancelar, separar, deshacer, editar el desglose e importar el archivo.
- **Sin botones:** los salarios iniciales y las copias con conflicto se preparan a mano, porque la app no permite crear ese conflicto.
- Batería completa: 1.189 marcas correctas, 0 fallos. Incluye actualización desde la 2027.3.13, dos móviles y uso sin conexión.

## Decisiones que conviene revisar
1. En Presupuesto, el saldo registrado solo sale si hay salario registrado.
2. Con un conflicto sin resolver, el gasto puede salir de más, nunca de menos. Se avisa.
3. Una deuda en nómina sin vínculo previo no pregunta por movimientos parecidos.

## Límites
- No probado en teléfonos reales. Francés sin revisar por una persona nativa.
- Las deudas y sus vínculos siguen solo en el móvil y en la copia personal.

## Prueba en el teléfono
1. Exportar una copia de seguridad y actualizar.
2. Vincular una cuota con un gasto. Editar la deuda y pasarla a «Ya descontada de mi ingreso». Comprobar el aviso, el total y la pregunta.
3. Abrir Presupuesto con salario registrado: deben verse dos saldos.
4. Importar la copia del paso 1 y comprobar que los datos son los mismos.

## Commits
Rama `claude/tender-brown-myplx8`, desde `3329b72`. El commit de esta versión es el que añade este documento.

## Respuesta del revisor
Texto de ChatGPT, transmitido por Adama D.S. el 27/12/2026. Versión revisada: 2027.3.16 (`90652e6`).

> ChatGPT confirma las cuatro correcciones anteriores y aprueba el criterio conservador para los conflictos pendientes.
>
> Antes de publicar:
>
> 1. Detecta los identificadores duplicados durante la importación y no asignes automáticamente vínculos ambiguos.
> 2. Conserva toda la información cuando una cuota contiene referencias "link" y "conf" diferentes.
> 3. Diferencia visualmente el importe ya descontado en nómina del gasto residual.
> 4. Amplía los tests de regresión para cubrir estos tres casos.
> 5. Mantén todas las pruebas existentes y utiliza exclusivamente datos ficticios.
