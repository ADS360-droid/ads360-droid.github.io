# Revisión independiente de ADS 360 PRO 2027.3.23

Base exacta de `claude/tender-brown-myplx8` en la revisión: `a876cfce8b6f4ff9a2025a4201e2378e6a708f65`.
Se revisó el informe [Reloj y espacio](../../docs/REVISION-2027.3.23-RELOJ-Y-ESPACIO.md).
Recomendación: bloquear la publicación hasta resolver y repetir las pruebas. Solo se añaden pruebas y esta nota.

## Cómo repetir

Desde la raíz, con Node, Playwright y Chromium. Entorno usado: Node 24.24.0, Playwright 1.62.1, Chromium headless 151.0.7922.34. Sin credenciales reales. Los scripts arrancan y paran su propio servidor local. Dejar libres los puertos 8290/8291 y 8390/8391.

```bash
bash tests/revision-2027.3.23/anteriores.sh
bash tests/revision-2027.3.23/revisar.sh
```

El primer comando recupera los siete diagnósticos del ZIP de la 3.22. Se adaptaron puertos, ruta al HTML, el evento beforeunload en el entorno VM y el propietario de prueba en la clave de revisión. Varios diagnósticos solo imprimen resultados. El segundo comando hace comprobaciones independientes y devuelve 1 si alguna falla. No se han incorporado al ejecutor general mientras reproduzcan pérdidas.

En el commit revisado hay 11 casos independientes, 3 controles correctos y 8 fallos que se agrupan en cinco defectos. Las cantidades internas son céntimos. En los pasos siguientes K es `ads360-tacografo-v1`. Se manipulan solo los perfiles temporales de Chromium. Las pérdidas de localStorage al cerrar se simulan de forma controlada. IndexedDB y los bloqueos del navegador son reales. El servidor es el simulador de tests/mock-supabase.js.

## 1. Crítico. Recuperación sin cuota permite borrar un registro sincronizado

Cuatro casos: recuperación local y sincronización, cada uno con cuota nativa y con fallo inyectado.

1. Entrar en la cuenta ficticia del simulador. Guardar un gasto de 17 € (1700). Esperar la consolidación, sincronizar y comprobar en /__state que la fila existe con deleted=false.
2. Salir de la página de la app hacia version.json del mismo origen. Quitar únicamente K para simular una pérdida parcial. Mantener IndexedDB, sesión, clave de revisión y estado de sincronización.
3. En una ejecución, rechazar escrituras de K y K~ con QuotaExceededError. En otra, sin inyectar excepciones, llenar localStorage con la clave relleno hasta que un carácter más exceda la cuota. Cada variante usa un perfil y una cuenta distintos.
4. Volver a abrir y esperar ADS360_core.listo. Consultar getReal(), alDia() y falta(). Ejecutar ADS360_sync.sync(true), esperar 1800 ms y consultar la misma fila.
5. Observado en ambas variantes: lista vacía, alDia=true, falta=false y sin aviso. La fila pasa a deleted=true y pierde el importe en la respuesta. Se comprobó una baja lógica en el simulador. No se ha tocado producción.
6. Control local sin sesión: con 7 € y cuota nativa, liberar la cuota y recargar recupera los 7 € desde IndexedDB. Con 11 céntimos y fallo inyectado, liberar y esperar 3800 ms sin recargar deja el historial vacío.

Esperado: conservar la fila, impedir la comparación de borrados hasta recuperar una base válida, mostrar el fallo y reintentar la restauración. En index.html, escribe (1775) retorna al fallar setItem y turno (1804) marca el arranque listo. alDia (3112) permite que detect (5055–5058) tome ausencias por bajas. Evitar reintentar con una instantánea vacía.

## 2. Alto. Dos cierres con el reloj atrasado invierten el último cambio

1. En un perfil vacío, retener el bloqueo Web Locks `ads360:` + K desde una página auxiliar para retrasar la consolidación.
2. Fijar el reloj al 15/12/2026 a las 12:00 UTC. Marcar el 15 como libre en Calendario. Esperar confirmación, comprobar en memoria y cerrar la página. Borrar solo las claves K~ de localStorage, dejando el diario de IndexedDB.
3. Retroceder 6 h. En otra página marcar vacaciones para el mismo día. Esperar confirmación, verificar el valor, cerrar y repetir la pérdida de K~.
4. Soltar el bloqueo y abrir otra vez. Se obtiene libre. Debe quedar vacaciones. Con +6 h sí queda vacaciones.

