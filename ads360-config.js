/* ADS 360 PRO · Conexión con Supabase (proyecto oficial de ADS 360)
   La clave publishable es PÚBLICA por diseño: los datos de cada usuario los protegen
   su contraseña y la seguridad por filas (RLS) de la base de datos.
   NUNCA pongas aquí la clave secreta (sb_secret_…) ni la service_role. */
window.ADS360_CONFIG = {
  supabaseUrl: 'https://cdnbtrhrytqgbrpujsuo.supabase.co',
  supabaseKey: 'sb_publishable_G0F4TX7NH1PWGdFGcHTzsQ_XVrNyHir',
  // Cambia a true solo cuando hayas configurado «Sign in with Apple» en Supabase
  // (requiere el Apple Developer Program, de pago). Mientras sea false, el botón no aparece.
  appleLogin: false,
  privacyUrl: 'privacidad.html'
};
