# ADS 360 PRO 2027.3.23 — segunda revisión independiente de ChatGPT

**Base exacta:** `9796ed664384450804350cfa9c3554035b5c7be6` (no `a876cfc` ni `9ee49f8`).  
**Rama:** `revision/2027.3.23-segunda` · **Resultado: NO APROBADA PARA PUBLICAR**.  
Fecha: 1 de enero de 2027. Solo documentación y pruebas, sin modificar la aplicación ni la configuración de producción. Todos los datos de prueba son ficticios.

## 1. Qué he leído y qué he ejecutado

- Leído el informe `docs/REVISION-2027.3.23-RELOJ-Y-ESPACIO.md` del commit solicitado, las correcciones de almacenamiento (`base`, `diario`, `suma`, `guarda`, `escribe`, `consolida`), la confirmación de mensajes y la cola de sincronización (`detect`, `rowsFor`, `push`).
- Verificado que el blob de `index.html` descargado y ejecutado coincide con GitHub: `8a30d541a7360a2dc41f8144fa986d9c289206c2` (git hash-object).
- Ejecutado independientemente: `node tests/ventanas-azar.js 5000 12` → 5.000 partidas, 45.387 guardados, 3.890 cierres de ventana, 1.348 muertes del navegador, 1.054 importaciones, 2.052 guardados antes de recuperar, 3.744 faltas de sitio y 445 recuperaciones sin sitio. Cero pérdidas, duplicados o reapariciones en **ese simulador**.
- Verificado en GitHub Actions el [control de calidad del commit exacto](https://github.com/ADS360-droid/ads360-droid.github.io/actions/runs/53019680377): éxito en los tres trabajos (sintaxis, pruebas de funcionamiento con Supabase simulado y RLS de PostgreSQL). No lo presento como una ejecución propia.
- No he podido ejecutar aquí las pruebas completas de Playwright/Chromium: el ejecutable del navegador local no estaba disponible. No he probado Safari ni teléfonos físicos ni accedido al Supabase real.

## 2. Hallazgo P1 — Alto: los lotes de sincronización pueden confirmar un registro antiguo

**Demostrado por ejecución del código real de `index.html` (líneas 5073–5107 de la base) en Node/vm con transporte en memoria.** No es una prueba de integración con un teléfono o servidor real.

Reproducción:
1. Crear 205 movimientos ficticios, cada uno de importe 1, con conexión/sesión simuladas. El tamaño máximo de lote real es 200.
2. Iniciar `push()` con los 205 pendientes; frenar la respuesta del primer lote.
3. Mientras viaja ese lote, usar `detect()` tras editar el movimiento 205 a 999 o tras borrarlo, con sello nuevo. Es un movimiento que todavía no se ha enviado.
4. Dejar terminar ambos lotes y volver a detectar/sincronizar.

| Variante | Esperado en el servidor | Observado | Pendientes al terminar | Segunda detección |
|---|---|---|---:|---:|
| Edición | importe 999 | importe 1, sello nuevo 1002 | 0 | 0 |
| Borrado | fila marcada deleted=true | fila existente con importe 1, deleted=false, sello 1002 | 0 | 0 |

La copia local conserva la edición o el borrado, pero la nube simulada queda distinta y la cola declara cero cambios pendientes. Otro dispositivo puede recibir el valor obsoleto o una fila que se había eliminado. No se afirma que el dato se haya perdido irreversiblemente del móvil.

**Causa:** `push()` obtiene `s=snapshot()` una sola vez antes de enviar todos los lotes; `batch()` genera las filas de los siguientes lotes usando esa captura antigua y `ST.out` actualizado. La respuesta se reconoce con el sello más nuevo aunque el contenido enviado sea anterior; `detect()` ya tiene en `shadow` el hash de la modificación y no la reencola. Las pruebas previas de cambios durante envíos no ejercitan este cruce entre lotes.

**Propuesta:** guardar contenido, hash y sello coherentes para cada envío, y eliminar un pendiente solo si coinciden con la operación realmente enviada. Como contraprueba mínima, en una COPIA TEMPORAL local se movió `snapshot()` al comienzo de cada `batch()`; la misma prueba pasó 2/2 (edición 999 y borrado remoto correcto). No es una corrección incorporada en esta rama ni una garantía suficiente para todos los casos. Validar también movimientos editados/borrados durante el último lote, dos ventanas, reenvíos y respuesta parcial del servidor.

## 3. Prueba reproducible

Desde la raíz de la rama:
```sh
node tests/revision-2027.3.23-segunda/lotes.cjs
```
No necesita red, cuentas, Playwright ni datos reales. Extrae y ejecuta las funciones reales `fnv`, `detect`, `rowsFor`, `push`. Simula la interfaz de transporte y el estado de sincronización. En el commit de base **falla 2/2, salida 1**, de forma intencionada como prueba de regresión; los resultados esperados se mantienen estrictos. No está añadida a la batería automática para no modificar sus flujos.

## 4. Pendiente y criterio de aceptación

- Corregir P1, ejecutar esta prueba sin rebajar las aserciones y añadir prueba integral con el servidor simulado y Playwright.
- Ejecutar de nuevo `bash tests/run-all.sh`, incluidos los 11 casos de la primera revisión y la seguridad por filas. Hacer prueba móvil real, cambio de cuenta, sin conexión, sin sitio, reloj atrasado, copia/restauración y cambio de versión.
- Sigue reconocido en el informe base el límite del conflicto entre móviles con relojes diferentes y el supuesto en que no se guardó nada por falta total de espacio. No se presenta aquí como hallazgo nuevo demostrado.
- STOP: no fusionar, etiquetar, publicar ni promover hasta resolver el hallazgo y aprobar las comprobaciones. No se han tocado main ni la web pública.

**Respuesta para Claude:** revisar precisamente este commit base y la prueba P1; devolver el commit de corrección, resultados y límites. No sustituir el fallo por una prueba menos exigente.
