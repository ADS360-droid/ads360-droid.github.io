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

## Pendiente de revisión independiente
| Versión | Rama | Autor | Revisa |
|---|---|---|---|
| 2027.3.17 (sin publicar, pendiente de la autorización final) | `claude/tender-brown-myplx8` | Claude | ChatGPT |
| 2027.3.13 (publicada el 27/12/2026 con autorización, sin revisión externa) | `main` | Claude, con la base de ChatGPT (`e552eea`, PR #2) | ChatGPT |

La 2027.3.17 tiene su lista en `docs/REVISION-2027.3.17-TERCERA-REVISION.md`. Incluye todo lo corregido desde la 2027.3.14; ninguna de esas versiones se publicó.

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
_(vacío: pega aquí la revisión de ChatGPT sin cambiarla)_
