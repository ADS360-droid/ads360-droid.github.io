#!/usr/bin/env node
/* ADS 360 PRO · Control de calidad antes de publicar
   Se ejecuta en GitHub Actions en cada cambio y bloquea la publicación si algo falla.
   1. Ninguna clave secreta en el código (sb_secret_, service_role).
   2. La misma versión en index.html, service-worker.js y version.json.
   3. Novedades de la versión en español y francés.
   4. JSON válidos y JavaScript sin errores de sintaxis.
   5. Todos los archivos que guarda el modo sin conexión existen.
   Uso: node scripts/check.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let fails = 0;
const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fails++; };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// 1. Claves secretas
const SKIP_DIRS = new Set(['.git', 'node_modules']);
function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (/\.(html|js|json|md|sql|yml|yaml|txt|env|ts)$/i.test(e.name) || e.name.startsWith('.env')) out.push(p);
  }
  return out;
}
const leaks = [];
for (const f of walk(ROOT, [])) {
  const rel = path.relative(ROOT, f);
  if (rel === path.join('scripts', 'check.js')) continue;
  const s = fs.readFileSync(f, 'utf8');
  if (/sb_secret_[A-Za-z0-9_-]{10,}/.test(s)) leaks.push(rel + ': clave sb_secret_');
  for (const m of s.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+/g) || []) {
    try { const p = JSON.parse(Buffer.from(m.split('.')[1], 'base64url').toString()); if (p.role === 'service_role') leaks.push(rel + ': JWT service_role'); } catch (e) {}
  }
  if (/SUPABASE_SERVICE_ROLE_KEY\s*[=:]\s*['"]?[A-Za-z0-9]/.test(s)) leaks.push(rel + ': SUPABASE_SERVICE_ROLE_KEY con valor');
}
ok(!leaks.length, 'Sin claves secretas en el código' + (leaks.length ? ': ' + leaks.join(', ') : ''));

// Configuración pública
const cfgSrc = read('ads360-config.js');
const sandbox = { window: {} };
try { vm.runInNewContext(cfgSrc, sandbox); } catch (e) { ok(false, 'ads360-config.js no se puede ejecutar: ' + e.message); }
const C = sandbox.window.ADS360_CONFIG || {};
ok(/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(C.supabaseUrl || ''), 'supabaseUrl válida: ' + C.supabaseUrl);
ok(/^sb_publishable_/.test(C.supabaseKey || ''), 'supabaseKey es la clave publishable (pública)');
ok(/^https:\/\//.test(C.siteUrl || ''), 'siteUrl definida para las redirecciones de correo: ' + C.siteUrl);

// 2. Versiones
const html = read('index.html'), sw = read('service-worker.js');
let V = {};
try { V = JSON.parse(read('version.json')); ok(true, 'version.json válido'); } catch (e) { ok(false, 'version.json no es JSON válido'); }
const vHtml = (html.match(/var VER='([^']+)'/) || [])[1];
const vSw = (sw.match(/const VERSION = '([^']+)'/) || [])[1];
ok(V.version && V.version === vHtml && V.version === vSw, `Versión coherente (version.json ${V.version} · index.html ${vHtml} · service-worker.js ${vSw})`);
ok(/^\d{4}\.\d+\.\d+$/.test(V.version || ''), 'Formato de versión AAAA.N.N');
ok(html.includes('id="verFoot">' + V.version + '<'), 'Pie de «Más» muestra la versión ' + V.version);
// 3. Novedades
const n = V.notes || {};
ok(Array.isArray(n.es) && n.es.length > 0, 'Novedades en español (' + ((n.es || []).length) + ')');
ok(Array.isArray(n.fr) && n.fr.length > 0, 'Novedades en francés (' + ((n.fr || []).length) + ')');

// 4. JSON y JavaScript
try { JSON.parse(read('manifest.json')); ok(true, 'manifest.json válido'); } catch (e) { ok(false, 'manifest.json no es JSON válido'); }
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
blocks.forEach((b, i) => { try { new vm.Script(b, { filename: 'index.html#script' + i }); ok(true, 'index.html · bloque de script ' + (i + 1) + ' sin errores de sintaxis'); } catch (e) { ok(false, 'index.html · bloque ' + (i + 1) + ': ' + e.message); } });
for (const f of ['service-worker.js', 'i18n.js', 'ads360-config.js']) { try { new vm.Script(read(f), { filename: f }); ok(true, f + ' sin errores de sintaxis'); } catch (e) { ok(false, f + ': ' + e.message); } }

// 5. Archivos del modo sin conexión
const assets = JSON.parse((sw.match(/const ASSETS = (\[[^\]]+\])/) || [])[1] || '[]');
const missing = assets.filter((a) => a !== './' && !fs.existsSync(path.join(ROOT, a)));
ok(assets.length > 5 && !missing.length, 'Archivos sin conexión presentes (' + assets.length + ')' + (missing.length ? ' · faltan: ' + missing.join(', ') : ''));
ok(html.includes('<script src="i18n.js"></script>') && html.includes('<script src="ads360-config.js"></script>'), 'index.html carga la configuración y los idiomas');
ok(fs.existsSync(path.join(ROOT, 'privacidad.html')), 'Política de privacidad publicada');

console.log(fails ? `\n${fails} comprobación(es) fallida(s). No publiques hasta corregirlas.` : '\nTodo correcto.');
process.exit(fails ? 1 : 0);
