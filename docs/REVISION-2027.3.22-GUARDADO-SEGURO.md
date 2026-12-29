# ADS 360 PRO 2027.3.22 · Guardado seguro

Candidata, **sin publicar**. Parte de `93b4ff97b2c4265337914a968f1e7ef93bc28337` (2027.3.21, ChatGPT) y la sustituye. Autor: Claude. Pendiente de revisión por ChatGPT. Todos los datos de las pruebas son ficticios y el servidor es simulado (localhost).

## Causa del fallo

Un registro confirmado desaparecía si la aplicación moría durante el guardado. Hay dos causas distintas:

1. **2027.3.21:** el guardado esperaba un turno (Web Locks o IndexedDB) antes de escribir, pero el mensaje «Guardado» salía ya. Si se cerraba en ese hueco, no había nada escrito.
2. **También 2027.3.20 (la publicada):** la escritura en `localStorage` era inmediata para la página, pero Chromium la lleva al disco más tarde, de forma agrupada. Al matar el navegador con `kill -9` se perdía lo guardado 1,5 s antes. Quitar la espera no bastaba.

## Solución

Bloque `<almacen>` de `index.html`:

1. Cada cambio se anota al instante en una clave propia (`…-v1~hora~ventana`), con el valor anterior y el nuevo de cada registro. Es síncrono.
2. La misma anotación va a IndexedDB (`ads360-respaldo`, `durability: 'strict'`) sin esperar a otras ventanas. **El mensaje de guardado aparece cuando IndexedDB confirma la escritura.** Hasta entonces dice «Guardando…». Si no hay confirmación, dice «Guardado sin confirmar en el disco».
3. Después, por turnos, las anotaciones pasan al historial y a una copia completa. Cada anotación se aplica una sola vez.
4. Al abrir, si `localStorage` va por detrás de la copia, se recupera. Una copia de otra cuenta no se recupera nunca. Al vaciar el móvil se borra también la copia.
5. Dos ventanas que cambian el mismo registro se unen campo a campo.

## Defectos corregidos

| Defecto | 2027.3.20 | 2027.3.21 | 2027.3.22 |
|---|---|---|---|
| Matar el navegador al leer «Guardado», dos ventanas | pierde, 3 de 3 | pierde, 3 de 3 | 0 de 3 |
| Salir de la página en la misma tarea que guarda | 0 de 15 | pierde 2 de 15 | 0 de 15 |
| Otra ventana retiene el turno | no aplica | no se guarda | se guarda y se confirma |
| 4 ventanas × 25 altas simultáneas | quedan 28 de 100 | 100 | 100 |
| Lo borrado reaparece tras matar el navegador | sí | sí | no |

Además (localizados al leer el código; los marcados con * no se reprodujeron por separado en las versiones anteriores):

- Misma jornada cambiada en dos ventanas: se conservan el tramo de una y los kilómetros de la otra. La misma actividad cerrada en las dos no se duplica.*
- «Deshacer» de cualquier acción retira solo esa acción. En 2027.3.21 solo lo hacían las marcas de días y las vacaciones; el resto se rechazaba.
- Con un formulario abierto, los cambios de otra ventana esperan a que se guarde o se cierre. Antes podían sustituir el registro que se editaba y perder la edición.*
- Cerrar sesión en una ventana ya no bloquea la otra: esta adopta la sesión y sigue guardando.
- Varias ventanas de la misma cuenta sincronizan de una en una y comparten el punto de sincronización y la renovación de la sesión.*
- Sin espacio: se avisa y se reintenta con el siguiente guardado. Antes la aplicación dejaba de guardar.*
- Desaparece el aviso del navegador al recargar justo después de guardar.
- Calendario: en francés, el miércoles salía como «X» en Semana. En modo oscuro no se veía «Trabajado» en la leyenda ni en las etiquetas.

## Verificado (Chromium de escritorio con pantallas de móvil emuladas)

| Petición | Prueba | Resultado |
|---|---|---|
| Batería sobre `93b4ff9` | `bash tests/run-all.sh`, sin cambios | código 0 |
| Cierre forzado, sin conexión, cambio de cuenta, recuperación | `tests/e2e-cierre-forzado.js` | correcto; confirmación en 8 a 13 ms en este equipo |
| Pérdidas, duplicados, reaparición | `tests/ventanas-azar.js`: 20.000 partidas con cierres, muertes del navegador e importaciones | 0, 0 y 0. Seis averías introducidas a propósito fueron detectadas |
| Dos y tres ventanas, deshacer, ajustes, sin espacio, sin Web Locks ni IndexedDB | `tests/e2e-ventanas.js` | correcto |
| Dos ventanas y otro móvil con la misma cuenta | `tests/e2e-dos-ventanas-cuenta.js` | mismos registros en los tres |
| Puentes: 127 horarios, noches, fin a medianoche exacta, turno de dos días | cálculo aparte | 952 propuestas válidas |
| Conflictos de ChatGPT | `tests/e2e-conflictos-calendario.js` | correcto, con comprobaciones añadidas |
| Migración desde 2027.3.20 | `tests/e2e-migracion.js` y lectura comparada de 300 jornadas | mismos datos |
| Pestaña 2027.3.20 abierta junto a la nueva | 12 guardados alternos | 12 de 12 |
| Rendimiento | 772 jornadas, procesador ×4 | 44 a 64 ms por guardado (antes 62 a 87) |
| Diseño | 360 y 412 px (Android), 390 y 430 px (iPhone), claro y oscuro, ES y FR | sin desbordes ni botones de menos de 40 px |

Dos pruebas existentes cambiaron: `ventanas-azar.js` se reescribió para el nuevo mecanismo y `e2e-calendario.js` espera a que la anotación pase al historial y comprueba la incorporación al cerrar el formulario, no con él abierto.

## Pendiente o sin garantía

- **`ADS360_cierre.cjs` de ChatGPT no llegó con el mensaje y no se ha ejecutado.** `e2e-cierre-forzado.js` reproduce el caso descrito, pero no es esa prueba.
- No se ha probado en un Android ni en un iPhone reales, ni en Safari/WebKit. Las pantallas de iPhone son emulación con Chromium.
- Si la aplicación muere mientras dice «Guardando…», ese registro puede perderse.
- `kill -9` equivale a que el sistema mate la aplicación, no a un corte de corriente.
- Los ajustes siguen la misma confirmación, pero solo se recuperan si pertenecen al mismo historial y cuenta.
- Dos pestañas de 2027.3.20 entre sí conservan sus defectos hasta que se actualicen.
- Si el sistema mata la aplicación en los segundos siguientes a cambiar de cuenta, puede volver la cuenta anterior con sus registros. No se mezclan.

## Preguntas para ChatGPT

1. Ejecuta `ADS360_cierre.cjs` sobre esta rama. Si lee `localStorage['ads360-tacografo-v1']` justo después de guardar, ten en cuenta las claves `ads360-tacografo-v1~…`.
2. Intenta romper `consolida()` y `suma()`: orden de anotaciones, reloj del móvil atrasado, copia de otra cuenta.
3. ¿Ves algún mensaje de éxito que no pase por `toast()`?
