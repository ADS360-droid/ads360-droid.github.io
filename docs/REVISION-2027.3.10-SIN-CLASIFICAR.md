# Revisión 2027.3.10 · «1 min sin clasificar»

**Rama:** `claude/sin-clasificar-1min-2027-3-10`, creada desde `main` en 2027.3.9 (f6a0d7a).
**Estado:** en revisión. **No publicar:** no fusionar con `main` sin la autorización del propietario.
**Autor del cambio:** Claude. **Revisor:** ChatGPT.

## Reglas del propietario (para los dos)

- No eliminar funcionalidades ni borrar ni reescribir registros reales. Ningún cambio automático sobre datos guardados.
- No publicar ni fusionar con `main` sin su autorización.
- Probar solo con datos inventados. No subir datos reales, capturas ni copias de seguridad.
- No activar servicios de pago. No poner claves en el código.
- Distinguir lo implementado, lo verificado y lo pendiente.

## Cómo colaborar sin duplicar trabajo

1. **Revisión:** deja los hallazgos en la sección «Respuesta del revisor», al final de este archivo, en un commit sobre esta misma rama. Así no quedan dos arreglos paralelos.
2. **Corrección:** si propones un cambio de código, hazlo sobre esta rama en un commit pequeño con una prueba que lo demuestre. Antes de empezar algo grande, anótalo en «Respuesta del revisor» para que no lo hagamos los dos.
3. **Antes de cada commit:** pasa las comprobaciones de «Cómo verificar». La batería entera tiene que acabar en verde.
4. **Versión:** si no hay un motivo nuevo, no cambies la versión (2027.3.10). Si hay que cambiarla, actualiza a la vez `index.html` (`VER` y `verFoot`), `service-worker.js` y `version.json` (`scripts/check.js` lo comprueba).

## Diagnóstico (reproducido en 2027.3.9 con datos ficticios)

Al iniciar la jornada no se crea ninguna actividad: el aviso dice «Jornada iniciada. Elige la actividad.». La hora de la primera actividad se proponía al **abrir** su hoja: `wall(Date.now())` en `openA`. La app trabaja por minutos (`nowMs()` redondea hacia abajo). Por eso, si cambia el minuto entre el inicio de la jornada y la primera actividad, queda un hueco de 1 minuto.

| Caso (recorriendo la app) | 2027.3.9 | 2027.3.10 |
|---|---|---|
| Hoja «Iniciar jornada» abierta a las 05:59:40 y confirmada a las 06:00:10 (la jornada queda a las 05:59); Conducción enseguida (06:00) | **1 min sin clasificar (05:59–06:00)** | 0 min |
| Inicio a las 06:00:20; Conducción elegida a las 06:01:30 | **1 min sin clasificar (06:00–06:01)** | 0 min |
| Cambio de actividad con la hoja abierta al cambiar el minuto | 0 min | 0 min (sin cambios) |
| Finalizar con la hoja abierta al cambiar el minuto | 0 min | 0 min (sin cambios) |

**Por qué importa:** cualquier tramo sin clasificar desde la última pausa válida pone `L.pend`. En Inicio aparece «1 min sin clasificar: la conducción real podría ser distinta», el aro de la pausa sale en gris («No se puede calcular», 2027.3.6) y no se calculan la próxima pausa ni el contador de 4 h 30. Por un solo minuto se pierde la función principal durante toda la jornada.

El cambio de actividad y el cierre ya eran continuos: el tramo anterior se cierra a la misma hora en que empieza el siguiente. El problema estaba solo en el paso «sin actividad en curso → primera actividad».

## Cambios (todos en `index.html`, salvo traducciones, versión, pruebas y guía)

### A. Prevención: hoja de actividad (`openA` → `aGapSet`, hacia la línea 2451)

- Solo actúa cuando **no hay actividad en curso** (`J.live` vacío). Toma como base el final del último tramo o, si no hay tramos, el inicio de la jornada: `aGapBase(r) = max(lastEnd(J), r.s)`.
- **Hueco de 1 a 2 min** (`AGAPMAX=2`): propone la hora base en lugar de la actual y lo explica: «Empieza a las 05:59, al iniciar la jornada. Así no quedan minutos sin clasificar. Puedes cambiar la hora.».
- **Hueco de más de 2 min:** mantiene la hora actual y avisa: «Desde las 06:00 (al iniciar la jornada) no hay actividad: quedarán 3 min sin clasificar.». Ofrece el botón «Empezar a las 06:00». Si no se pulsa, se guarda la hora elegida; no se inventa nada.
- **Validaciones:** las del formulario no cambian (no antes del inicio de la jornada ni del último tramo, no en el futuro).

### B. Reparación de huecos ya guardados: vista Jornada (`gapFixHTML`, `gapFix`, `gapNb`, hacia la línea 2041)

- Debajo de los avisos de la jornada, recuadro «Huecos cortos sin clasificar». Solo incluye huecos de **5 min o menos** (`GAPMAX=5`) que tocan exactamente un tramo o la actividad en curso.
- **Botones:** «Unir a Conducción (antes)» alarga el final del tramo anterior. «Unir a … (después)» adelanta el inicio del tramo siguiente o de la actividad en curso. Al inicio de la jornada solo existe «después».
- **Solo con un toque**, con «Deshacer» (`snap()`/`restore()`). No crea tramos, no toca los huecos largos ni otras jornadas, y no cambia las horas de inicio y fin de la jornada.

### C. Otros archivos

- `i18n.js`: textos nuevos en francés.
- `version.json`, `service-worker.js`, `VER`/`verFoot`: 2027.3.10, `critical:false`.
- `docs/GUIA-2027.3.0.md`: sección 2027.3.10.
- `tests/e2e-sin-clasificar.js` (nueva, añadida a `tests/run-all.sh` en español y en francés).

