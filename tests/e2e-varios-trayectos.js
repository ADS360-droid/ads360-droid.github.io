/* Varios trayectos en una misma jornada · DATOS FICTICIOS (ciudades de ejemplo, km y horas inventados).
   Día 1 (lunes 14 dic 2026): jornada en curso desde las 05:30.
     1. Sevilla → Madrid  06:00–11:30 · cuentakilómetros 100.000 → 100.530
     2. Madrid → Burgos   12:30–15:30 · distancia escrita 245 km
     3. Burgos → Girona   salida 16:30 · sin llegada todavía
   Se cierra la jornada a las 19:00 con el trayecto 3 pendiente (la ruta sigue al día siguiente).
   Día 2 (martes 15 dic): jornada nueva; se anota la llegada a Girona a las 11:45 (cuentakilómetros 101.045 → 101.770). */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
const T=s=>s.replace(/\s+/g,' ');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ctx.route(/supabase\.co/,r=>r.abort());
 await ctx.addInitScript(()=>{localStorage.setItem('ads360-pwa-welcome','1')});
 await ctx.clock.install({time:new Date('2026-12-14T16:40:00+01:00')});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto(APP);await pg.waitForTimeout(1200);
 await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));
  R.jor.push({id:'j0',sd:'2026-12-13',st:'08:00',ed:'2026-12-13',et:'12:00',km0:99800,km1:100000,prev:'si',seg:[{id:'z',type:'cond',sd:'2026-12-13',st:'08:00',ed:'2026-12-13',et:'12:00'}]});
  R.jor.push({id:'j1',sd:'2026-12-14',st:'05:30',ed:'',et:'',km0:100000,prev:'si',active:true,
   seg:[{id:'s1',type:'otros',sd:'2026-12-14',st:'05:30',ed:'2026-12-14',et:'06:00',note:'Carga'},{id:'s2',type:'cond',sd:'2026-12-14',st:'06:00',ed:'2026-12-14',et:'09:30'},{id:'s3',type:'pausa',sd:'2026-12-14',st:'09:30',ed:'2026-12-14',et:'10:15'},{id:'s4',type:'cond',sd:'2026-12-14',st:'10:15',ed:'2026-12-14',et:'11:30'},{id:'s5',type:'otros',sd:'2026-12-14',st:'11:30',ed:'2026-12-14',et:'12:30',note:'Descarga'},{id:'s6',type:'cond',sd:'2026-12-14',st:'12:30',ed:'2026-12-14',et:'15:30'},{id:'s7',type:'pausa',sd:'2026-12-14',st:'15:30',ed:'2026-12-14',et:'16:30'}],
   live:{type:'cond',sd:'2026-12-14',st:'16:30'}});c.setReal(R);c.go('inicio')});
 await pg.waitForTimeout(300);
 const tacho=()=>pg.evaluate(()=>{const l=ADS360_test.live();const r=l.r;return JSON.stringify({tot:r.tot,acc:l.acc,day:l.day,next:l.nextBreakAt,km:r.km})});
 const t0=await tacho();
 console.log('1. Acceso desde Inicio y primer trayecto');
 ok(await pg.isVisible('#liveBox [data-addtrayh]'),'Inicio (jornada en curso) tiene el botón «Añadir trayecto»');
 await pg.click('#liveBox [data-addtrayh]');ok(await pg.isVisible('#sY'),'abre el formulario de trayecto');
 await pg.fill('#yFrom','Sevilla');await pg.fill('#yTo','Madrid');await pg.fill('#ySd','2026-12-14');await pg.fill('#ySt','06:00');await pg.fill('#yAd','2026-12-14');await pg.fill('#yAt','11:30');
 await pg.fill('#yK0','100.000');await pg.fill('#yK1','100.530');await pg.click('#fY [type=submit]');await pg.waitForTimeout(200);
 console.log('2. Segundo trayecto: origen sugerido = última llegada, editable');
 await pg.click('#liveBox [data-addtrayh]');ok(await pg.inputValue('#yFrom')==='Madrid','sugiere Madrid (última llegada)');
 ok(await pg.inputValue('#yK0')==='100.530','sugiere km al salir = km al llegar del anterior');
 await pg.fill('#yTo','Burgos');await pg.fill('#ySd','2026-12-14');await pg.fill('#ySt','12:30');await pg.fill('#yAd','2026-12-14');await pg.fill('#yAt','15:30');
 await pg.fill('#yK0','');await pg.fill('#yDist','245');await pg.click('#fY [type=submit]');await pg.waitForTimeout(200);
 console.log('3. Tercer trayecto, sin llegada todavía');
 await pg.evaluate(()=>ADS360_core.go('jornada'));await pg.waitForTimeout(200);
 await pg.click('#jView [data-addtray]');ok(await pg.inputValue('#yFrom')==='Burgos','desde Jornada también sugiere Burgos');
 await pg.fill('#yFrom','Burgos (polígono)');ok(await pg.inputValue('#yFrom')==='Burgos (polígono)','el origen se puede cambiar si la carga es en otro sitio');await pg.fill('#yFrom','Burgos');
 await pg.fill('#yTo','Girona');await pg.fill('#ySd','2026-12-14');await pg.fill('#ySt','16:30');await pg.fill('#yAd','');await pg.fill('#yAt','');await pg.fill('#yK0','101.045');await pg.click('#fY [type=submit]');await pg.waitForTimeout(200);
 let jv=T(await pg.innerText('#jView'));
 ok(/^Sevilla → Girona · 3 trayectos/.test(jv),'resumen: «Sevilla → Girona · 3 trayectos»');
 ok(/1 Sevilla → Madrid Salida 14 dic 06:00 · Llegada 14 dic 11:30 Km 100\.000 → 100\.530 · 530 km 5 h 30 min Duración del trayecto 2 Madrid → Burgos Salida 14 dic 12:30 · Llegada 14 dic 15:30 Distancia escrita: 245 km 3 h Duración del trayecto 3 Burgos → Girona Salida 14 dic 16:30 Kilómetros pendientes Pendiente de llegada/.test(jv),'las 3 etapas en orden, con salida, llegada, km y «Pendiente de llegada»');
 ok(/Duración de los trayectos \(con paradas\) 8 h 30 min \+ 1 sin llegada Conducción registrada en la jornada 7 h 55 min Km de los trayectos 775 km \+ 1 con km pendientes/.test(jv),'distingue duración con paradas (8 h 30) de conducción registrada (7 h 55); km 530 + 245 = 775');
 ok(/Kilómetros 100\.000 → en curso Recorridos Pendiente/.test(jv),'los km de la jornada no cambian ni suman los de los trayectos');
 ok(await tacho()===t0,'contadores de conducción y pausa idénticos tras añadir 3 trayectos');
 await pg.evaluate(()=>ADS360_core.go('inicio'));await pg.waitForTimeout(150);let ini=T(await pg.innerText('#liveBox .trhome'));
 ok(/En ruta Burgos → Girona · salida 14 dic 16:30/.test(ini)&&await pg.isVisible('#heroBox [data-traypend]'),'Inicio: «En ruta Burgos → Girona» y el botón «Llegada» bajo la pausa');
 console.log('4. Fin de la jornada con la ruta sin terminar');
 await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));const j=R.jor.find(x=>x.id==='j1');j.active=false;delete j.live;j.seg.push({id:'s8',type:'cond',sd:'2026-12-14',st:'16:30',ed:'2026-12-14',et:'19:00'});j.ed='2026-12-14';j.et='19:00';j.km1=101290;c.setReal(R)});
 ok(await pg.evaluate(()=>!ADS360_core.activeJ()),'la jornada se cierra aunque el trayecto 3 no tenga llegada (no queda abierta por obligación)');
 ok(await pg.evaluate(()=>{const j=ADS360_core.getReal().jor.find(x=>x.id==='j1');return j.tray.length===3&&!j.tray[2].lle&&j.tray[2].to==='Girona'}),'lo registrado se conserva: 3 trayectos, el último pendiente');
 console.log('5. Día siguiente: jornada nueva y llegada a Girona');
 await ctx.clock.setFixedTime(new Date('2026-12-15T11:50:00+01:00'));
 await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.jor.push({id:'j2',sd:'2026-12-15',st:'07:00',ed:'',et:'',km0:101290,prev:'si',active:true,seg:[{id:'u1',type:'cond',sd:'2026-12-15',st:'07:00',ed:'2026-12-15',et:'11:45'}],live:{type:'otros',sd:'2026-12-15',st:'11:45',note:'Descarga'}});c.setReal(R)});
 await pg.reload();await pg.waitForTimeout(1200);await pg.evaluate(()=>ADS360_core.go('inicio'));await pg.waitForTimeout(200);ini=T(await pg.innerText('#liveBox .trhome'));
 ok(/En ruta · desde la jornada del 14 dic Burgos → Girona/.test(ini),'Inicio del día 2 recuerda el trayecto sin llegada del día 1');
 await pg.evaluate(()=>ADS360_core.go('jornada'));await pg.waitForTimeout(150);jv=T(await pg.innerText('#jView'));
 ok(/Trayecto sin llegada de la jornada del 14 dic: Burgos → Girona\. Anota la llegada aquí; se guarda en su jornada\./.test(jv),'Jornada del día 2 lo muestra con «Anotar llegada»');
 await pg.click('#jView [data-traypend]');ok(await pg.inputValue('#yTo')==='Girona'&&/14 de diciembre/.test(await pg.innerText('#yInfo')),'abre el trayecto 3 en su jornada (14 dic)');
 await pg.fill('#yAd','2026-12-15');await pg.fill('#yAt','11:45');await pg.fill('#yK1','101.770');await pg.click('#fY [type=submit]');await pg.waitForTimeout(200);
 const J1=await pg.evaluate(()=>ADS360_core.getReal().jor.find(x=>x.id==='j1'));const J2=await pg.evaluate(()=>ADS360_core.getReal().jor.find(x=>x.id==='j2'));
 ok(J1.tray[2].lle==='2026-12-15T11:45'&&J1.tray[2].km1===101770&&!J2.tray,'la llegada se guarda en el trayecto del día 1; el día 2 no recibe una copia');
 ok(J1.ed==='2026-12-14'&&J1.et==='19:00'&&J1.km1===101290,'la jornada del día 1 sigue cerrada con sus horas y km');
 jv=T(await pg.innerText('#jView'));ok(!/Trayecto sin llegada/.test(jv),'el aviso desaparece al anotar la llegada');
 console.log('6. Resumen final del día 1 y origen sugerido el día 2');
 await pg.fill('#jPick','2026-12-14');await pg.dispatchEvent('#jPick','change');await pg.waitForTimeout(200);
 const det=await pg.$('#jView details.etapas');ok(det&&!(await det.evaluate(d=>d.open)),'jornada terminada: etapas plegadas por defecto');
 jv=T(await pg.innerText('#jView'));ok(/^Sevilla → Girona · 3 trayectos Finalizada/.test(jv)&&/Trayectos \(3\) Sevilla → Girona/.test(jv),'resumen «Sevilla → Girona · 3 trayectos» con las etapas desplegables');
 ok(/Duración de los trayectos \(con paradas\) 27 h 45 min Conducción registrada en la jornada 10 h 15 min Km de los trayectos 1\.?500 km/.test(jv),'totales: 27 h 45 min con paradas (incluye la noche) frente a 10 h 15 min de conducción; 530 + 245 + 725 = 1.500 km');
 ok(/Kilómetros 100\.000 → 101\.290 Recorridos 1\.?290 km/.test(jv),'los km de la jornada siguen siendo 1.290 (no se suman dos veces)');
 await pg.click('#jView details.etapas summary');ok(/3 Burgos → Girona Salida 14 dic 16:30 · Llegada 15 dic 11:45 Km 101\.045 → 101\.770 · 725 km 19 h 15 min Duración del trayecto/.test(T(await pg.innerText('#jView'))),'al desplegar: la etapa 3 llega el 15 dic, 725 km, 19 h 15 min');
 await pg.fill('#jPick','2026-12-15');await pg.dispatchEvent('#jPick','change');await pg.waitForTimeout(200);
 await pg.click('#jView [data-addtray]');ok(await pg.inputValue('#yFrom')==='Girona','día 2: el primer trayecto sugiere Girona (última llegada de la jornada anterior)');
 await pg.fill('#yFrom','Figueres');ok(await pg.inputValue('#yFrom')==='Figueres','y se puede cambiar');await pg.click('#sY [data-back], #sY .x, #sY button[aria-label="Cerrar"]').catch(()=>{});
 ok(!errs.length,'sin errores JS '+errs.join('|'));
 await b.close();console.log(fails?'FALLOS '+fails:'TODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
