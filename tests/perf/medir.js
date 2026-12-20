/* Mide arranque (con conexión y sin conexión) y cambio de pestañas con un historial largo FICTICIO.
   Uso: node tests/perf/medir.js http://localhost:PUERTO/ [rondas]
   CPU ralentizada x4 (Android de gama media). Las conexiones a Supabase se bloquean: no toca producción. */
const {chromium,devices}=require('playwright');const URL0=process.argv[2]||'http://localhost:8090/',N=+process.argv[3]||7;
const D=require('./datos-ficticios.js')();const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Pixel 7']});
 await ctx.route(/supabase\.co/,r=>r.abort());
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(URL0);await pg.evaluate(d=>{localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify({name:'Prueba',nameSet:true}))},D);
 await pg.reload();await pg.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,null,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(1500);
 const cdp=await ctx.newCDPSession(pg);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await cdp.send('Performance.enable');const scr=async()=>{const m=(await cdp.send('Performance.getMetrics')).metrics;return 1000*m.find(x=>x.name==='ScriptDuration').value};
 const ready=async()=>{await pg.waitForFunction(()=>window.ADS360_core&&document.querySelector('#v-inicio .hero h1, .hero h1')&&document.querySelector('.hero h1').textContent.trim().length>0,null,{polling:'raf',timeout:60000});return pg.evaluate(()=>performance.now())};
 async function starts(){const t=[],lt=[];for(let i=0;i<N;i++){const s0=await scr();await pg.reload({waitUntil:'commit'});t.push(await ready());await pg.waitForTimeout(300);lt.push(await scr()-s0);await pg.waitForTimeout(400)}return{ms:med(t),tbt:med(lt)}}
 const online=await starts();
 const ok=await pg.evaluate(()=>ADS360_core.getReal().jor.length);
 await ctx.setOffline(true);const offline=await starts();await ctx.setOffline(false);
 const tabs=['inicio','jornada','partes','finanzas'],T={};tabs.forEach(t=>T[t]=[]);
 for(let i=0;i<N;i++)for(const t of tabs){T[t].push(await pg.evaluate(async tab=>{const btn=document.querySelector('#tabs [data-tab="'+tab+'"]');const s=performance.now();btn.click();await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return performance.now()-s},t))}
 const res={version:await pg.evaluate(()=>window.ADS360_core&&document.getElementById('verFoot')?document.getElementById('verFoot').textContent:''),jornadas:ok,arranque_con_conexion_ms:Math.round(online.ms),arranque_sin_conexion_ms:Math.round(offline.ms)};
 tabs.forEach(t=>res['pestaña_'+t+'_ms']=Math.round(med(T[t])));res.errores=errs.length;console.log(JSON.stringify(res));await b.close()})().catch(e=>{console.error(e);process.exit(2)});
