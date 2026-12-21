/* 2027.3.5 · Pausa en curso vs objetivo, botones rápidos de Inicio y Ruta completa · DATOS FICTICIOS.
   Ruta de ejemplo: Sevilla → Madrid (día 1) · Madrid → Burgos y Burgos → Girona (día 2, sin llegada). */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
const T=s=>String(s||'').replace(/\s+/g,' ');
const PL='1234 FIC';
const J1={id:'j1',sd:'2026-12-20',st:'06:00',ed:'2026-12-20',et:'16:30',plate:PL,km0:400000,km1:400540,from:'Sevilla',to:'Madrid',prev:'si',
 seg:[{id:'s1',type:'cond',sd:'2026-12-20',st:'06:00',ed:'2026-12-20',et:'10:15'},{id:'s2',type:'pausa',sd:'2026-12-20',st:'10:15',ed:'2026-12-20',et:'11:00'},{id:'s3',type:'cond',sd:'2026-12-20',st:'11:00',ed:'2026-12-20',et:'12:10'},{id:'s4',type:'otros',sd:'2026-12-20',st:'12:10',ed:'2026-12-20',et:'16:30'}],
 tray:[{id:'a',from:'Sevilla',to:'Madrid',sal:'2026-12-20T06:00',lle:'2026-12-20T12:10',km0:400000,km1:400530}]};
function J2(o){o=o||{};return{id:'j2',sd:'2026-12-21',st:'06:00',ed:'',et:'',plate:PL,km0:400540,from:'Madrid',to:'',prev:'si',active:true,
 seg:[{id:'t1',type:'cond',sd:'2026-12-21',st:'06:00',ed:'2026-12-21',et:'09:30'},{id:'t2',type:'pausa',sd:'2026-12-21',st:'09:30',ed:'2026-12-21',et:'10:15'},{id:'t3',type:'cond',sd:'2026-12-21',st:'10:15',ed:'2026-12-21',et:'12:00'},{id:'t4',type:'otros',sd:'2026-12-21',st:'12:00',ed:'2026-12-21',et:'13:12'},{id:'t5',type:'cond',sd:'2026-12-21',st:'13:12',ed:'2026-12-21',et:'16:28'}],
 tray:o.notray?[]:[{id:'b',from:'Madrid',to:'Burgos',sal:'2026-12-21T06:00',lle:'2026-12-21T12:00',km0:400540,km1:400785},{id:'c',from:'Burgos',to:'Girona',sal:'2026-12-21T13:12',km0:400785}],
 live:{type:'pausa',sd:'2026-12-21',st:'16:28',plan:45,note:'Pausa de 45 min'}}}
// Trayectos que NO son de la ruta: otro camión, otro origen y una salida demasiado tarde
const OTRO={id:'jo',sd:'2026-12-21',st:'05:00',ed:'2026-12-21',et:'12:00',plate:'9999 ZZZ',km0:900000,km1:900300,prev:'si',seg:[{id:'o1',type:'cond',sd:'2026-12-21',st:'05:00',ed:'2026-12-21',et:'09:00'}],
 tray:[{id:'x1',from:'Madrid',to:'Burgos',sal:'2026-12-21T05:00',lle:'2026-12-21T09:00',km0:900000,km1:900245}]};
const VIEJO={id:'jv',sd:'2026-12-17',st:'06:00',ed:'2026-12-17',et:'15:00',plate:PL,km0:399000,km1:399600,prev:'si',seg:[{id:'v1',type:'cond',sd:'2026-12-17',st:'06:00',ed:'2026-12-17',et:'10:00'}],
 tray:[{id:'v',from:'Valencia',to:'Sevilla',sal:'2026-12-17T06:00',lle:'2026-12-17T14:00',km0:399000,km1:399600}]};
async function abrir(b,jor,o){o=o||{};const ctx=await b.newContext({viewport:{width:360,height:740},serviceWorkers:'block'});await ctx.route(/supabase\.co/,r=>r.abort());
 await ctx.addInitScript(([j,l])=>{localStorage.setItem('ads360-pwa-welcome','1');const c=JSON.parse(localStorage.getItem('ads360-config-v3')||'{}');c.theme='dark';if(l)c.lang=l;localStorage.setItem('ads360-config-v3',JSON.stringify(c));
  if(!localStorage.getItem('ads360-tacografo-v1'))localStorage.setItem('ads360-tacografo-v1',JSON.stringify({jor:j,free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{}}))},[jor,o.lang||'']);
 await ctx.clock.install({time:new Date(o.t||'2026-12-21T17:20:00+01:00')});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));
 await pg.goto(APP);await pg.waitForTimeout(1200);return{ctx,pg}}
