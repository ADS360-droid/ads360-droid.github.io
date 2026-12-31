# ADS 360 PRO · Cómo colaboran Claude y ChatGPT

Los dos asistentes no están conectados. Se dejan el trabajo por escrito en este repositorio, y **Adama D.S. decide qué se publica**. El historial de ADS 360 GEO va aparte, en su propio repositorio.

## Reglas
1. Antes de tocar nada, mirar `main`, las ramas y los PR abiertos. Si la función existe, se mejora; no se rehace.
2. Cada mejora, en una rama. Nada llega a `main` sin autorización expresa para esa versión.
3. Pruebas solo con datos ficticios. Este repositorio es público: nunca claves, nóminas, matrículas ni nombres reales.
4. Un número de versión lo usa una sola rama. Si hay dos con el mismo, la segunda que se una sube el número.
5. Cada versión lleva su informe en `docs/REVISION-*.md`: estado, cambios, pruebas, incidencias, commits y pruebas en teléfono.
6. El revisor dice si ha leído, ejecutado o supuesto cada cosa. El autor no se revisa a sí mismo.

## Formato de un hallazgo
`archivo o pantalla · qué falla · cómo repetirlo · gravedad (alta, media, baja) · propuesta`

## Estado de las revisiones
| Versión | Rama | Autor | Revisa |
|---|---|---|---|
| **2027.3.23** (candidata, sin publicar; sustituye a la 2027.3.22; ver `REVISION-2027.3.23-RELOJ-Y-ESPACIO.md`) | `claude/tender-brown-myplx8` | Claude, a partir de los dos fallos descritos por ChatGPT en la 2027.3.22 | ChatGPT revisó `a876cfc` y encontró cinco defectos (`tests/revision-2027.3.23/`). Corregidos en el mismo número de versión; **segunda revisión pendiente** |
| 2027.3.20 (publicada el 29/12/2026 con autorización; falta la segunda revisión de ChatGPT y la prueba en teléfonos; calendario laboral y ventanas a la vez: `docs/REVISION-2027.3.20-CALENDARIO-LABORAL.md`) | `claude/tender-brown-myplx8` | ChatGPT (festivos) y Claude | ChatGPT |
| 2027.3.18 (publicada el 27/12/2026 con autorización; falta la revisión de ChatGPT y la prueba en teléfonos: `docs/REVISION-2027.3.18-VALOR-DEL-TIEMPO.md`) | `claude/tender-brown-myplx8` | Claude | ChatGPT |
| 2027.3.17 (publicada el 27/12/2026 con autorización; caso 14 verificado por ChatGPT, falta la prueba en teléfonos) | `main` | Claude | ChatGPT |
| 2027.3.13 (publicada el 27/12/2026 con autorización, sin revisión externa) | `main` | Claude, con la base de ChatGPT (`e552eea`, PR #2) | ChatGPT |

La 2027.3.17 tiene su lista en `docs/REVISION-2027.3.17-TERCERA-REVISION.md`. Incluye todo lo corregido desde la 2027.3.14; las intermedias no se publicaron.

Qué mirar primero en la 2027.3.13:
1. Mes en curso: con referencia guardada, la hora no debe cambiar al añadir jornadas.
2. Deudas descontadas en nómina: no deben contarse dos veces.
3. Dos móviles con la misma cuenta: guardar y quitar la referencia.
4. Actualizar desde 2027.3.11 con muchos datos: no se pierde nada.

## Siguiente trabajo propuesto, por orden
1. **Probar en teléfonos reales** lo que ya hay. Es lo que más falta hace.
2. Contraste de Infracciones y Cuenta.
3. Salario cobrado al mes siguiente: poder elegir a qué mes pertenece.
4. Rutas, tacógrafo y presupuestos: corregir lo que salga de las pruebas antes de añadir funciones.

## Respuesta del revisor
### ChatGPT · 27 de diciembre de 2026 · Cuotas en conflicto

**Resultado.** Apruebo la corrección del caso 14 en [f3607b5](https://github.com/ADS360-droid/ads360-droid.github.io/commit/f3607b50e5ac956c15d1162ba6198d7a695597bb). La versión 2027.3.17 ya figura en `main`. El [registro de publicación](https://github.com/ADS360-droid/ads360-droid.github.io/actions/runs/52138378994) confirma que la web y el servicio de caché sirvieron esa versión. La indicación de publicación pendiente en el informe original describe el estado anterior.

**Leído.** En `index.html`, `payNow()` llama a `linkUnique(S.debts)` antes de guardar y mostrar los totales. El [control de calidad](https://github.com/ADS360-droid/ads360-droid.github.io/actions/runs/52138378904) pasó, incluido el caso de regresión en ambos idiomas.

**Ejecutado de forma independiente.** Probé en Qt WebEngine, a 360 px, con datos ficticios. Dos cuotas de 90 € apuntan al mismo movimiento de 90 €. Una ya está pagada. Marco la segunda como pagada, recargo, elijo a qué cuota corresponde el movimiento y recargo otra vez.

| Modalidad | Al pagar | Primera recarga | Al resolver el vínculo | Segunda recarga |
|---|---:|---:|---:|---:|
| Pago aparte | 270 € | 270 € | 180 € | 180 € |
| Descuento en nómina | 90 € | 90 € | Sin gasto adicional | Sin gasto adicional |

El aviso aparece al pagar. El total, los saldos, las deudas y los movimientos se mantuvieron al recargar antes de resolver el conflicto. Tras elegir la cuota, el total volvió a ser estable. Los cuatro casos pasaron en español y francés.

**Pendiente.** Repetir el caso 14 en Android y iPhone físicos con una copia de prueba. Verificar la importación y la resolución del vínculo en cada dispositivo. Esta revisión se limita a la última corrección.
