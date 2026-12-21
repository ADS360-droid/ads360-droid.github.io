/* 2027.3.6 · Colores del aro de la pausa en Inicio · DATOS FICTICIOS.
   Pausa que empieza a las 10:00 tras 4 h de conducción (objetivo aplicable: 45 min, según live()).
   Momentos: 39:59 (azul) · 40:00 (ámbar) · 44:59 (ámbar) · 45:00 (verde) · 52:00 (verde) · sin datos (gris).
   Uso: node tests/e2e-pausa-colores.js [url] [carpeta-capturas]   (IDIOMA=fr para francés) */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/',OUT=process.argv[3]||'';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
const T=s=>String(s||'').replace(/\s+/g,' ').trim();
const FR=process.env.IDIOMA==='fr';
function jor(o){o=o||{};const plan=o.plan?{plan:o.plan,note:'Pausa de '+o.plan+' min'}:{};return[{id:'jP',sd:'2026-12-21',st:'06:00',ed:'',et:'',plate:'1234 FIC',km0:400000,from:'Sevilla',to:'',prev:'si',active:true,
  seg:o.gap?[{id:'c1',type:'cond',sd:'2026-12-21',st:'06:00',ed:'2026-12-21',et:'09:30'}]:[{id:'c1',type:'cond',sd:'2026-12-21',st:'06:00',ed:'2026-12-21',et:'10:00'}],
  tray:[{id:'y1',from:'Sevilla',to:'Madrid',sal:'2026-12-21T06:00',km0:400000}],
  live:Object.assign({type:'pausa',sd:'2026-12-21',st:'10:00'},plan)}]}
async function abrir(b,w,t,j){const ctx=await b.newContext({viewport:{width:w,height:w===360?740:844},deviceScaleFactor:OUT?2:1,serviceWorkers:'block'});await ctx.route(/supabase\.co/,r=>r.abort());
  await ctx.addInitScript(([j,l])=>{localStorage.setItem('ads360-pwa-welcome','1');const c=JSON.parse(localStorage.getItem('ads360-config-v3')||'{}');c.theme='dark';if(l)c.lang='fr';localStorage.setItem('ads360-config-v3',JSON.stringify(c));
    if(!localStorage.getItem('ads360-tacografo-v1'))localStorage.setItem('ads360-tacografo-v1',JSON.stringify({jor:j,free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{}}))},[j,FR]);
  /* El reloj se detiene en el segundo exacto: si siguiera corriendo mientras carga la página, 10:39:59 pasaría a 10:40 */
  const at=new Date('2026-12-21T'+t+'+01:00');await ctx.clock.install({time:new Date(at.getTime()-60000)});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));
  /* ANCHA=1: letras un 6 % más anchas, como con las fuentes de otros sistemas (margen para el móvil real) */
  if(process.env.ANCHA)await pg.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='body *{letter-spacing:.06em!important}';document.head.appendChild(st)})});
  await pg.clock.pauseAt(at);await pg.goto(APP);await pg.waitForTimeout(800);
  const real=await pg.evaluate(()=>new Date().toISOString());if(real!==at.toISOString())console.log('  (reloj en '+real+')');return{ctx,pg}}
const estado=pg=>pg.evaluate(()=>{const b=document.querySelector('#heroBox .pbx');const prg=b&&b.querySelector('.pring .prg');const L=ADS360_test.live();
  return{cls:b?b.className:'',txt:b?b.innerText:'',stroke:prg?getComputedStyle(prg).stroke:'',dash:prg?prg.getAttribute('stroke-dasharray'):'',pend:L.pend,reset:!!L.resetByCurrent,block:L.r.liveState.block,need:L.r.liveState.split1?30:45}});
const C={b:'rgb(92, 200, 255)',a:'rgb(245, 181, 50)',g:'rgb(46, 229, 122)'};
const CASOS=FR?[
  ['10:39:59','b','39 min',/Pause en cours/,/Encore 6 min/],
  ['10:40:00','a','40 min',/Presque terminée/,/Encore 5 min/],
  ['10:44:59','a','44 min',/Presque terminée/,/Encore 1 min/],
  ['10:45:00','g','45 min',/Objectif atteint/,/45 min atteints à 10:45/],
  ['10:52:00','g','52 min',/Objectif atteint/,/45 min atteints à 10:45/]]:[
  ['10:39:59','b','39 min',/Pausa en curso/,/Faltan 6 min/],
  ['10:40:00','a','40 min',/Casi lista/,/Faltan 5 min/],
  ['10:44:59','a','44 min',/Casi lista/,/Faltan 1 min/],
  ['10:45:00','g','45 min',/Objetivo alcanzado/,/45 min alcanzados a las 10:45/],
  ['10:52:00','g','52 min',/Objetivo alcanzado/,/45 min alcanzados a las 10:45/]];
