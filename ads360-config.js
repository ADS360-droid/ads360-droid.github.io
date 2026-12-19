/* ADS 360 PRO · Configuración pública de la aplicación · versión 2027.3.0
   Creador: Adama D. S. · Cada kilómetro cuenta.

   Este archivo se publica en internet y ES PÚBLICO POR DISEÑO:
   · supabaseKey es la clave «publishable» (sb_publishable_…). Solo identifica el proyecto.
     Los datos de cada usuario los protege la seguridad por filas (RLS) de la base de datos
     (ver supabase/ads360_supabase.sql).
   · NUNCA pongas aquí la clave secreta (sb_secret_…) ni la service_role. El control de
     calidad de GitHub (Actions) bloquea la publicación si detecta una.

   providers: 'auto' = el botón aparece solo cuando el proveedor está activado en Supabase
   (Authentication → Sign In / Providers); false = no se muestra nunca.
   · google: necesita un «OAuth client» de Google Cloud (gratuito).
   · apple:  necesita una cuenta de Apple Developer Program (DE PAGO: 99 USD/año).
*/
window.ADS360_CONFIG = {
  supabaseUrl: 'https://cdnbtrhrytqgbrpujsuo.supabase.co',
  supabaseKey: 'sb_publishable_G0F4TX7NH1PWGdFGcHTzsQ_XVrNyHir',
  siteUrl: 'https://ads360-droid.github.io/',
  providers: { google: 'auto', apple: 'auto' },
  privacyUrl: 'privacidad.html',
  contactEmail: ''
};
