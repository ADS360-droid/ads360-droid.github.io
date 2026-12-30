# ADS 360 PRO 2027.3.23 — reloj atrasado y falta de espacio

Versión candidata. **No publicada.** Sustituye a la candidata 2027.3.22. Todas las pruebas usan datos ficticios y un servidor simulado.
Sin funcionalidades nuevas.

## Los dos fallos señalados

| | Causa | Corrección |
|---|---|---|
| 1. Con el reloj atrasado reaparece una copia anterior | Las anotaciones se ordenaban por la hora del móvil. Una recuperada del disco con hora «posterior» se aplicaba encima de otra más nueva | El orden ya no usa el reloj: número que siempre crece. Lo recuperado se coloca por causa y efecto (cada anotación lleva la lista de las que tuvo en cuenta) |
| 2. Mensajes de éxito sin haber guardado | El fallo se avisaba aparte, y el mensaje de éxito salía igualmente | Si un guardado falla, en ese toque ningún mensaje de éxito puede salir. El aviso sigue a la vista, lo escrito queda en pantalla y se reintenta cada 3 s y con cada guardado. Importar y borrar todo se anulan si no caben |

Reproducción antes de corregir (2027.3.22, `tests/e2e-reloj-y-sitio.js`): con el reloj 96 h atrás devuelve `x900` y lo último era `x901`; sin espacio aparece «Guardado: 5,00 €». 12 comprobaciones del archivo fallan en la 2027.3.22.

## Otros fallos encontrados al revisar (corregidos aquí)

1. Con el almacenamiento lleno al abrir, el historial aparecía vacío.
2. Con el historial local dañado, la sincronización tomaba lo que faltaba por borrado y **vaciaba la nube**. Ahora solo se compara un historial leído y guardado de verdad; si está dañado, se descarga de nuevo.
3. Lo recibido de otro móvil y no guardado por falta de sitio ya no puede tomarse por un borrado.
4. Tras «Borrar mis datos de la nube», entrar con otra cuenta mezclaba los registros sin preguntar.
5. Cambio de cuenta y «cerrar sesión y borrar» interrumpidos a medias o sin sitio: la cuenta dueña queda anotada hasta terminar.
6. Una anotación hecha al abrir, antes de recuperar la copia, se descartaba si la copia incluía una importación.
7. Foto sin sitio: el formulario se quedaba sin respuesta. Deshacer un repostaje eliminado no devolvía la foto.

Prevención, sin fallo demostrado: si el servidor ya tiene de este mismo móvil una hora mayor, el envío se repite con lo actual. El caso probado también pasaba en la 2027.3.22.
Esa prevención traía en el primer commit de esta candidata (`596144d`, `e24c676`) un error propio: un registro cambiado justo durante el reenvío se daba por enviado y la nube se quedaba atrás. Lo descubrió la batería repetida; está corregido y tiene prueba fija («cambio mientras viaja el envío»). Con la CPU saturada: 2 fallos de 22 antes, 0 de 40 después.

## Pruebas

- `tests/e2e-reloj-y-sitio.js` (nueva): reloj atrasado, dos ventanas con el reloj saltando, falta de sitio, historial dañado, cambio y cierre de cuenta cortados en cuatro puntos, fotos y paso desde la 2027.3.22.
- `tests/ventanas-azar.js` (ampliada): reloj que salta, falta de sitio y guardado antes de recuperar.
- Todo está en `bash tests/run-all.sh`.
- Dos pruebas anteriores cambian: el texto del aviso «Sin confirmar en el disco» y la de «misma actividad cerrada en dos ventanas». Esta fallaba 4 de 120 veces, igual en la 2027.3.22, porque el script cerraba otra vez una actividad ya cerrada, cosa que la pantalla no permite. Con esa condición: 0 de 300.

## Límites y pendiente

- El archivo `ADS360_2027.3.22_revision.zip` no llegó y el enlace compartido no muestra su contenido: **esas pruebas no se han ejecutado**. Los dos fallos se han reproducido a partir de su descripción.
- No probado en móviles físicos ni en Safari. Solo Chromium.
- La falta de espacio se simula haciendo fallar la escritura, no llenando el disco de un teléfono.
- Si no hay sitio y se cierra la aplicación sin liberar espacio, lo no guardado se pierde: el aviso no desaparece y el navegador pide confirmación al salir, pero el sistema puede cerrarla igual.
- Entre móviles distintos, si dos cambian el mismo registro, decide la hora de cada uno: con un reloj mal puesto puede ganar el cambio equivocado.
- Eliminada la cuenta entera, los registros quedan en el móvil sin dueño y se unirán a la siguiente cuenta que entre. No se ha cambiado.
