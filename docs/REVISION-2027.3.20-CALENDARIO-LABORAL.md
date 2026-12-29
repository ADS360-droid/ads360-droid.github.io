# ADS 360 PRO · 2027.3.20 · Calendario laboral

Preparada por Claude el 29/12/2026 en `claude/tender-brown-myplx8`, sobre los dos commits de ChatGPT de `revision/festivos-sevilla-2027` (`c5bf1d3` y `df26d02`), que se conservan en el historial. **Publicada el 29/12/2026 (`0abddf9`) con la autorización expresa de Adama D.S.** Queda pendiente la segunda revisión de ChatGPT.

## Revisión de la rama de ChatGPT (`df26d02`)
**Correcto.** Las 14 fechas coinciden con las fuentes oficiales, leídas en su versión web, no en el PDF firmado: [BOE-A-2026-21254](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-21254), [Decreto 84/2026](https://juntadeandalucia.es/boja/2026/84/1) y [BOJA 210](https://www.juntadeandalucia.es/boja/2026/210/25). La [corrección del BOJA 241](https://www.juntadeandalucia.es/boja/2026/241/58) (16/12/2026) no cambia Sevilla capital. Un festivo no toca `S.free` ni la jornada.

| Hallazgo | Gravedad | Ahora |
|---|---|---|
| En francés, nombres, ámbitos y avisos salían en español | media | Traducido, con prueba |
| Versión sin subir: los móviles instalados no recibirían el cambio | media | 2027.3.20 |
| Sin pruebas | media | `tests/e2e-calendario.js`, 59 comprobaciones |
| La tarjeta de festivos empujaba el calendario hacia abajo | baja | Va debajo |
| El año no señalaba los festivos | baja | Recuadro y leyenda |

## Fallo anterior encontrado: dos ventanas se pisaban (gravedad alta, también en la publicada)
**Cómo repetirlo en la 2027.3.19:** abrir la aplicación en dos ventanas, marcar vacaciones un día en la primera y otro día en la segunda. La segunda borra lo de la primera. Ocurría con cualquier registro.

**Ahora** (`junta`, `absorbe`, `guarda`): antes de guardar se lee lo que haya escrito otra ventana y se une registro a registro. Lo borrado no reaparece. Si las dos cambian el **mismo** registro, vale el último guardado.

**Límite:** dos guardados separados por pocos milisegundos en ventanas distintas aún podrían cruzarse, porque `localStorage` no tiene transacciones.

## Qué se añade
- **Mes:** festivos del mes y resumen laboral: días laborables, festivos, festivos y domingos trabajados, trabajo efectivo y duración media.
- **Año:** vacaciones (disfrutadas, previstas y las que quedan), puentes, tabla mes a mes y lista de festivos.
- **Vacaciones por periodos.** Antes de guardar dice qué se marcará. Nunca marca encima de una jornada, un descanso o un día libre.
- **Puentes.** Se calculan con los días de trabajo habituales. Solo salen los que rinden al menos un 25 % más que una semana normal, con un máximo de 4 días pedidos.
- **Ajustes laborales:** días de trabajo, días de vacaciones al año, y si se cuentan naturales o laborables.

## Datos
- Las vacaciones se guardan donde siempre, `S.free`: una marca por fecha. No se pueden duplicar y la 2027.3.19 las entiende.
- `CFG.lab` es nuevo y opcional: guarda los ajustes laborales. Entra en la copia y se sincroniza con la cuenta del usuario, como el salario. No hay cambios en Supabase.
- La política de privacidad (ES y FR) nombra ahora descansos, vacaciones y ajustes laborales. Los dos primeros ya se sincronizaban sin citarse.
- Sin configurar, supone trabajo de lunes a viernes y no supone cuántos días de vacaciones hay.

## Pruebas (datos ficticios, Chromium, Supabase simulado)
- Toda la batería del proyecto en verde, en español y francés, con actualización desde la 2027.3.19.
- `tests/ventanas-azar.js`: 40.000 partidas con tres ventanas, 560.000 guardados, 0 pérdidas, 0 duplicados y 0 reaparecidos.
- 320, 360 y 412 px, claro y oscuro: nada se sale y los botones nuevos miden al menos 44 px.
- Con 772 jornadas y el procesador 4 veces más lento: mes de 38 a 52 ms, año de 53 a 103 ms.
- `e2e-migracion.js` oculta los bloques nuevos (`.labx`) para comparar el resto del calendario, que queda idéntico.

## Preguntas para la revisión de ChatGPT
1. ¿Puede `junta` perder o hacer reaparecer un registro en algún orden de guardados, incluidos deshacer, importar una copia y cambiar de cuenta?
2. ¿Hay algún puente mal calculado con otros días de trabajo, por ejemplo de martes a sábado o con noches?
3. ¿Se entiende que un festivo no es un descanso y que la empresa debe aprobar las vacaciones?

## Pendiente
- Teléfonos Android y iPhone reales. No se ha usado Safari ni su motor.
- Festivos de otros municipios y de 2028, cuando se publiquen.
- Revisión nativa del francés.
