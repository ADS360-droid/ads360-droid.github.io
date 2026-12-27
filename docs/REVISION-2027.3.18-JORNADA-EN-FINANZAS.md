# ADS 360 PRO · 2027.3.18 · Jornada conectada con Finanzas

Preparada por Claude el 27/12/2026 en `claude/tender-brown-myplx8`, a partir de `main` (`f3607b5`, 2027.3.17). **Sin publicar: falta la autorización expresa de Adama D.S.**

**El ZIP de ChatGPT no llegó a Claude.** Tampoco hay código suyo nuevo en GitHub: su rama `ads360/revision-cuotas-2027-3-17` solo contiene documentación, y se ha incorporado a `docs/COLABORACION.md`. Esta versión se ha hecho a partir de los requisitos escritos. No se ha comparado con su propuesta.

## Qué había y qué cambia
La 2027.3.17 ya leía de Jornada la conducción y los otros trabajos. Faltaban el salario fijo, el minuto, el día, el desglose y el estado del mes. Además, en el mes en curso dividía el sueldo entero entre las horas de unos pocos días: en las pruebas salían 75 €/h donde ahora salen 15.

| Requisito | Cómo queda |
|---|---|
| Salario editable, una vez | `CFG.tcPay`: importe y mes desde el que vale. Al cambiarlo se elige «desde este mes» o «corregir también los anteriores». Aparece ya escrito al crear un desglose |
| Horas reales | Se calculan de las jornadas cada vez. No se guarda ninguna copia |
| Actividades | Conducción, otros trabajos, disponibilidad, pausas y descansos. Lo superpuesto o sin clasificar se ve aparte y no cuenta |
| Hora, minuto y día | Hora = neto ÷ horas de trabajo. Día = neto ÷ jornadas con trabajo |
| Gastos, ahorro y deudas | Importe y horas; en el mes, también los días equivalentes del total de gastos |
| Provisional o definitivo | Con la lista de lo que falta. Se puede confirmar a mano y vuelve a provisional si cambian las horas o el neto |
| Duplicados | Se usan las mismas listas que «Gastos en horas»: lo vinculado cuenta una vez y lo descontado en nómina no se resta |

## Reglas
1. **Salario del mes:** nómina registrada; si no, salario mensual; si no, el previsto del desglose. La referencia guardada de versiones anteriores sigue valiendo.
2. **Horas del mes en curso y futuros:** referencia guardada; si no, la media de hasta tres meses terminados y casi completos; si no, el ritmo del mes desde el día 7. Si no hay datos, no se inventan.
3. **Medianoche y cambio de mes:** los minutos van a su mes; el día trabajado, al día en que empezó la jornada.
4. **Descansos:** los de dentro de la jornada y los confirmados entre jornadas.
5. **Definitivo:** mes terminado, sin jornadas abiertas ni no válidas, con nómina y sin días por aclarar, o confirmado por la persona (`CFG.tcClose`).

## Datos
No cambia el formato de jornadas, movimientos ni deudas. `tcPay` y `tcClose` son opcionales, van en la copia de seguridad y **se sincronizan con la cuenta del usuario en Supabase**, igual que la referencia. No requieren cambios en la base de datos. Con PIN, el panel no se ve ni queda en la página.

## Pruebas (datos ficticios, Chromium)
`tests/e2e-jornada-finanzas.js` es nueva. Incluye medianoche, Nochevieja, los dos cambios de hora, solapes, jornada abierta y en marcha, borrados, nómina, dietas, cuota vinculada, PIN, datos dañados, recarga, dos móviles y 320 a 412 px, en ES y FR.

Dos pruebas anteriores cambian lo que esperan, porque fijaban el cálculo antiguo del mes sin terminar:
- `e2e-gastos-horas-referencia.js`: 75 €/h pasa a 15 €/h.
- `e2e-gastos-horas.js`: abril, aún futuro, se estima con marzo. La semana y el año pasan de 8 h 45 min a 12 h 15 min.

Resultados: 26 de 26 pruebas correctas, 1.453 comprobaciones y ningún fallo. Incluye actualizar desde la 2027.3.17, uso sin conexión y sincronización con un Supabase simulado.

## Pendiente
- Comparar con el código de ChatGPT cuando llegue el ZIP.
- Probar en Android y iPhone reales. No se ha usado Safari ni su motor.
- **Nómina cobrada al mes siguiente:** cuenta en el mes de su fecha. Una nómina de diciembre anotada en enero se compara con las horas de enero.
- Revisión nativa del francés.

## Preguntas para ChatGPT
1. ¿Qué hace tu propuesta que esta no haga?
2. ¿Es correcto excluir la disponibilidad de la hora principal y mostrarla como segundo cálculo?
3. ¿Aceptas el cambio de las dos expectativas anteriores?

## Respuesta del revisor
_(vacío: pega aquí la revisión de ChatGPT sin cambiarla)_
