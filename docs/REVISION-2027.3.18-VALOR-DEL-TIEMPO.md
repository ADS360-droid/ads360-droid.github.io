# ADS 360 PRO · 2027.3.18 · Valor de mi tiempo

Preparada por Claude el 27/12/2026 en `claude/tender-brown-myplx8`, a partir de `main` (`f3607b5`, 2027.3.17). **Publicada el 27/12/2026 con la autorización expresa de Adama D.S.**

## Cambio de criterio
El primer borrador (`fdfdcc5`) calculaba la hora con las horas trabajadas de Jornada. Adama D.S. pidió simplificarlo y ese cálculo se ha retirado entero. **Finanzas ya no lee las jornadas.** El ZIP anterior de ChatGPT, basado en Jornada, no llegó a Claude y ya no corresponde a lo pedido.

## Reglas
- **Día** = salario mensual ÷ días naturales del mes (28, 29, 30 o 31).
- **Hora** = día ÷ 24.
- **Gasto** = importe ÷ salario del mes. Se muestra como «1 mes 3 días 5 h», redondeado a la hora. El total aparece además en cada unidad por separado: meses, días y horas.
- **Salario del mes:** nómina registrada en Movimientos; si no, salario mensual; si no, el previsto del desglose; si no, el neto guardado en versiones anteriores. Dietas y otros ingresos no suman.
- **Cambio de salario:** vale desde el mes que se está viendo, o corrige también los anteriores. Lo elige la persona.
- Sin minutos, conducción, otros trabajos ni disponibilidad. Se retiran los campos «Neto mensual» y «Horas del mes».

Ejemplo inventado, 1.680 €: febrero 60,00 €/día y 2,50 €/h; marzo 54,19 y 2,26; abril 56,00 y 2,33; febrero de 2028, 57,93 y 2,41.

## Datos
Jornadas, movimientos, deudas y presupuestos no cambian. El salario se guarda en `CFG.tcPay`, opcional, y **se sincroniza con la cuenta del usuario en Supabase**. La referencia anterior (`CFG.tcRef`) se conserva y su neto se aprovecha. No requiere cambios en la base de datos.

## Pruebas (datos ficticios, Chromium)
- Nueva `tests/e2e-valor-tiempo.js`: 28, 29, 30 y 31 días, cambio de salario, nómina, dietas, gastos mayores que el salario, cuota vinculada, datos dañados, PIN, sin conexión, recarga, dos móviles, 320 a 412 px, ES y FR.
- `e2e-gastos-horas`, `-detalle` y `-revision` conservan sus casos e importes. Solo cambia el tiempo esperado, calculado en las pruebas por separado de la aplicación.
- Se retira `e2e-gastos-horas-referencia.js`: probaba guardar una referencia de horas, que ya no existe. Sus casos de sincronización, uso sin conexión y conservación están en la nueva.

Resultados: 25 de 25 pruebas correctas, 1.362 comprobaciones y ningún fallo, con actualización desde la 2027.3.17 y Supabase simulado.

## Pendiente
- Probar en Android y iPhone reales. No se ha usado Safari ni su motor.
- Revisión nativa del francés.
- La nómina cuenta en el mes de su fecha: una de diciembre anotada en enero vale para enero.

## Respuesta del revisor
_(vacío: pega aquí la revisión de ChatGPT sin cambiarla)_
