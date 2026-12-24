/* 2027.3.10 · «1 min sin clasificar» · DATOS FICTICIOS (horas y km inventados).
   A) Prevención (360 px, recorriendo la app): iniciar la jornada y elegir la primera actividad al cambiar de minuto
      ya no deja 1 min sin clasificar; con más de 2 min la app avisa y ofrece un botón, pero respeta la hora elegida.
   B) Reparación (390 px): los huecos cortos ya guardados (≤ 5 min) se pueden unir al tramo anterior o al siguiente
      con un toque y «Deshacer». Los huecos largos y el resto de registros no cambian.
   C) Revisión de ChatGPT (24 dic): aviso coherente con la hora elegida, «Unir» con datos desfasados, cambio de hora.
   D) Iniciar jornada y primera actividad en una sola operación.
   Uso: node tests/e2e-sin-clasificar.js [url] [carpeta-capturas]   ·   IDIOMA=fr para comprobar el francés */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/',SH=process.argv[3]||'',FR=process.env.IDIOMA==='fr';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
async function nuevo(b,w,at,data){const ctx=await b.newContext({viewport:{width:w,height:w===360?740:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});await ctx.route(/supabase\.co/,r=>r.abort());
  await ctx.addInitScript(([d,fr])=>{if(localStorage.getItem('ads360-tacografo-v1'))return;localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify(fr?{theme:'dark',lang:'fr'}:{theme:'dark'}));if(d)localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d))},[data||null,FR]);
  await ctx.clock.install({time:new Date('2026-12-21T'+at+'+01:00')});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto(APP);await pg.waitForTimeout(1300);
  pg.at=async t=>{await ctx.clock.setFixedTime(new Date('2026-12-21T'+t+'+01:00'));await pg.waitForTimeout(80)};
  pg.al=async()=>{for(let i=0;i<3;i++){const x=await pg.$('#alertBox.on button');if(!x)break;await x.click().catch(()=>{});await pg.waitForTimeout(100)}};
  return{ctx,pg}}
