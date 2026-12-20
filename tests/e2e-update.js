const {chromium}=require('playwright');const APP='http://localhost:8090/';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
const V=v=>fetch(APP+'__version',{method:'POST',body:v?JSON.stringify({version:v,date:'2027-01-10',notes:{es:['Novedad de prueba ES'],fr:['Nouveauté de test FR']}}):''});
(async()=>{await V(null);const b=await chromium.launch();const ctx=await b.newContext();
 await ctx.addInitScript(()=>{localStorage.setItem('ads360-sb-config',JSON.stringify({url:'http://127.0.0.1:8091',key:'k'}));localStorage.setItem('ads360-pwa-welcome','1')});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(APP);await pg.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000}).catch(()=>{});await pg.reload();await pg.waitForTimeout(1500);
 ok(await pg.evaluate(()=>!!navigator.serviceWorker.controller),'service worker activo (funciona sin conexión)');
 // offline launch
 await ctx.setOffline(true);await pg.reload();await pg.waitForTimeout(1200);ok(/Hola/.test(await pg.textContent('.hero h1')),'la app abre sin conexión');await ctx.setOffline(false);
 // datos + sesión
 await pg.evaluate(()=>ADS360_core.go('cuenta'));await pg.fill('#acEmail','a@test.es');await pg.fill('#acPw','secreto123');await pg.click('#acGo');await pg.waitForTimeout(2000);
 await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.jor.push({id:'jU',sd:'2026-12-19',st:'06:00',ed:'',et:'',active:true,seg:[],live:{type:'cond',sd:'2026-12-19',st:'06:00'}});c.setReal(R);c.go('inicio')});
 ok(await pg.evaluate(()=>ADS360_core.activeJ()),'jornada activa en curso');
 await V('2027.4.1');await fetch(APP+'__swbump');
 await pg.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await pg.waitForTimeout(4000);
 ok(await pg.isHidden('#updBar'),'con jornada activa NO aparece el aviso automático');
 await pg.evaluate(()=>{window.__sinRecarga=1});await pg.click('#pwaUpd',{force:true}).catch(()=>{});await pg.evaluate(()=>{document.getElementById('pwaUpd').click()});await pg.waitForTimeout(3000);
 ok(await pg.evaluate(()=>document.getElementById('updGo').hidden),'búsqueda manual con jornada activa: el botón «Actualizar» no se ofrece');
 await pg.evaluate(()=>{document.getElementById('updGo').click();document.getElementById('updDlgGo').click()});await pg.waitForTimeout(6000);
 ok(await pg.evaluate(()=>window.__sinRecarga===1&&!!ADS360_core.activeJ()),'aunque se fuerce «Actualizar», la app no se recarga y la jornada sigue activa');
 await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));const J=R.jor.find(j=>j.id==='jU');J.ed='2026-12-19';J.et='07:00';J.active=false;J.live=null;c.setReal(R)});
 await pg.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await pg.waitForTimeout(3000);
 ok(await pg.isVisible('#updBar'),'jornada terminada → aparece el aviso: '+(await pg.textContent('#updTit')));
 await pg.click('#updNews');ok((await pg.textContent('#updDlgL')).includes('Novedad de prueba ES'),'«Ver novedades» muestra la lista de cambios');
 const before=await pg.evaluate(()=>({n:ADS360_core.getReal().jor.length,auth:!!localStorage.getItem('ads360-auth')}));
 await Promise.all([pg.waitForNavigation({timeout:20000}).catch(()=>null),pg.click('#updDlgGo')]);await pg.waitForTimeout(2500);
 const sw=await pg.evaluate(()=>caches.keys());ok(sw.some(k=>k==='ads360-pro-2027.4.1'),'nueva versión instalada (caché '+sw.join(',')+')');
 const after=await pg.evaluate(()=>({n:ADS360_core.getReal().jor.length,auth:!!localStorage.getItem('ads360-auth')}));
 ok(after.n===before.n&&after.auth,'registros ('+after.n+') y sesión conservados tras actualizar');
 ok(!errs.length,'sin errores JS: '+errs.join('|'));await V(null);await b.close();console.log(fails?'FALLOS '+fails:'TODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
