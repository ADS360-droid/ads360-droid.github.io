# ADS 360 PRO

**Cada kilómetro cuenta.** Asistente para conductores profesionales C+E: jornada y tacógrafo, partes de empresa, pernoctaciones, consumo y finanzas personales. Funciona sin conexión y se sincroniza entre Android y iPhone.

- Web / app instalable: <https://ads360-droid.github.io/>
- Versión: ver [`version.json`](version.json) · historial en *Releases*
- Creador: Adama D. S.

## Estructura
| Archivo | Para qué sirve |
|---|---|
| `index.html` | La aplicación completa |
| `ads360-config.js` | Configuración pública (Supabase con clave *publishable*, proveedores de inicio de sesión) |
| `i18n.js` | Idiomas: español y francés |
| `service-worker.js` | Modo sin conexión y actualizaciones |
| `version.json` | Versión publicada y novedades (ES/FR) |
| `privacidad.html` | Política de privacidad (ES/FR) |
| `supabase/ads360_supabase.sql` | Base de datos, seguridad por filas, historial y borrado de cuenta |
| `scripts/check.js` | Control de calidad (también en GitHub Actions) |
| `tests/` | Pruebas de funcionamiento con Supabase simulado |
| `docs/GUIA-2027.3.0.md` | **Guía: lo que hay que configurar en Supabase y GitHub** |

## Seguridad
Nunca subas a este repositorio la clave secreta de Supabase (`sb_secret_…`) ni la `service_role`. El control de calidad bloquea la publicación si detecta una.