async function iniciar(pg){await pg.al();await pg.click('[data-start]');await pg.waitForTimeout(150)}
/* Desde la revisión de ChatGPT hay que elegir la primera actividad o «Más tarde»: estos casos prueban el flujo «Más tarde» */
async function confirmarInicio(pg,act){await pg.click('#jAct [data-jact="'+(act||'later')+'"]');await pg.click('#fJ [type=submit]');await pg.waitForTimeout(250);await pg.al()}
async function abrirActividad(pg,q){await pg.al();await pg.evaluate(()=>{const b=document.querySelector('#heroBox [data-qact],[data-qact]');b&&b.click()});await pg.waitForTimeout(200);await pg.click('#qList [data-q="'+q+'"]');await pg.waitForTimeout(200)}
const st=pg=>pg.evaluate(()=>{const L=ADS360_test.live(),r=L.r,J=ADS360_core.getReal().jor.slice(-1)[0];return{unc:r.tot.unc||0,pend:!!L.pend,why:L.why||'',Jst:J.st,live:J.live&&J.live.st,seg:J.seg.map(s=>s.type+' '+s.st+'–'+s.et)}});
const T=s=>s.replace(/\s+/g,' ').trim();
(async()=>{const b=await chromium.launch();
 console.log('A) Prevención al elegir la actividad (360 px)'+(FR?' · francés':''));
 /* A1: la hoja «Iniciar jornada» se abre a las 05:59:40 y se confirma a las 06:00:10 (la hora guardada es 05:59) */
 {const {ctx,pg}=await nuevo(b,360,'05:59:40');await iniciar(pg);await pg.at('06:00:10');await confirmarInicio(pg);await abrirActividad(pg,'cond');
  const hint=T(await pg.innerText('#aGap'));ok((await pg.inputValue('#aSt'))==='05:59','hoja de actividad: propone las 05:59 (inicio de la jornada), no las 06:00');
  ok(FR?/Commence à 05:59, au début de la journée\./.test(hint)&&/aucune minute/.test(hint):/Empieza a las 05:59, al iniciar la jornada\./.test(hint)&&/no quedan minutos sin clasificar/.test(hint),'y lo explica: «'+hint+'»');
  if(SH)await pg.screenshot({path:SH+'/A1-hoja-360'+(FR?'-fr':'')+'.png'});
  await pg.click('#fA [type=submit]');await pg.waitForTimeout(200);await pg.at('06:30:00');const s=await st(pg);
  ok(s.unc===0&&s.live==='05:59'&&s.Jst==='05:59','0 min sin clasificar: jornada 05:59, conducción desde 05:59');
  ok(!/sin clasificar/.test(s.why),'el cálculo de pausas ya no se bloquea por minutos sin clasificar'+(s.why?' (aviso restante, ajeno a esto: «'+s.why+'»)':''));
  ok(!/sin clasificar|non classé/.test(await pg.innerText('#v-inicio')),'Inicio no muestra ningún «sin clasificar»');
  ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close()}
 /* A2: inicio 06:00:20 y el conductor elige la actividad a las 06:01:30 */
 {const {ctx,pg}=await nuevo(b,360,'06:00:20');await iniciar(pg);await confirmarInicio(pg);await pg.at('06:01:30');await abrirActividad(pg,'cond');
  ok((await pg.inputValue('#aSt'))==='06:00','eligiendo 1 min 30 s después: propone las 06:00');
  await pg.click('#fA [type=submit]');await pg.waitForTimeout(200);await pg.at('06:30:00');const s=await st(pg);ok(s.unc===0&&s.live==='06:00','0 min sin clasificar');await ctx.close()}
 /* A3: elige la actividad 3 min después → aviso + botón; si no lo pulsa, se respeta su hora (no se inventa nada) */
 {const {ctx,pg}=await nuevo(b,360,'06:00:00');await iniciar(pg);await confirmarInicio(pg);await pg.at('06:03:10');await abrirActividad(pg,'cond');
  const hint=T(await pg.innerText('#aGap'));ok((await pg.inputValue('#aSt'))==='06:03','con 3 min de diferencia mantiene la hora actual (06:03)');
  ok(FR?/Depuis 06:00 .* 3 min resteront non classés/.test(hint):/Desde las 06:00 \(al iniciar la jornada\) no hay actividad: quedarán 3 min sin clasificar\./.test(hint),'avisa: «'+hint.split(/Empezar|Commencer/)[0].trim()+'»');
  ok(await pg.isVisible('#aGapUse')&&(FR?/Commencer à 06:00/:/Empezar a las 06:00/).test(await pg.innerText('#aGapUse')),'y ofrece el botón «Empezar a las 06:00»');
  if(SH)await pg.screenshot({path:SH+'/A3-aviso-360'+(FR?'-fr':'')+'.png'});
  await pg.click('#fA [type=submit]');await pg.waitForTimeout(200);await pg.at('06:30:00');const s=await st(pg);ok(s.unc===3&&s.live==='06:03','sin pulsar el botón: se guarda su hora y quedan 3 min sin clasificar (decide el conductor)');await ctx.close()}
 {const {ctx,pg}=await nuevo(b,360,'06:00:00');await iniciar(pg);await confirmarInicio(pg);await pg.at('06:03:10');await abrirActividad(pg,'cond');
  await pg.click('#aGapUse');ok((await pg.inputValue('#aSt'))==='06:00','pulsando el botón: la hora pasa a 06:00');
  await pg.click('#fA [type=submit]');await pg.waitForTimeout(200);await pg.at('06:30:00');const s=await st(pg);ok(s.unc===0&&s.live==='06:00','y quedan 0 min sin clasificar');await ctx.close()}
 /* A4: sin actividad en curso tras un tramo (p. ej. quitó la actividad): propone el final del último tramo */
 {const d={jor:[{id:'jA4',sd:'2026-12-21',st:'06:00',ed:'',et:'',km0:100000,plate:'1234ABC',prev:'si',active:true,seg:[{id:'g1',type:'cond',sd:'2026-12-21',st:'06:00',ed:'2026-12-21',et:'08:00'}],live:null}],free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{}};
  const {ctx,pg}=await nuevo(b,360,'08:01:30',d);await abrirActividad(pg,'otros');
  ok((await pg.inputValue('#aSt'))==='08:00'&&(FR?/fin de la dernière période/:/al terminar el último tramo/).test(await pg.innerText('#aGap')),'tras un tramo que acaba a las 08:00: propone las 08:00 «al terminar el último tramo»');await ctx.close()}
 /* A5: el cambio normal de actividad no cambia (ya era continuo) */
 {const {ctx,pg}=await nuevo(b,360,'06:00:00');await iniciar(pg);await confirmarInicio(pg);await abrirActividad(pg,'cond');await pg.click('#fA [type=submit]');await pg.waitForTimeout(200);
  await pg.at('09:59:50');await abrirActividad(pg,'p45');ok(!(await pg.innerText('#aGap')).trim()&&(await pg.inputValue('#aSt'))==='09:59','con una actividad en curso no aparece ningún aviso y la hora es la actual');
  await pg.at('10:00:05');await pg.click('#fA [type=submit]');await pg.waitForTimeout(200);await pg.at('10:20:00');const s=await st(pg);ok(s.unc===0&&s.seg[0]==='cond 06:00–09:59'&&s.live==='09:59','cambio Conducción → Pausa: continuo, 0 min sin clasificar');await ctx.close()}

 console.log('\nB) Reparación de huecos ya guardados (390 px)'+(FR?' · francés':''));
 const seg=[{id:'c1',type:'cond',sd:'2026-12-21',st:'06:01',ed:'2026-12-21',et:'09:00'},{id:'p1',type:'pausa',sd:'2026-12-21',st:'09:01',ed:'2026-12-21',et:'09:45'},{id:'c2',type:'cond',sd:'2026-12-21',st:'09:57',ed:'2026-12-21',et:'11:00'}];
 const ayer={id:'jAyer',sd:'2026-12-20',st:'06:00',ed:'2026-12-20',et:'14:00',km0:99000,km1:99500,plate:'1234ABC',prev:'si',seg:[{id:'y1',type:'cond',sd:'2026-12-20',st:'06:01',ed:'2026-12-20',et:'14:00'}]};
 const data={jor:[ayer,{id:'jB',sd:'2026-12-21',st:'06:00',ed:'2026-12-21',et:'11:00',km0:99500,km1:100300,plate:'1234ABC',prev:'si',seg}],free:{},fin:[{id:'f1',d:'2026-12-21',kind:'out',cat:'comida',amt:1234,note:'ficticio'}],fuel:[{id:'u1',d:'2026-12-21',t:'08:00',plate:'1234ABC',km:100100,gas:300,full:true}],trips:[{id:'t1',d:'2026-12-21',tractor:'1234ABC',km0:99500,km1:100300,from:'A',to:'B'}],nights:[],veh:[],comp:{}};
 const {ctx,pg}=await nuevo(b,390,'12:00:00',data);
 const R0=await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal()));const other=o=>{const x=JSON.parse(o);return JSON.stringify([x.jor.find(j=>j.id==='jAyer'),x.fin,x.fuel,x.trips])};
 await pg.evaluate(()=>{ADS360_core.go('jornada')});await pg.waitForTimeout(200);
 await pg.evaluate(()=>{const i=document.getElementById('jPick');i.value='2026-12-21';i.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(250);
 const tot=()=>pg.evaluate(()=>{const J=ADS360_core.getReal().jor.find(j=>j.id==='jB');const r=ADS360_core.analyze?ADS360_core.analyze(J):null;return r?r.tot.unc:null});
 const unc=async()=>{const t=await tot();if(t!=null)return t;const m=T(await pg.innerText('#jView')).match(/(\d+) min (?:sin clasificar|non class)/);return m?+m[1]:0};
 let box=await pg.$('#jView .gfixc');ok(!!box,'Jornada muestra «Huecos cortos sin clasificar»');
 let items=await pg.$$eval('#jView .gfix',x=>x.map(e=>({t:e.querySelector('p').innerText.replace(/\s+/g,' '),b:[...e.querySelectorAll('button')].map(y=>y.innerText.replace(/\s+/g,' '))})));
 console.log('   huecos: '+JSON.stringify(items));
 ok(items.length===2,'lista solo los 2 huecos cortos (06:00–06:01 y 09:00–09:01), no el de 12 min');
 ok(items[0]&&/06:00–06:01/.test(items[0].t)&&items[0].b.length===1&&(FR?/Rattacher à Conduite \(après\)/:/Unir a Conducción \(después\)/).test(items[0].b[0]),'al inicio de la jornada solo se puede unir a la actividad siguiente');
 ok(items[1]&&/09:00–09:01/.test(items[1].t)&&items[1].b.length===2,'entre dos tramos: elegir anterior o siguiente');
 if(SH)await pg.screenshot({path:SH+'/B-huecos-390'+(FR?'-fr':'')+'.png',fullPage:true});
 const u0=await unc();
 await pg.click('#jView .gfix:nth-of-type(1) [data-gfix$="|nx"], #jView [data-gfix*="|nx"]');await pg.waitForTimeout(250);
 let J=await pg.evaluate(()=>ADS360_core.getReal().jor.find(j=>j.id==='jB'));
 ok(J.seg.find(s=>s.id==='c1').st==='06:00','«Unir a Conducción»: la conducción empieza a las 06:00');
 ok(await unc()===u0-1,'1 min menos sin clasificar ('+u0+' → '+(u0-1)+')');
 await pg.click('#tUndo');await pg.waitForTimeout(250);ok(await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal()))===R0,'«Deshacer» deja los datos exactamente como estaban');
 await pg.click('[data-gfix*="|nx"]');await pg.waitForTimeout(250);
 await pg.click('[data-gfix*="|pv"]');await pg.waitForTimeout(250);
 J=await pg.evaluate(()=>ADS360_core.getReal().jor.find(j=>j.id==='jB'));
 ok(J.seg.find(s=>s.id==='c1').et==='09:01'&&J.seg.find(s=>s.id==='p1').st==='09:01','«Unir a Conducción (antes)»: la conducción acaba a las 09:01 y la pausa no cambia');
 ok(await unc()===12,'queda solo el hueco largo de 12 min, que no se toca');
 ok(!(await pg.$('#jView .gfixc')),'el recuadro de huecos cortos desaparece');
 ok(other(await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal())))===other(R0),'la jornada de ayer, finanzas, gasoil y viajes no cambian');
 ok(J.seg.length===3&&J.st==='06:00'&&J.et==='11:00','la jornada mantiene sus horas y sus 3 tramos (no se crean tramos nuevos)');
 await pg.reload();await pg.waitForTimeout(1200);J=await pg.evaluate(()=>ADS360_core.getReal().jor.find(j=>j.id==='jB'));ok(J.seg.find(s=>s.id==='c1').st==='06:00'&&J.seg.find(s=>s.id==='c1').et==='09:01','los cambios se conservan al recargar');
 const ov=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);ok(!ov,'nada se sale de la pantalla');
 ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close();

 console.log('\nC) Revisión de ChatGPT (390 px)'+(FR?' · francés':''));
 const J1=(sd,st,seg,live)=>({jor:[{id:'jC',sd,st,ed:'',et:'',km0:1000,plate:'1234ABC',prev:'si',active:true,seg:seg||[],live:live||null}],free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{}});
 const gap=pg=>pg.evaluate(()=>document.getElementById('aGap').innerText.replace(/\s+/g,' ').trim());
 /* C1: inicio 10:55, hoja abierta 10:56; luego «Ahora», −5, cambio manual y botón */
 {const {ctx,pg}=await nuevo(b,390,'10:56:10',J1('2026-12-21','10:55'));await abrirActividad(pg,'cond');
  ok((await pg.inputValue('#aSt'))==='10:55'&&(FR?/Commence à 10:55/:/Empieza a las 10:55/).test(await gap(pg)),'al abrir: 10:55 y «Empieza a las 10:55»');
  await pg.click('#aNow');await pg.waitForTimeout(80);let g=await gap(pg);
  ok((await pg.inputValue('#aSt'))==='10:56'&&(FR?/1 min resteront non classés/:/quedarán 1 min sin clasificar/).test(g)&&!/no quedan|aucune minute/.test(g),'tras «Ahora» (10:56): el aviso pasa a «quedará 1 min sin clasificar» (antes seguía diciendo 10:55)');
  await pg.click('[data-amin="-5"]');await pg.waitForTimeout(80);g=await gap(pg);ok((await pg.inputValue('#aSt'))==='10:51'&&g==='','tras −5 (10:51, antes del inicio): sin aviso engañoso (el formulario lo rechazará)');
  await pg.fill('#aSt','10:58');await pg.waitForTimeout(80);g=await gap(pg);ok((FR?/3 min resteront/:/quedarán 3 min sin clasificar/).test(g),'cambio manual a 10:58: «quedarán 3 min»');
  ok((await pg.inputValue('#aSt'))==='10:58','el aviso no sobrescribe la hora que escribe el conductor');
  await pg.click('#aGapUse');await pg.waitForTimeout(80);ok((await pg.inputValue('#aSt'))==='10:55'&&(FR?/Commence à 10:55/:/Empieza a las 10:55/).test(await gap(pg)),'el botón vuelve a 10:55 y el aviso se actualiza');
  if(SH)await pg.screenshot({path:SH+'/C1-aviso-coherente-390'+(FR?'-fr':'')+'.png'});
  ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close()}
 /* C2: el botón «Unir» se pulsa después de que el minuto se haya rellenado por otro camino (clave desfasada) */
 {const d=J1('2026-12-21','06:00',[{id:'c1',type:'cond',sd:'2026-12-21',st:'06:01',ed:'2026-12-21',et:'09:00'}],{type:'pausa',sd:'2026-12-21',st:'09:00'});d.jor[0].active=true;
  const {ctx,pg}=await nuevo(b,390,'09:20:00',d);await pg.evaluate(()=>ADS360_core.go('jornada'));await pg.waitForTimeout(250);
  const key=await pg.getAttribute('[data-gfix*="|nx|"]','data-gfix');ok(!!key&&/\|nx\|c1$/.test(key),'el botón identifica el tramo vecino ('+(key||'').split('|').slice(3).join('|')+')');
  await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.jor[0].seg.push({id:'o1',type:'otros',sd:'2026-12-21',st:'06:00',ed:'2026-12-21',et:'06:01',note:'Rellenado a mano'});c.setReal(R)});await pg.waitForTimeout(200);
  const before=await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal().jor[0]));
  await pg.evaluate(k=>{const x=document.createElement('button');x.type='button';x.dataset.gfix=k;document.body.appendChild(x);x.click();x.remove()},key);await pg.waitForTimeout(250);
  const after=await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal().jor[0]));const sol=await pg.evaluate(()=>{const J=ADS360_core.getReal().jor[0];return ADS360_core.analyze?ADS360_core.analyze(J).tot.sol:0});
  ok(after===before&&!sol,'con la clave antigua no se modifica nada y no aparece ningún solape');
  ok((FR?/La journée a changé/:/La jornada ha cambiado desde que se mostró el hueco/).test(await pg.innerText('#toast')),'y avisa: «La jornada ha cambiado… no se ha modificado nada»');
  ok(!(await pg.$('[data-gfix]')),'el recuadro se refresca (ese hueco ya no existe)');
  /* vecino distinto del mostrado: misma franja pero el tramo siguiente se ha sustituido */
  await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.jor[0].seg=R.jor[0].seg.filter(x=>x.id!=='o1');c.setReal(R)});await pg.waitForTimeout(200);
  const key2=await pg.getAttribute('[data-gfix*="|nx|"]','data-gfix');
  await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));const g=R.jor[0].seg.find(x=>x.id==='c1');g.id='c1b';g.type='otros';c.setReal(R)});await pg.waitForTimeout(200);
  const b2=await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal().jor[0]));await pg.evaluate(k=>{const x=document.createElement('button');x.type='button';x.dataset.gfix=k;document.body.appendChild(x);x.click();x.remove()},key2);await pg.waitForTimeout(200);
  ok(await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal().jor[0]))===b2,'si el tramo vecino ya no es el mostrado, tampoco se modifica nada');
  /* límites: 5 min se puede unir; 6 min no, ni llamando directamente */
  await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.jor[0].seg=[{id:'c5',type:'cond',sd:'2026-12-21',st:'06:05',ed:'2026-12-21',et:'07:00'},{id:'c6',type:'cond',sd:'2026-12-21',st:'07:06',ed:'2026-12-21',et:'09:00'}];c.setReal(R)});await pg.waitForTimeout(200);
  const ks=await pg.$$eval('[data-gfix]',x=>x.map(e=>e.dataset.gfix));ok(ks.some(k=>/\|nx\|c5$/.test(k))&&!ks.some(k=>/\|nx\|c6$/.test(k)),'5 min: se ofrece unir · 6 min: no se ofrece');
  const b3=await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal().jor[0]));const a6=Date.parse('2026-12-21T07:00:00+01:00'),b6=a6+6*60000;
  await pg.evaluate(k=>{const x=document.createElement('button');x.type='button';x.dataset.gfix=k;document.body.appendChild(x);x.click();x.remove()},'jC|'+a6+'|'+b6+'|nx|c6');await pg.waitForTimeout(200);
  ok(await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal().jor[0]))===b3,'un hueco de 6 min no se une ni forzando la llamada');
  ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close()}
 /* C3: cambio de hora. Octubre (hora repetida): sin cifra ni sugerencia en las dos apariciones. Marzo: 1 min correcto. */
 async function dst(iso,sd,st){const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/supabase\.co/,r=>r.abort());
  await ctx.addInitScript(([d,fr])=>{localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify(fr?{theme:'dark',lang:'fr'}:{theme:'dark'}));localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d))},[J1(sd,st),FR]);
  await ctx.clock.install({time:new Date(iso)});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto(APP);await pg.waitForTimeout(1300);
  pg.al=async()=>{for(let i=0;i<3;i++){const x=await pg.$('#alertBox.on button');if(!x)break;await x.click().catch(()=>{})}};await abrirActividad(pg,'cond');
  const o={st:await pg.inputValue('#aSt'),g:await gap(pg),btn:!!(await pg.$('#aGapUse'))};await ctx.close();return o}
 for(const [lab,iso] of [['1.ª aparición (02:16, UTC 00:16)','2027-10-31T00:16:10Z'],['2.ª aparición (02:16, UTC 01:16)','2027-10-31T01:16:10Z']]){
  const o=await dst(iso,'2027-10-31','02:15');
  ok((FR?/Heure répétée/:/Hora repetida por el cambio de hora/).test(o.g)&&!/\d+ h \d+ min|1 h|61/.test(o.g)&&!o.btn&&o.st==='02:16','31 oct 2027, jornada 02:15, actividad '+lab+': avisa de la hora repetida, sin cifra (antes «1 h 1 min») ni sugerencia; hora actual 02:16')}
 {const o=await dst('2027-03-28T01:00:30Z','2027-03-28','01:59');ok(o.st==='01:59'&&(FR?/Commence à 01:59/:/Empieza a las 01:59/).test(o.g),'28 mar 2027, jornada 01:59 y actividad a las 03:00 (1 min real): propone 01:59')}
 {const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/supabase\.co/,r=>r.abort());
  const d={jor:[{id:'jD',sd:'2027-10-31',st:'01:50',ed:'2027-10-31',et:'04:00',km0:1,km1:2,plate:'1234ABC',prev:'si',seg:[{id:'d1',type:'cond',sd:'2027-10-31',st:'01:50',ed:'2027-10-31',et:'02:10'},{id:'d2',type:'cond',sd:'2027-10-31',st:'02:11',ed:'2027-10-31',et:'04:00'}]}],free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{}};
  await ctx.addInitScript(dd=>{localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify({theme:'dark'}));localStorage.setItem('ads360-tacografo-v1',JSON.stringify(dd))},d);
  await ctx.clock.install({time:new Date('2027-10-31T08:00:00Z')});const pg=await ctx.newPage();await pg.goto(APP);await pg.waitForTimeout(1300);await pg.evaluate(()=>{ADS360_core.go('jornada')});await pg.evaluate(()=>{const i=document.getElementById('jPick');i.value='2027-10-31';i.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(250);
  ok(!(await pg.$('[data-gfix]')),'hueco dentro de la hora repetida de octubre: no se ofrece «Unir» (se corrige a mano)');await ctx.close()}

 console.log('\nD) Iniciar jornada y primera actividad en una sola operación (360 px)'+(FR?' · francés':''));
 {const {ctx,pg}=await nuevo(b,360,'05:59:40');await pg.al();await pg.click('[data-start]');await pg.waitForTimeout(150);
  ok(await pg.isVisible('#wJAct'),'«Iniciar jornada» muestra «Primera actividad»');
  const pr=await pg.$$eval('#jAct [data-jact]',x=>x.map(e=>e.innerText.trim()+':'+e.getAttribute('aria-pressed')));
  ok(pr.length===5&&pr.every(t=>/:false$/.test(t))&&(FR?/Plus tard/:/Más tarde/).test(pr.join())&&(FR?/Pause/:/Pausa/).test(pr.join()),'5 opciones, ninguna preseleccionada (tampoco Conducción): '+pr.map(t=>t.split(':')[0]).join(' · '));
  await pg.click('#fJ [type=submit]');await pg.waitForTimeout(150);
  ok((FR?/Choisissez la première activité/:/Elige la primera actividad o «Más tarde»/).test(await pg.innerText('#eJ'))&&await pg.isVisible('#sJ'),'sin elegir no inicia: «Elige la primera actividad o «Más tarde»»');
  await pg.click('#jAct [data-jact="cond"]');ok(await pg.getAttribute('#jAct [data-jact="cond"]','aria-pressed')==='true'&&!(await pg.innerText('#eJ')).trim(),'al elegir Conducción se marca y desaparece el error');
  if(SH)await pg.screenshot({path:SH+'/D-inicio-una-operacion-360'+(FR?'-fr':'')+'.png'});
  await pg.at('06:00:10');await pg.click('#fJ [type=submit]');await pg.waitForTimeout(250);
  ok((FR?/Journée commencée avec Conduite depuis 05:59/:/Jornada iniciada con Conducción desde las 05:59/).test(await pg.innerText('#toast')),'aviso: «Jornada iniciada con Conducción desde las 05:59»');
  await pg.at('06:30:00');const s=await st(pg);ok(s.Jst==='05:59'&&s.live==='05:59'&&s.unc===0&&!s.seg.length,'una sola operación: jornada y Conducción desde 05:59, 0 min sin clasificar');
  ok(!(await pg.isVisible('#sA')),'no hace falta abrir la hoja de actividad');ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close()}
 {const {ctx,pg}=await nuevo(b,360,'06:00:00');await pg.al();await pg.click('[data-start]');await pg.waitForTimeout(150);await pg.fill('#jSt','05:45');await pg.click('#jAct [data-jact="otros"]');await pg.click('#fJ [type=submit]');await pg.waitForTimeout(250);
  const s=await st(pg);ok(s.Jst==='05:45'&&s.live==='05:45','con la hora de inicio cambiada a 05:45, «Otros trabajos» empieza también a las 05:45');await ctx.close()}
 {const {ctx,pg}=await nuevo(b,360,'06:00:00');await pg.al();await pg.click('[data-start]');await pg.waitForTimeout(150);await pg.click('#jAct [data-jact="pausa"]');await pg.click('#fJ [type=submit]');await pg.waitForTimeout(250);
  const J=await pg.evaluate(()=>ADS360_core.getReal().jor.slice(-1)[0]);ok(J.live&&J.live.type==='pausa'&&J.live.st===J.st&&!J.seg.length,'«Pausa» como primera actividad: empieza a la misma hora que la jornada ('+(J.live&&J.live.st)+')');
  ok((FR?/Journée commencée avec Pause depuis/:/Jornada iniciada con Pausa desde las/).test(await pg.innerText('#toast')),'aviso: «Jornada iniciada con Pausa…»');
  await pg.at('06:20:00');const s=await st(pg);ok(s.unc===0,'0 min sin clasificar con Pausa inicial');ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close()}
 {const {ctx,pg}=await nuevo(b,360,'06:00:00');await pg.al();await pg.click('[data-start]');await pg.waitForTimeout(150);await pg.click('#jAct [data-jact="later"]');await pg.click('#fJ [type=submit]');await pg.waitForTimeout(250);
  const s=await pg.evaluate(()=>ADS360_core.getReal().jor.slice(-1)[0]);ok(s.active&&!s.live&&!s.seg.length,'«Más tarde»: jornada iniciada sin actividad (como antes), sin inventar nada');
  ok((FR?/Journée commencée\. Choisissez l’activité\./:/Jornada iniciada\. Elige la actividad\./).test(await pg.innerText('#toast')),'y pide elegir la actividad después');await ctx.close()}
 {const {ctx,pg}=await nuevo(b,360,'12:00:00');await pg.evaluate(()=>{ADS360_core.go('jornada')});await pg.waitForTimeout(200);
  await pg.evaluate(()=>{const x=document.createElement('button');x.type='button';x.dataset.newjd='2026-12-20';document.body.appendChild(x);x.click();x.remove()});await pg.waitForTimeout(250);
  ok(await pg.isVisible('#sJ')&&!(await pg.isVisible('#wJAct')),'«Añadir jornada pasada» no muestra «Primera actividad» (solo al iniciar)');await ctx.close()}
 await b.close();console.log(fails?'\n✘ '+fails+' fallo(s)':'\nTODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
