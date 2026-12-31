// Ejecutar con bash tests/revision-2027.3.23/revisar.sh. Solo el simulador local.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const APP = 'http://localhost:8390/',
  API = 'http://localhost:8391',
  K = 'ads360-tacografo-v1';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const filas = async (id) =>
  (await (await fetch(API + '/__state')).json()).rows
    .filter((r) => r.rid === id)
    .map((r) => ({ amt: r.data?.amt, deleted: r.deleted }));
const fallos = [];
async function prueba(nombre, fn) {
  const c = await b.newContext({ serviceWorkers: 'block', locale: 'es-ES' });
  try {
    await c.route('**/*', (r) =>
      [APP.slice(0, -1), API].includes(new URL(r.request().url()).origin) ? r.continue() : r.abort(),
    );
    await c.addInitScript(
      ({ API, K }) => {
        if (location.origin !== 'http://localhost:8390') return;
        localStorage.setItem('ads360-pwa-welcome', '1');
        sessionStorage.setItem('ads360-splash', '1');
        localStorage.setItem('ads360-sb-config', JSON.stringify({ url: API, key: 'sb_publishable_test' }));
        const put = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (this === localStorage && sessionStorage.bloqueo && (k === K || k.startsWith(K + '~'))) {
            window.rechazos = (window.rechazos || 0) + 1;
            throw new DOMException('Cuota ficticia', 'QuotaExceededError');
          }
          return put.call(this, k, v);
        };
      },
      { API, K },
    );
    const p = await c.newPage();
    p.setDefaultTimeout(12000);
    c.on('weberror', (e) => fallos.push(nombre + ' JS ' + e.error().message));
    await abre(p);
    await fn(p, c);
    console.log('OK', nombre);
  } catch (e) {
    fallos.push(nombre);
    console.error('FALLO', nombre, e.stack);
  } finally {
    await c.close();
  }
}
async function abre(p) {
  await p.goto(APP);
  await p.waitForFunction(() => window.ADS360_core);
  await p.evaluate(() => ADS360_core.listo);
}
const pon = (p, amt, id = 'ficticio') =>
  p.evaluate(
    ([amt, id]) => {
      const x = structuredClone(ADS360_core.getReal());
      x.fin = [{ id, kind: 'out', d: '2026-12-29', cat: 'cafe', amt, note: 'Ficticio' }];
      return ADS360_core.setReal(x);
    },
    [amt, id],
  );
const estado = (p) =>
  p.evaluate(() => ({
    datos: ADS360_core.getReal().fin.map((x) => x.amt),
    alDia: ADS360_core.alDia(),
    falta: ADS360_core.falta(),
    rechazos: window.rechazos || 0,
    aviso: document.querySelector('#toast.on #tMsg')?.textContent || '',
  }));