En index.html, uid (1553) incluye Date.now y forma W (1616). Sin un contador local recuperado, ambas anotaciones empiezan en 1. ordena (1748) desempata por W. Si las dos anotaciones solo existen en IndexedDB, se necesita un orden de confirmación persistente independiente del reloj o detectar el conflicto antes de confirmar.

## 3. Alto. Una marca confirmada desaparece al compactar las ventanas

1. Preparar K con 60 ventanas sintéticas en _.ap y números 1 a 60, n y sq en 60. Abrir la app y guardar 9 €. Esperar consolidación. La aplicación genera la ventana 61 y compacta con pm=1.
2. Cerrar la página, quitar K manteniendo su respaldo y retener el bloqueo anterior. Fijar el reloj al 29/12/2026 a las 12:00 UTC.
3. Abrir antes de completar la recuperación. Marcar libre el 29 y esperar «Día libre confirmado el 29 dic». Soltar el bloqueo, esperar listo y volver a abrir.
4. Se conservan los 9 € pero falta la marca. Con 59 ventanas iniciales, pm=0 y se conservan ambos.

Revisar aplicada (1691), suma (1693), guarda (1731–1734) y texto (1743). La primera anotación de una ventana nueva tiene t=1 y se descarta al comparar con pm=1 del respaldo. Una marca global de compactación no prueba que ese escritor nuevo ya estuviera incluido.

## 4. Alto. Una importación rechazada cancela el reintento anterior

1. Guardar y consolidar 1 €. Bloquear solo K y K~. Cambiar el importe a 5 €. Comprobar que setReal devuelve false y falta() es true.
2. Pegar una copia válida con jor=[], free={} y fin=[] en #tCopy. Pulsar #bPaste y confirmar con #cOk. La clave de revisión aún se puede escribir, pero la sustitución no cabe.
3. A los 100 ms quedan 5 € en pantalla con aviso, falta=false y alDia=true. Liberar espacio, esperar 3900 ms y reabrir. Vuelve 1 €. Debían persistir los 5 €.

En sustituye (3622–3623), se restaura la instantánea pero se elimina FALTA incluso si ya existía. Conservar el estado pendiente anterior y su reintento al cancelar la sustitución.

## 5. Alto. Actualizar anuncia guardado cuando falla la escritura

1. Interceptar solo version.json con una versión ficticia 2027.3.99. Sin jornada, ejecutar la comprobación #pwaUpd y cerrar las novedades con #updDlgX. Verificar que #updGo está visible.
2. Simular cuota en K y K~. Introducir con setReal una jornada activa ficticia del 29/12/2026 a las 06:00. Esperar el fallo y el texto «no tiene sitio».
3. Pulsar con Playwright el botón visible #updGo. Con falta=true aparece «Tus registros están guardados». Debe mantenerse el aviso de fallo sin afirmar persistencia.

applyUpd (5385) usa toastP (5327) fuera de la protección de toast (3092). La prueba anterior aviso.cjs pulsaba por código un botón de diálogo que podía estar oculto. La prueba nueva usa la barra visible y comprueba la acción real del botón.

## Controles y alcance

- Además de los dos controles de reloj y compactación, pasa el reintento aislado con reloj del 03/01/2027 al 29/12/2026. Tras liberar la cuota, 9 céntimos pasan a 12 y sobreviven a la recarga.
- En los diagnósticos recuperados, cierre conserva gasto y día libre en cuatro ejecuciones. Con una sola pérdida del diario local, se conservan vacaciones y la segunda importación en los tres saltos de reloj. La copia de otro dueño y su anotación quedan fuera.
- El diagnóstico VM invoca suma directamente con números 21, 20 y omite el 20. consolida sí los ordena. La importación sintética con generación previa también se aplica si el modelo no la marca ya aplicada. Estos estímulos aislados no prueban por sí solos otro fallo accesible desde la pantalla.
- Pendiente: almacenamiento físico al límite, cierres reales del sistema operativo en los escenarios nuevos, Android e iOS/Safari. La cuota nativa del origen de Chromium no equivale a llenar un teléfono.
