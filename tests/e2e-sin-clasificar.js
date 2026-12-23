/* 2027.3.10 · «1 min sin clasificar» · DATOS FICTICIOS (horas y km inventados).
   A) Prevención (360 px, recorriendo la app): iniciar la jornada y elegir la primera actividad al cambiar de minuto
      ya no deja 1 min sin clasificar; con más de 2 min la app avisa y ofrece un botón, pero respeta la hora elegida.
   B) Reparación (390 px): los huecos cortos ya guardados (≤ 5 min) se pueden unir al tramo anterior o al siguiente
      con un toque y «Deshacer». Los huecos largos y el resto de registros no cambian.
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
async function confirmarInicio(pg){await pg.click('#fJ [type=submit]');await pg.waitForTimeout(250);await pg.al()}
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
 await b.close();console.log(fails?'\n✘ '+fails+' fallo(s)':'\nTODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