async function confirma(p, n) {
  await p.waitForFunction(
    ([k, n]) =>
      JSON.parse(localStorage.getItem(k) || '{}').fin?.[0]?.amt === n &&
      !Object.keys(localStorage).some((x) => x.startsWith(k + '~')),
    [K, n],
  );
}
async function retrocede(p) {
  await p.goto(APP + 'version.json');
  await p.evaluate((k) => {
    localStorage.removeItem(k);
    sessionStorage.bloqueo = '1';
  }, K);
  await abre(p);
  await espera(250);
  const s = await estado(p);
  console.log('Al recuperar', s);
  assert(s.rechazos > 0);
  return s;
}
async function llenar(p) {
  await p.goto(APP + 'version.json');
  const caracteres = await p.evaluate((k) => {
    localStorage.removeItem(k);
    // Rellenar solo el origen efímero del navegador. La inyección de errores está desactivada.
    let lo = 0,
      hi = 8 * 1024 * 1024;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      try {
        localStorage.setItem('relleno', 'x'.repeat(mid));
        lo = mid;
      } catch (e) {
        if (e.name !== 'QuotaExceededError') throw e;
        hi = mid;
      }
    }
    return lo;
  }, K);
  assert(caracteres > 0 && caracteres < 8 * 1024 * 1024 - 1);
  await abre(p);
  const s = await estado(p);
  console.log('Cuota nativa (caracteres)', caracteres, s);
  assert.equal(s.rechazos, 0);
  return s;
}
let b;
(async () => {
  b = await chromium.launch();
  try {
    for (const horas of [6, -6])
      await prueba('Dos cierres antes de consolidar, salto ' + horas + ' h', async (p, c) => {
        await p.close();
        const control = await c.newPage();
        await control.goto(APP + 'version.json');
        await control.evaluate(
          (k) =>
            new Promise((ok) =>
              navigator.locks.request(
                'ads360:' + k,
                () =>
                  new Promise((r) => {
                    window.soltar = r;
                    ok();
                  }),
              ),
            ),
          K,
        );
        const mensajes = [];
        for (const [tipo, salto] of [
          ['libre', 0],
          ['vacaciones', horas],
        ]) {
          await c.clock.setFixedTime(new Date(Date.UTC(2026, 11, 15, 12) + salto * 3600000));
          const q = await c.newPage();
          await q.goto(APP);
          await q.waitForFunction(() => window.ADS360_core);
          await q.evaluate((tipo) => {
            ADS360_core.go('calendario');
            for (const s of [
              '.modes [data-h=mes]',
              '.cal [data-day="2026-12-15"]',
              '[data-freepick="2026-12-15"]',
              '[data-freeset="' + tipo + '"]',
            ])
              document.querySelector(s).click();
          }, tipo);
          await q.waitForFunction(() => document.querySelector('#tMsg').textContent.includes('confirmad'));
          mensajes.push(await q.innerText('#tMsg'));
          assert.equal(await q.evaluate(() => ADS360_core.getReal().free['2026-12-15']), tipo);
          await q.close();
          // Dos cierres simulados: solo sobrevive la anotación confirmada en IndexedDB.
          await control.evaluate(
            (k) =>
              Object.keys(localStorage)
                .filter((q) => q.startsWith(k + '~'))
                .forEach((q) => localStorage.removeItem(q)),
            K,
          );
        }
        await control.evaluate(() => window.soltar());
        const v = await c.newPage();
        await abre(v);
        const final = await v.evaluate(() => ADS360_core.getReal().free['2026-12-15']);
        console.log({ horas, mensajes, final });
        assert.equal(final, 'vacaciones');
      });
    await prueba('Reloj inverso y recuperación de cuota', async (p, c) => {
      await c.clock.setFixedTime(new Date('2027-01-03T12:00Z'));
      assert(await pon(p, 9));
      await confirma(p, 9);
      await c.clock.setFixedTime(new Date('2026-12-29T12:00Z'));
      await p.evaluate(() => (sessionStorage.bloqueo = '1'));
      assert.equal(await pon(p, 12), false);
      assert((await estado(p)).falta);
      await p.evaluate(() => sessionStorage.removeItem('bloqueo'));
      await confirma(p, 12);
      await abre(p);
      assert.deepEqual((await estado(p)).datos, [12]);
    });
    await prueba('Copia válida que no cabe al abrir', async (p) => {
      assert(await pon(p, 11));
      await confirma(p, 11);
      const s = await retrocede(p);
      await p.evaluate(() => sessionStorage.removeItem('bloqueo'));
      await espera(3800);
      console.log('Tras liberar', await estado(p));
      assert(!s.alDia || s.datos.includes(11), 'Se permite comparar un historial vacío con la nube');
      assert.deepEqual((await estado(p)).datos, [11]);
    });
    await prueba('Importación fallida con un único gasto pendiente', async (p) => {
      assert(await pon(p, 100));
      await confirma(p, 100);
      await p.evaluate(() => (sessionStorage.bloqueo = '1'));
      assert.equal(await pon(p, 500), false);
      assert((await estado(p)).falta);
      await p.evaluate(() => {
        document.querySelector('#tCopy').value = JSON.stringify({ jor: [], free: {}, fin: [] });
        document.querySelector('#bPaste').click();
        document.querySelector('#cOk').click();
      });
      await espera(100);
      const tras = await estado(p);
      console.log('Importación rechazada', tras);
      await p.evaluate(() => sessionStorage.removeItem('bloqueo'));
      await espera(3900);
      await abre(p);
      const final = await estado(p);
      console.log('Tras reabrir', final);
      assert.deepEqual(final.datos, [500], 'El cambio pendiente no se reintentó');
    });
    for (const n of [59, 60])
      await prueba('Reapertura antes de recuperar, ' + n + ' ventanas previas', async (p, c) => {
        // Semilla equivalente a n ventanas ya consolidadas. La aplicación genera la siguiente y compacta ap.
        await p.goto(APP + 'version.json');
        await p.evaluate(
          ([k, n]) => {
            const ap = Object.fromEntries(Array.from({ length: n }, (_, i) => ['w' + i, i + 1]));
            localStorage[k] = JSON.stringify({ jor: [], free: {}, fin: [], _: { n, ap, sq: n, bd: 1 } });
          },
          [K, n],
        );
        await abre(p);
        assert(await pon(p, 900));
        await confirma(p, 900);
        const control = await c.newPage();
        await control.goto(APP + 'version.json');
        await p.close();
        const pm = await control.evaluate(async (k) => {
          // Antes se leía _.pm. Ese campo era la causa del defecto 3 y ya no existe: se comprueba el recorte.
          const previo = Object.keys(JSON.parse(localStorage[k])._.ap).length;
          localStorage.removeItem(k);
          await new Promise((ok) =>
            navigator.locks.request(
              'ads360:' + k,
              () =>
                new Promise((r) => {
                  window.soltar = r;
                  ok();
                }),
            ),
          );
          return previo;
        }, K);
        assert.equal(pm, 60); // 59 + 1 sin recorte; 60 + 1 recortadas a 60
        await c.clock.setFixedTime(new Date('2026-12-29T12:00Z'));
        const q = await c.newPage();
        await q.goto(APP);
        await q.waitForFunction(() => window.ADS360_core);
        await q.evaluate(() => {
          ADS360_core.go('calendario');
          for (const s of [
            '.modes [data-h=mes]',
            '.cal [data-day="2026-12-29"]',
            '[data-freepick="2026-12-29"]',
            '[data-freeset="libre"]',
          ])
            document.querySelector(s).click();
        });
        await q.waitForFunction(() => document.querySelector('#tMsg').textContent.includes('confirmad'));
        const msg = await q.innerText('#tMsg');
        await control.evaluate(() => window.soltar());
        await q.evaluate(() => ADS360_core.listo);
        await abre(q);
        const marca = await q.evaluate(() => ADS360_core.getReal().free['2026-12-29']);
        console.log({ pm, msg, marca });
        assert.deepEqual((await estado(q)).datos, [900]);
        assert.equal(marca, 'libre');
      });
    await prueba('Cuota nativa de Chromium al recuperar IndexedDB', async (p) => {
      assert(await pon(p, 700));
      await confirma(p, 700);
      const s = await llenar(p);
      await p.evaluate(() => localStorage.removeItem('relleno'));
      await abre(p);
      assert.deepEqual((await estado(p)).datos, [700], 'No se recuperó la copia de control');
      assert(!s.alDia || s.datos.includes(700), 'Se considera válido un vacío con cuota real');
    });
    await prueba('Barra de actualización visible y jornada sin espacio', async (p) => {
      await p.route('**/version.json?*', (r) =>
        r.fulfill({ json: { version: '2027.3.99', notes: { es: ['Prueba'] } } }),
      );
      await p.evaluate(() => document.querySelector('#pwaUpd').click());
      await p.locator('#updDlgX').click();
      assert(await p.locator('#updGo').isVisible());
      const guardado = await p.evaluate(() => {
        sessionStorage.bloqueo = '1';
        const x = structuredClone(ADS360_core.getReal());
        x.jor.push({
          id: 'j-ficticia',
          sd: '2026-12-29',
          st: '06:00',
          ed: '',
          et: '',
          active: true,
          prev: 'si',
          seg: [],
        });
        return ADS360_core.setReal(x);
      });
      assert.equal(guardado, false);
      await p.waitForFunction(() => document.querySelector('#tMsg').textContent.includes('no tiene sitio'));
      await p.locator('#updGo').click({ timeout: 3000 });
      const s = await estado(p);
      console.log('Pulsación visible', s);
      assert(s.falta);
      assert.doesNotMatch(s.aviso, /registros están guardados/);
    });
    for (const nativa of [false, true])
      await prueba('Servidor simulado, cuota ' + (nativa ? 'nativa' : 'inyectada'), async (p) => {
        const id = nativa ? 'nativa' : 'ficticio';
        await p.evaluate(() => ADS360_core.go('cuenta'));
        await p.fill('#acEmail', nativa ? 'tarjetas@test.invalid' : 'calendario@test.invalid');
        await p.fill('#acPw', 'secreto123');
        await p.click('#acGo');
        await p.waitForFunction(() => ADS360_sync.status().init && ADS360_sync.status().k === 'ok');
        assert(await pon(p, 1700, id));
        await confirma(p, 1700);
        await p.evaluate(() => ADS360_sync.sync(true));
        await espera(800);
        const antes = await filas(id);
        console.log('Servidor antes', antes);
        assert.deepEqual(antes, [{ amt: 1700, deleted: false }]);
        if (nativa) await llenar(p);
        else await retrocede(p);
        await p.evaluate(() => ADS360_sync.sync(true));
        await espera(1800);
        const despues = await filas(id);
        console.log('Servidor después', despues);
        assert.deepEqual(despues, antes, 'Cambió el servidor por un fallo de recuperación local');
      });
  } finally {
    await b.close();
  }
  console.log('Fallos:', fallos);
  if (fallos.length) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