const raw=pg=>pg.evaluate(()=>localStorage.getItem('ads360-tacografo-v1'));
(async()=>{const b=await chromium.launch();let ctx,pg,h;

 console.log('1. Pausa: tiempo que llevas ≠ hora en que se alcanza el mínimo');
 ({ctx,pg}=await abrir(b,[VIEJO,J1,J2()],{t:'2026-12-21T17:00:00+01:00'}));h=T(await pg.innerText('#heroBox .pbx'));
 ok(/Pausa de 45 min en curso 32 min desde las 16:28/.test(h),'arriba, el tiempo de pausa: 32 min desde las 16:28');
 ok(/Faltan 13 min para el mínimo de 45 min/.test(h)&&/Objetivo: 17:13/.test(h),'debajo, lo que falta (13 min) y la hora objetivo (17:13)');
 ok(!(await pg.$('#heroBox .now')),'no repite «Ahora · Pausa» fuera de la tarjeta');
 await pg.clock.fastForward('15:00');await pg.waitForTimeout(1500);h=T(await pg.innerText('#heroBox .pbx'));
 ok(/47 min/.test(h)&&/Mínimo de 45 min cumplido/.test(h)&&/Objetivo alcanzado a las 17:13/.test(h),'a las 17:15: 47 min de pausa · «Mínimo cumplido» · «alcanzado a las 17:13»');
 ok(/El contador de 4 h 30 vuelve a cero/.test(h),'y explica que el contador de 4 h 30 vuelve a cero');
 const L=await pg.evaluate(()=>{const l=ADS360_test.live();return{day:l.day,dayLeft:l.dayLeft}});
 const two=T(await pg.innerText('#heroBox .two2'));const fh=m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0');
 ok(two.includes(fh(L.day))&&two.includes(fh(L.dayLeft)),'conducción hoy y restante = las que calcula la app ('+fh(L.day)+' / '+fh(L.dayLeft)+')');

 console.log('2. Botones rápidos bajo la pausa');
 const q=await pg.$$eval('#heroBox .qx3 button',e=>e.map(x=>{const r=x.getBoundingClientRect();return{t:x.innerText.trim(),h:r.height,b:r.bottom}}));
 const nav=await pg.evaluate(()=>{const n=document.querySelector('#tabs,nav');return n?n.getBoundingClientRect().top:innerHeight});
 ok(q.map(x=>x.t).join('|')==='Actividad|Llegada|Finalizar','«Actividad», «Llegada» y «Finalizar», en ese orden');
 ok(q.every(x=>x.h>=44&&x.b<=nav),'los tres se ven sin bajar la pantalla (360×740) y miden 44 px o más');
 await pg.click('#heroBox [data-qact]');await pg.waitForTimeout(250);ok(await pg.isVisible('#sQ [data-q="p45"]')&&await pg.isVisible('#sQ [data-q="cond"]'),'«Actividad» muestra las actividades (Conducción, Pausa 45…)');
 await pg.click('#sQ [data-q="cond"]');await pg.waitForTimeout(300);ok(!(await pg.isVisible('#sQ [data-q="cond"]'))&&await pg.isVisible('#sA'),'elegir «Conducción» abre la confirmación de hora, como antes');
 await pg.click('#sA [data-close]');await pg.waitForTimeout(250);
 await pg.click('#heroBox .qx3 [data-traypend]');await pg.waitForTimeout(300);ok(await pg.isVisible('#sY')&&await pg.inputValue('#yTo')==='Girona','«Llegada» abre la llegada de Burgos → Girona');
 await pg.click('#sY [data-close]');await pg.waitForTimeout(250);
 await pg.click('#heroBox .qx3 [data-finish]');await pg.waitForTimeout(300);ok(await pg.isVisible('#fKmCard'),'«Finalizar» abre el cierre');
 await pg.click('#sF [data-close]');await pg.waitForTimeout(200);
 ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close();
 ({ctx,pg}=await abrir(b,[J2({notray:true})]));
 ok(T(await pg.innerText('#heroBox .qx3'))==='Actividad Trayecto Finalizar'&&await pg.isVisible('#heroBox .qx3 [data-addtrayh]'),'sin trayecto abierto, el botón central es «Trayecto» (añadir)');await ctx.close();

 console.log('3. Ruta completa Sevilla → Madrid → Burgos → Girona');
 ({ctx,pg}=await abrir(b,[VIEJO,OTRO,J1,J2()]));const antes=await raw(pg);
 await pg.click('#liveBox [data-route]');await pg.waitForTimeout(300);const rt=T(await pg.innerText('#rBody'));
 ok(/^Sevilla → Girona 3 trayectos · 2 días/.test(rt),'«Sevilla → Girona · 3 trayectos · 2 días»');
 ok(await pg.$$eval('#rBody .rst',e=>e.length)===3,'tres etapas: sin duplicados ni trayectos de otra ruta');
 ok(!/Valencia|9999|900/.test(rt),'no mezcla el trayecto de otro camión ni el de otra ruta (Valencia, 17 dic)');
 ok(/Día 1 Domingo, 20 dic · Conducción de la jornada: 5 h 25 min/.test(rt)&&/Día 2 Lunes, 21 dic · Conducción de la jornada: 8 h 31 min/.test(rt),'cada día con la conducción de su jornada (5 h 25 / 8 h 31), sin sumarlas');
 ok(/Km de los trayectos 775 km \+ 1 con km pendientes/.test(rt),'km: 530 + 245 = 775, una vez cada uno, y 1 pendiente');
 ok(/Llegadas pendientes 1 Girona/.test(rt)&&/Burgos → Girona Llegada pendiente · salida 21 dic 13:12/.test(rt),'llegada pendiente: Burgos → Girona');
 ok(/Sevilla → Madrid Llegada anotada · 20 dic 12:10/.test(rt)&&/Madrid → Burgos Llegada anotada · 21 dic 12:00/.test(rt),'llegadas anotadas con su fecha y hora');
 const ov=await pg.evaluate(()=>{const p=document.querySelector('#sR .pan');return p.scrollWidth-p.clientWidth});ok(ov<=1,'nada se sale por la derecha a 360 px');
 await pg.click('#rBody .rst >> nth=0 >> .rsb');await pg.waitForTimeout(300);
 ok(!(await pg.isVisible('#rBody'))&&/Domingo, 20 dic/.test(await pg.innerText('#jDName')),'tocar «Sevilla → Madrid» abre la jornada del 20 dic');
 ok(await pg.isVisible('#jView [data-route]'),'la jornada del 20 dic tiene «Ver ruta completa»');
 await pg.click('#jView [data-route]');await pg.waitForTimeout(300);ok(/^Sevilla → Girona 3 trayectos/.test(T(await pg.innerText('#rBody'))),'y abre la misma ruta');
 await pg.click('#rBody .rarr');await pg.waitForTimeout(300);ok(await pg.isVisible('#sY')&&await pg.inputValue('#yTo')==='Girona','«Anotar llegada» abre Burgos → Girona');
 await pg.click('#sY [data-close]');await pg.waitForTimeout(200);
 ok(await raw(pg)===antes,'ver la ruta no cambia ningún registro');
 ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close();

 console.log('4. En francés');
 ({ctx,pg}=await abrir(b,[J1,J2()],{lang:'fr'}));await pg.waitForTimeout(300);h=T(await pg.innerText('#heroBox'));
 ok(/Pause de 45 min en cours/.test(h)&&/Minimum de 45 min atteint/.test(h)&&/Objectif atteint à 17:13/.test(h)&&/Activité Arrivée Terminer/.test(h),'Inicio en francés');
 await pg.click('#liveBox [data-route]');await pg.waitForTimeout(400);const rf=T(await pg.innerText('#sR'));
 ok(/Itinéraire complet/.test(rf)&&/3 trajets · 2 jours/.test(rf)&&/Jour 1/.test(rf)&&/Arrivée en attente/.test(rf)&&/Ouvrir la journée/.test(rf),'Ruta completa en francés');
 ok(!/Ruta completa|trayectos|Llegada|Abrir jornada|Conducción de la jornada|Día /.test(rf),'sin restos en español');
 ok(!pg.errs.length,'sin errores JS');await ctx.close();

 await b.close();console.log(fails?'\n✘ '+fails+' fallo(s)':'\nTODO CORRECTO');process.exit(fails?1:0)})();
