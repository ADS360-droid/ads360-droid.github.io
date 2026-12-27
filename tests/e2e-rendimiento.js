/* 2027.3.12 · Finanzas con un historial largo INVENTADO: mismas cifras, sin repetir el cálculo de los viajes, e interruptores con nombre.
   Uso: node tests/e2e-rendimiento.js [http://localhost:8090/] */
const {chromium}=require('playwright');const URL0=process.argv[2]||'http://localhost:8090/';const D=require('./perf/datos-ficticios.js')();
let bad=0;const ok=(c,t)=>{console.log((c?'✔ ':'✘ ')+t);if(!c)bad++};
(async()=>{const b=await chromium.launch();
for(const L of ['es','fr']){const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',locale:L==='fr'?'fr-FR':'es-ES'});await c.route(/supabase\.co/,r=>r.abort());
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.clock.install({time:new Date('2026-12-18T20:00:00+01:00')});
 await p.addInitScript(([d,L])=>{if(!localStorage.getItem('ads360-tacografo-v1')){localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify({name:'Prueba',nameSet:true,lang:L}))}},[D,L]);
 await p.goto(URL0);await p.waitForFunction(()=>window.ADS360_core);
 await p.evaluate(()=>{window.__orden=0;const o=Array.prototype.sort;Array.prototype.sort=function(){if(this.length>200)window.__orden++;return o.apply(this,arguments)}});
 await p.evaluate(()=>ADS360_core.go('finanzas'));await p.waitForTimeout(300);
 const r=await p.evaluate(()=>({n:window.__orden,t:[...document.querySelectorAll('#fExtra .fb')].map(e=>e.title)}));
 // Cada mes del gráfico anual, comprobado contra la suma directa de los movimientos inventados
 const num=s=>[...s.matchAll(/-?[\d.\s\u00a0\u202f]*\d,\d{2}/g)].map(m=>Math.round(parseFloat(m[0].replace(/[.\s\u00a0\u202f]/g,'').replace(',','.'))*100));
 let igual=r.t.length===12;for(let m=1;m<=12;m++){const k='2026-'+String(m).padStart(2,'0'),s=t=>D.fin.filter(f=>f.d.startsWith(k)&&f.kind===t).reduce((a,f)=>a+f.amt,0),v=num(r.t[m-1]||'');if(v[0]!==s('in')||v[1]!==s('out')){igual=false;console.log('  ',k,r.t[m-1],s('in'),s('out'))}}
 ok(igual,L+' · los 12 meses del gráfico suman lo mismo que los movimientos');
 console.log('   ordenaciones de listas largas al abrir Finanzas:',r.n);ok(r.n<=8,L+' · Finanzas no recalcula todos los viajes en cada mes');
 await p.evaluate(()=>ADS360_core.go('ajustes'));await p.waitForTimeout(300);
 const n=await p.evaluate(()=>['cVoice','cSound','cVib'].map(i=>document.getElementById(i).getAttribute('aria-label')));
 ok(JSON.stringify(n)===JSON.stringify(L==='fr'?['Messages vocaux en espagnol','Son','Vibration']:['Mensajes de voz en español','Sonido','Vibración']),L+' · interruptores con nombre: '+n.join(', '));
 ok(!errs.length,L+' · sin errores de JavaScript '+errs.slice(0,2).join(' | '));await c.close()}
await b.close();console.log(bad?'FALLOS '+bad:'TODO CORRECTO');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
