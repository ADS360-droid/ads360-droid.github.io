// ADS 360 PRO · Comprobaciones antes de publicar (se ejecuta en GitHub Actions, sin dependencias)
const fs = require('fs'), vm = require('vm');
let fallos = 0;
const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fallos++; };
const leer = f => fs.readFileSync(f, 'utf8');
// 1. Sintaxis de todos los scripts
for (const f of ['service-worker.js', 'ads360-config.js']) {
  try { new vm.Script(leer(f), { filename: f }); ok(true, 'Sintaxis correcta: ' + f); } catch (e) { ok(false, 'Error de sintaxis en ' + f + ': ' + e.message); }
}
const html = leer('index.html');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((s, i) => { try { new vm.Script(s, { filename: 'index.html#script' + i }); } catch (e) { ok(false, 'Error de sintaxis en index.html (script ' + i + '): ' + e.message); } });
ok(scripts.length >= 1, 'index.html contiene ' + scripts.length + ' bloques de código');
// 2. JSON válidos
for (const f of ['manifest.json', 'version.json'].filter(f => fs.existsSync(f))) { try { JSON.parse(leer(f)); ok(true, 'JSON válido: ' + f); } catch (e) { ok(false, 'JSON no válido: ' + f); } }
// 3. Versiones coherentes
const vHtml = (html.match(/window\.ADS360_VERSION="([^"]+)"/) || [])[1];
const vSw = (leer('service-worker.js').match(/const VERSION = '([^']+)'/) || [])[1];
const vJson = fs.existsSync('version.json') ? JSON.parse(leer('version.json')).version : null;
if (vHtml && vJson) ok(vHtml === vSw && vSw === vJson, `Versiones coherentes (index ${vHtml}, service worker ${vSw}, version.json ${vJson})`);
else ok(!!vSw, 'El service worker tiene número de versión (' + vSw + ')');
// 4. Ninguna clave secreta en archivos públicos
const publicos = fs.readdirSync('.').filter(f => /\.(html|js|json)$/.test(f));
for (const f of publicos) {
  const t = leer(f);
  ok(!/sb_secret_[A-Za-z0-9_-]{8,}/.test(t), 'Sin clave secreta sb_secret_ en ' + f);
  const jwts = t.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+/g) || [];
  const sr = jwts.some(j => { try { return JSON.parse(Buffer.from(j.split('.')[1], 'base64').toString()).role === 'service_role'; } catch (e) { return false; } });
  ok(!sr, 'Sin clave service_role en ' + f);
}
// 5. Archivos imprescindibles
for (const f of ['index.html', 'manifest.json', 'service-worker.js', 'icon-192.png', 'icon-512.png'])
  ok(fs.existsSync(f), 'Existe ' + f);
console.log(fallos ? `\n${fallos} comprobación(es) fallida(s). No publiques esta versión.` : '\nTodo correcto.');
process.exit(fallos ? 1 : 0);
