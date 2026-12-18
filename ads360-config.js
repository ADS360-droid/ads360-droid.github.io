/* ADS 360 PRO · Conexión con tu proyecto de Supabase
   1. En Supabase: Project Settings → API Keys (o «Connect»).
   2. Copia la «Project URL» y la clave «Publishable» (empieza por sb_publishable_).
   3. Pégalas entre las comillas y guarda (Commit changes).

   La clave publishable es PÚBLICA por diseño: tus datos los protege la seguridad por filas (RLS).
   NUNCA pongas aquí la clave secreta (sb_secret_…) ni la service_role. */
window.ADS360_CONFIG = {
  supabaseUrl: 'https://TU-PROYECTO.supabase.co',
  supabaseKey: 'PEGA_AQUI_TU_CLAVE_PUBLISHABLE'
};