(async()=>{const b=await chromium.launch();
 for(const w of [360,390]){console.log('\n== '+w+' px'+(FR?' · francés':'')+(w===360?' · pausa iniciada con «Pausa 45 min»':' · pausa sin duración elegida'));
  for(const [t,col,mins,rx1,rx2] of CASOS){const {ctx,pg}=await abrir(b,w,t,jor(w===360?{plan:45}:{}));const e=await estado(pg);const tx=T(e.txt);
   console.log(' '+t.slice(3)+' de pausa → '+({b:'azul',a:'ámbar',g:'verde'})[col]);
   ok(e.cls.includes('pz-'+col)&&e.stroke===C[col],'color del aro: '+({b:'azul',a:'ámbar',g:'verde'})[col]+' ('+e.stroke+')');
   ok(rx1.test(tx)&&!!(await pg.$('#heroBox .pzst svg')),'texto e icono del estado: '+rx1.source);
   ok(tx.includes(mins),'contador con el tiempo real de pausa: '+mins);
   ok(rx2.test(tx),'debajo: '+rx2.source.replace(/\\/g,''));
   ok((col==='g')===e.reset&&e.need===45,'mismo resultado que el cálculo de la app (objetivo '+e.need+' min, cumplido='+e.reset+', bloque '+e.block.toFixed(2)+' min)');
   if(col==='g'){const d=e.dash.split(' ').map(Number);ok(Math.abs(d[0]-d[1])<0.01,'aro completo');ok(FR?/pas toute la journée/.test(tx):/Confirma solo esta pausa, no toda la jornada/.test(tx),'aclara que solo confirma esta pausa, no la jornada')}
   else ok(/Inicio de la pausa · 10:00|Début de la pause · 10:00/.test(tx),'inicio de la pausa: 10:00');
   ok(!/error|incumpl/i.test(tx),'no lo presenta como error');
   const q=await pg.$$eval('#heroBox .qx3 button',x=>x.map(y=>{const r=y.getBoundingClientRect();return{t:y.innerText.trim(),top:r.top,b:r.bottom,h:r.height}}));
   ok(q.length===3&&q.every(x=>Math.abs(x.top-q[0].top)<1&&x.h>=44)&&q.map(x=>x.t).join('·')===(FR?'Activité·Arrivée·Terminer':'Actividad·Llegada·Finalizar'),'los tres botones en una fila: '+q.map(x=>x.t).join(' · '));
   const nav=await pg.evaluate(()=>{const n=document.querySelector('#tabs,nav');return n?n.getBoundingClientRect().top:innerHeight});ok(q.every(x=>x.b<=nav),'se ven sin bajar la pantalla ('+w+'×'+(w===360?740:844)+', sobran '+Math.round(nav-Math.max(...q.map(x=>x.b)))+' px)');
   const ov=await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(ov<=0,'nada se sale por la derecha');
   if(OUT){await pg.addStyleTag({content:'#splash{display:none!important}'});await pg.waitForTimeout(100)}if(OUT)await pg.screenshot({path:OUT+'/'+w+'-'+t.replace(/:/g,'')+(FR?'-fr':'')+'.png'});
   ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close()}
  // Sin datos: hueco sin clasificar antes de la pausa → no se puede calcular
  {const {ctx,pg}=await abrir(b,w,'10:30:00',jor({gap:true}));const e=await estado(pg);const tx=T(e.txt);
   console.log(' sin datos (30 min sin clasificar antes de la pausa) → gris');
   ok(e.pend&&e.cls.includes('pz-n')&&!(await pg.$('#heroBox .pring .prg')),'gris, sin progreso dibujado (la app tampoco puede calcularlo)');
   ok((FR?/Calcul impossible/:/No se puede calcular/).test(tx)&&!!(await pg.$('#heroBox .pzst svg')),'texto e icono: «No se puede calcular»');
   ok((FR?/Ce qui manque/:/Qué falta:/).test(tx),'explica qué dato falta');
   if(FR)ok(/Il y a 30 min non classés/.test(tx)&&!/sin clasificar|desde la última/.test(tx),'la explicación también sale en francés');
   ok(!/alcanzados a las|Faltan|atteints à|Encore|Objetivo:|Objectif :/.test(tx),'no inventa ninguna hora ni cuenta atrás');
   ok(tx.includes('30 min'),'sigue mostrando el tiempo real de pausa (30 min)');
   {const q=await pg.$$eval('#heroBox .qx3 button',x=>x.map(y=>y.getBoundingClientRect().bottom));const nav=await pg.evaluate(()=>{const n=document.querySelector('#tabs,nav');return n?n.getBoundingClientRect().top:innerHeight});ok(q.length===3&&q.every(v=>v<=nav),'los tres botones se ven sin bajar la pantalla también en gris (sobran '+Math.round(nav-Math.max(...q))+' px)')}
   if(OUT){await pg.addStyleTag({content:'#splash{display:none!important}'});await pg.waitForTimeout(100)}if(OUT)await pg.screenshot({path:OUT+'/'+w+'-sin-datos'+(FR?'-fr':'')+'.png'});
   ok(!pg.errs.length,'sin errores JS');await ctx.close()}}

 console.log('\n== Cambio en directo y botón «Finalizar»');
 {const {ctx,pg}=await abrir(b,390,'10:39:58',jor());ok((await estado(pg)).cls.includes('pz-b'),'10:39:58 azul');
  await pg.clock.resume();await pg.clock.fastForward(3000);await pg.waitForTimeout(1500);ok((await estado(pg)).cls.includes('pz-a'),'sin recargar, a las 10:40:01 pasa a ámbar');
  await pg.clock.fastForward('05:00');await pg.waitForTimeout(1500);ok((await estado(pg)).cls.includes('pz-g'),'sin recargar, a las 10:45:01 pasa a verde');
  const antes=await pg.evaluate(()=>localStorage.getItem('ads360-tacografo-v1'));
  await pg.click('#heroBox .qx3 [data-finish]');await pg.waitForTimeout(300);
  ok(await pg.isVisible('#fKmCard')&&await pg.isVisible('#sF button[type=submit]'),'«Finalizar» abre el cierre actual para revisar y confirmar');
  ok(await pg.evaluate(()=>localStorage.getItem('ads360-tacografo-v1'))===antes,'abrir el cierre no guarda nada hasta confirmar');
  ok(!pg.errs.length,'sin errores JS');await ctx.close()}
 await b.close();console.log(fails?'\n✘ '+fails+' fallo(s)':'\nTODO CORRECTO');process.exit(fails?1:0)})();