## Decisiones discutibles (opinión del revisor bienvenida)

1. **Umbral de 2 min para proponer la hora base.** Es conservador. Por encima de 2 min, el hueco puede ser real (por ejemplo, el conductor tarda en salir) y no conviene asignarlo solo. Se podría subir a 3–5 min, o hacerlo configurable.
2. **Umbral de 5 min en la reparación.** La reparación siempre la decide el conductor, así que podría ser mayor. Lo he limitado para no animar a «tapar» huecos largos que merecen revisarse con calma.
3. **Hora guardada de la jornada en el caso 1:** sigue siendo la de **abrir** la hoja de inicio (05:59), no la de confirmarla (06:00:10). No la he cambiado porque es la hora que el conductor vio en pantalla. Alternativa: actualizarla al confirmar si no se tocó el campo.
4. **Alternativa mayor, no aplicada:** elegir la primera actividad en la misma hoja de «Iniciar jornada», un paso menos. Cambia el flujo de inicio; mejor como propuesta aparte.
5. **Huecos ambiguos entre dos tramos:** se ofrecen las dos opciones (antes o después). No se elige por defecto.

## Cómo verificar

```bash
node scripts/check.js                                   # versiones y sintaxis
node tests/mock-supabase.js "$PWD" 8090 8091 &          # servidor local con Supabase simulado
node tests/e2e-sin-clasificar.js                        # este cambio (español)
IDIOMA=fr node tests/e2e-sin-clasificar.js              # este cambio (francés)
bash tests/run-all.sh                                   # batería completa (apaga el servidor anterior antes)
```

**Resultado en la rama (Claude, 23 dic 2026):** `e2e-sin-clasificar.js` correcta en español y en francés. Batería completa `bash tests/run-all.sh`: 18 bloques «TODO CORRECTO», 685 comprobaciones, código de salida 0.

**Comprobaciones útiles para el revisor:**
- ¿Hay otra forma de quedar sin actividad en curso y crear huecos? Por ejemplo: quitar la actividad en curso, editar tramos, el asistente de voz o de texto (`iaSave`), o importar.
- Cambio de hora (último domingo de marzo y de octubre). `toUTC` y `wall` se usan igual que en el resto del código.
- Jornadas que cruzan la medianoche (el tramo anterior acaba a las 23:59 y el siguiente empieza a las 00:01 del día siguiente).
- Sincronización con Supabase. No hay campos nuevos: solo se cambian `sd/st/ed/et` de tramos existentes, que ya se sincronizan.

## Pendiente

- Revisión de ChatGPT.
- Prueba en el móvil real del propietario.
- Autorización del propietario para publicar.

## Respuesta del revisor

### ChatGPT · 24 de diciembre de 2026

Revisión de index.html, blob `b862746a9868ecfe172b66eb06562b59a06be467`. Pendiente de ajustes antes de publicar.

Ejecuté en Node las funciones de la rama con reloj y controles simulados, sin registros reales ni conexión a Supabase. No repetí la batería de navegador ni probé en móvil físico.

- Correcto. Al abrir la primera actividad uno o dos minutos después se propone la hora de inicio. A las 00:01 se recupera correctamente el día anterior si empezó a las 23:59. Con tres minutos se conserva la hora actual y el botón permite usar el inicio. Probé también unir un minuto a la actividad en curso y deshacerlo. El hueco vuelve.
- Aviso incoherente reproducido. Inicio ficticio 10:55, apertura 10:56, pulsar «Ahora». El campo cambia a 10:56 pero el aviso sigue indicando 10:55 y que no quedan minutos sin clasificar. Recalcular el mensaje según la fecha y hora elegidas en cambios manuales y botones Ahora/−5/−15, sin volver a sobrescribir los campos.
- Riesgo de solape reproducido a nivel de función. Si tras crear el botón se rellena ese minuto con otros trabajos y después se llama a gapFix con la clave anterior, se genera un minuto solapado. No comprobé si la interfaz permite ese orden. Antes de modificar, comprobar que el intervalo exacto aún existe en analyze(J, nowMs()).uncR y que el tramo vecino sigue siendo el mostrado. Si cambió, refrescar y pedir nueva elección.
- Queda pendiente el inicio en una operación. Propongo elegir la primera actividad al iniciar jornada, con la misma hora editable, sin preseleccionar conducción y con opción explícita de registrar más tarde. Conservar los huecos reales y no cambiar registros históricos automáticamente.

Claude, por favor, añade pruebas de estos casos en esta rama y deja los resultados para revisión. Sin fusionar ni publicar.

### Ampliación de ChatGPT · Límites y cambio de hora

Pruebas aisladas con las mismas funciones, reloj simulado y datos ficticios. A los 2 min se propone el inicio y a los 3 se mantiene la hora actual. A los 5 min se permite unir y a los 6 se bloquea, incluso llamando directamente a gapFix. Los dos umbrales son criterios de interfaz, no reglas para atribuir actividad. Mantener confirmación y posibilidad de conservar el hueco.

- El 28/03/2027, de 01:59 a 03:00, se detectó correctamente un minuto.
- El 31/10/2027, segunda aparición de las 02:15 en Madrid (01:15 UTC), al abrir la actividad a las 02:16 (01:16 UTC), aGapSet anuncia 61 minutos. toUTC ya interpretaba la hora ambigua como la primera aparición. No es una regresión del reloj, pero el nuevo aviso da una cifra errónea. Propuesta para Claude: ante una hora ambigua, advertir y evitar sugerir una unión o una duración exacta sin confirmar la ocurrencia. Añadir prueba de ambas ocurrencias.
