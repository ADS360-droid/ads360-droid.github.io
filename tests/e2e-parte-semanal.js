/* 2027.3.7 · Parte semanal rellenado con los trayectos de Jornada · DATOS FICTICIOS (ciudades, km y horas inventados).
   A) En el móvil (360 px): Sevilla → Madrid → Burgos → Girona en dos jornadas, anotado SOLO en Jornada.
      Antes de anotar la llegada, Girona sale pendiente y sin km; después, 3 tramos y 1.745 km, sin duplicados.
      Un viaje manual antiguo (semana anterior) sigue intacto. La vista previa y el CSV exportado coinciden con la app.
   B) Duplicados: un viaje manual idéntico a un trayecto se cuenta una vez; uno parecido (km distintos) se marca
      «Posible duplicado» y no se suma hasta elegir; otro camión con la misma ruta no se confunde.
   Uso: node tests/e2e-parte-semanal.js [url] [carpeta-capturas] */
const {chromium}=require('playwright');const fs=require('fs');
const APP=process.argv[2]||'http://localhost:8090/',SH=process.argv[3]||'';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
const T=s=>s.replace(/\s+/g,' ').trim();
const OLD={id:'mOld',d:'2026-12-07',driver:'Conductor Prueba',tractor:'1234ABC',tr1:'R-1111',tr2:'',vc:'C',km0:99600,km1:100000,ld:'2026-12-07T08:00',ud:'2026-12-07T13:00',from:'Huelva',to:'Córdoba',goods:'Naranjas',obs:'Viaje antiguo de prueba'};
const SEG=[['otros','05:30','06:00'],['cond','06:00','09:30'],['pausa','09:30','10:15'],['cond','10:15','11:30'],['otros','11:30','12:30'],['cond','12:30','15:30'],['otros','15:30','16:30']].map((x,i)=>({id:'s'+i,type:x[0],sd:'2026-12-14',st:x[1],ed:'2026-12-14',et:x[2]}));
async function nuevo(b,w,data,at){const ctx=await b.newContext({viewport:{width:w,height:w===360?740:844},isMobile:true,hasTouch:true,serviceWorkers:'block',acceptDownloads:true});
  await ctx.route(/supabase\.co/,r=>r.abort());
  await ctx.addInitScript(d=>{if(!localStorage.getItem('ads360-tacografo-v1')){localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify({theme:'dark'}));localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d))}},data);
  await ctx.clock.install({time:new Date(at)});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto(APP);await pg.waitForTimeout(1300);return{ctx,pg}}
const real=pg=>pg.evaluate(()=>ADS360_core.getReal());
async function aviso(pg){for(let i=0;i<3;i++){const b=await pg.$('#alertBox.on button');if(!b)break;await b.click().catch(()=>{});await pg.waitForTimeout(150)}}
async function parte(pg,day,veh){await pg.evaluate(()=>ADS360_core.go('partes'));await aviso(pg);await pg.waitForTimeout(150);await pg.click('#ptabs [data-ptab=kms]');await pg.waitForTimeout(150);
  /* day = semanas a mover con ‹ › (negativo: atrás) */
  if(day){for(let i=0;i<Math.abs(day);i++){await pg.click(day<0?'#pPrev':'#pNext');await pg.waitForTimeout(120)}}
  if(veh!=null){await pg.selectOption('#pVeh',veh);await pg.waitForTimeout(150)}
  await pg.waitForTimeout(150);
  return pg.evaluate(()=>{const kp={};document.querySelectorAll('#pKms .kpis > *').forEach(k=>{const t=k.innerText.split('\n').map(s=>s.trim()).filter(Boolean);kp[t[0]]=t[1]});
    return{head:document.querySelector('#pKmsN').innerText,kp,card:document.querySelector('#pKms').innerText.replace(/\s+/g,' '),
      rows:[...document.querySelectorAll('#pKmsL .sgl')].map(r=>({t:r.querySelector('.tx b').innerText,sub:r.querySelector('.tx').innerText.replace(/\s+/g,' '),d:r.querySelector('.d').innerText.replace(/\s+/g,' '),tray:!!r.closest('.ytr'),rev:!!r.closest('.yrv')}))}})}
const n=s=>+String(s||'').replace(/[^\d]/g,'');
(async()=>{const b=await chromium.launch();
 /* ===================== A) Ruta en dos jornadas, solo desde Jornada ===================== */
 console.log('A) Sevilla → Madrid → Burgos → Girona en dos jornadas (360 px)');
 const base={jor:[{id:'j1',sd:'2026-12-14',st:'05:30',ed:'',et:'',km0:100000,plate:'1234ABC',prev:'si',active:true,seg:SEG,live:{type:'cond',sd:'2026-12-14',st:'16:30'}}],free:{},fin:[],fuel:[],trips:[OLD],nights:[],veh:[],comp:{}};
 let {ctx,pg}=await nuevo(b,360,base,'2026-12-14T16:35:00+01:00');
 const oldTxt=JSON.stringify((await real(pg)).trips.find(t=>t.id==='mOld'));
 // 3 trayectos desde Inicio
 const add=async(o)=>{await pg.evaluate(()=>ADS360_core.go('inicio'));await pg.waitForTimeout(150);await pg.click('#liveBox [data-addtrayh]');for(const [k,v] of Object.entries(o))await pg.fill(k,v);await pg.click('#fY [type=submit]');await pg.waitForTimeout(200)};
 await add({'#yFrom':'Sevilla','#yTo':'Madrid','#ySd':'2026-12-14','#ySt':'06:00','#yAd':'2026-12-14','#yAt':'11:30','#yK0':'100.000','#yK1':'100.530'});
 await add({'#yTo':'Burgos','#ySd':'2026-12-14','#ySt':'12:30','#yAd':'2026-12-14','#yAt':'15:30','#yK1':'100.775'});
 await add({'#yTo':'Girona','#ySd':'2026-12-14','#ySt':'16:30'});
 ok((await real(pg)).jor[0].tray.length===3,'3 trayectos anotados en Jornada (y nada en «Añadir viaje»)');
 // Cierre a las 19:00 con «Sigo mañana»
 await ctx.clock.setFixedTime(new Date('2026-12-14T19:00:00+01:00'));await pg.evaluate(()=>ADS360_core.go('inicio'));await pg.waitForTimeout(250);
 await pg.click('#v-inicio [data-finish]');await pg.waitForTimeout(250);await pg.fill('#eK1','101.020');await pg.click('#fF button[type=submit]');await pg.waitForTimeout(400);
 let R=await real(pg),J1=R.jor.find(j=>j.id==='j1');
 ok(!J1.active&&J1.et==='19:00'&&!J1.tray[2].lle&&J1.tray[2].km1==null,'jornada 1 cerrada a las 19:00; Burgos → Girona sigue sin llegada ni km (nada inventado)');
 ok(R.trips.length===1,'no se ha creado ningún viaje manual nuevo (los tramos no se copian: se leen de Jornada)');
 // Parte ANTES de la llegada
 let P=await parte(pg);
 ok(/^3 tramos · 1 sin llegada$/.test(P.head),'cabecera: «'+P.head+'»');
 ok(P.rows.length===3&&P.rows.map(r=>r.t).join(' | ')==='Sevilla → Madrid | Madrid → Burgos | Burgos → Girona','3 tramos en orden: '+P.rows.map(r=>r.t).join(' | '));
 ok(P.rows[2].d==='Pendiente de llegada'&&/Salida 14 dic 16:30/.test(P.rows[2].sub)&&!/Llegada/.test(P.rows[2].sub),'Girona: «Pendiente de llegada», con su salida y sin llegada inventada');
 ok(P.rows[0].d==='530 km'&&P.rows[1].d==='245 km','Sevilla → Madrid 530 km · Madrid → Burgos 245 km');
 ok(n(P.kp['Km de la semana'])===775,'Km de la semana: '+P.kp['Km de la semana']+' (Girona aún no suma: no se inventan km)');
 ok(/1 trayecto sin llegada: sus km se sumarán cuando anotes la llegada/.test(P.card),'aviso: «1 trayecto sin llegada…»');
 if(SH)await pg.screenshot({path:SH+'/1-antes-llegada-360.png',fullPage:true});
 {await pg.click('[data-pdoc=kms]');await pg.waitForTimeout(400);await pg.$$eval('#dlDocs input[data-dd]',x=>x.forEach(i=>{const on=i.dataset.dd==='kms';if(i.checked!==on)i.click()}));await pg.click('#dlGo');await pg.waitForTimeout(900);
  const d0=await pg.evaluate(()=>{const s=document.querySelector('.sheet.on');return{txt:s.innerText.replace(/\s+/g,' '),rows:[...s.querySelectorAll('table tr')].map(tr=>[...tr.children].map(td=>td.innerText.trim()))}});
  const g=d0.rows.find(r=>r.some(c=>/Girona/.test(c)));
  ok(g&&/Girona \(pendiente de llegada\)/.test(g.join(' '))&&g[3]===''&&g[4]==='','documento antes de la llegada: «Girona (pendiente de llegada)» sin km de llegada ni diferencia');
  ok(/Km: 775 /.test(d0.txt)&&/Tramos: 3 \(1 sin llegada\)/.test(d0.txt)&&/llegada pendiente/.test(d0.txt),'documento: «Km: 775 · Tramos: 3 (1 sin llegada)», igual que la app');
  await pg.click('.sheet.on [data-close], .sheet.on .x').catch(()=>{});await pg.keyboard.press('Escape').catch(()=>{});await pg.waitForTimeout(200)}
 // Día 2: llegada a Girona desde Inicio
 await ctx.clock.setFixedTime(new Date('2026-12-15T11:50:00+01:00'));
 await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.jor.push({id:'j2',sd:'2026-12-15',st:'07:00',ed:'',et:'',km0:101020,plate:'1234ABC',prev:'si',active:true,seg:[{id:'u',type:'cond',sd:'2026-12-15',st:'07:00',ed:'2026-12-15',et:'11:45'}],live:{type:'otros',sd:'2026-12-15',st:'11:45',note:'Descarga'}});c.setReal(R)});
 await pg.reload();await pg.waitForTimeout(1300);await pg.evaluate(()=>ADS360_core.go('inicio'));await pg.waitForTimeout(250);
 await pg.click('#heroBox [data-traypend], #liveBox [data-traypend]');await pg.waitForTimeout(200);
 await pg.fill('#yAd','2026-12-15');await pg.fill('#yAt','11:45');await pg.fill('#yK1','101.745');await pg.click('#fY [type=submit]');await pg.waitForTimeout(300);
 // Parte DESPUÉS de la llegada (semana del 14 dic)
 P=await parte(pg);
 ok(P.head==='3 tramos','cabecera: «'+P.head+'» (ya no hay pendientes)');
 ok(P.rows.length===3&&new Set(P.rows.map(r=>r.t)).size===3,'3 tramos, sin duplicados');
 ok(P.rows[2].d==='970 km'&&/Llegada 15 dic 11:45/.test(P.rows[2].sub),'Burgos → Girona: 970 km, llegada 15 dic 11:45');
 ok(n(P.kp['Km de la semana'])===1745,'Km de la semana: '+P.kp['Km de la semana']);
 ok(n(P.kp['Km salida semana'])===100000&&n(P.kp['Km llegada semana'])===101745,'km salida 100.000 → llegada 101.745 de la semana');
 const ruta=await pg.evaluate(()=>{const J=ADS360_core.getReal().jor.find(j=>j.id==='j1');return J.tray.reduce((s,t)=>s+(t.km1-t.km0),0)});
 ok(ruta===1745,'coincide con la suma de los trayectos de la Ruta (1.745 km)');
 ok(!/sin llegada/.test(P.card),'desaparece el aviso de llegada pendiente');
 ok(!/entre viajes sin registrar/.test(P.card),'sin huecos de km: el viaje antiguo acaba en 100.000 y la ruta sale de 100.000');
 ok(n(P.kp['Km del día (15 dic)'])===0,'cada tramo cuenta el día de su salida (el 15 dic no suma de nuevo Burgos → Girona)');
 R=await real(pg);ok(R.trips.length===1&&JSON.stringify(R.trips[0])===oldTxt,'el viaje manual antiguo sigue idéntico en los datos');
 ok(R.jor.find(j=>j.id==='j2').tray===undefined,'la jornada 2 no recibe ninguna copia del trayecto');
 if(SH)await pg.screenshot({path:SH+'/2-despues-llegada-360.png',fullPage:true});
 // El viaje manual antiguo sigue en su semana
 let Po=await parte(pg,-1);
 ok(Po.rows.length===1&&Po.rows[0].t==='Huelva → Córdoba'&&Po.rows[0].d==='400 km'&&!Po.rows[0].tray&&/Cargado · Naranjas/.test(Po.rows[0].sub),'semana del 7 dic: el viaje manual antiguo se ve igual (Huelva → Córdoba · 400 km · Cargado · Naranjas)');
 ok(n(Po.kp['Km de la semana'])===400&&/^400 km · 100 %$/.test(Po.kp['Cargado']),'y su semana sigue sumando 400 km, todo cargado');
 // Exportación: vista previa + CSV
 P=await parte(pg,1);
 await pg.click('[data-pdoc=kms]');await pg.waitForTimeout(400);
 await pg.$$eval('#dlDocs input[data-dd]',x=>x.forEach(i=>{const on=i.dataset.dd==='kms';if(i.checked!==on)i.click()}));
 await pg.click('#dlGo');await pg.waitForTimeout(900);
 const pv=await pg.evaluate(()=>{const s=document.querySelector('.sheet.on');const rows=[...s.querySelectorAll('table tr')].map(tr=>[...tr.children].map(td=>td.innerText.trim()));return{txt:s.innerText.replace(/\s+/g,' '),rows}});
 if(process.env.VER_DOC)console.log(pv.txt);
 const dr=pv.rows.filter(r=>r.some(c=>/Sevilla|Madrid|Burgos|Girona|Huelva/.test(c)));
 ok(dr.length===3,'vista previa: 3 filas de tramos ('+dr.map(r=>r.filter(Boolean).join(' ')).join(' / ')+')');
 const dif=dr.map(r=>n(r[4])),appk=P.rows.map(r=>n(r.d));
 ok(JSON.stringify(dif)===JSON.stringify(appk),'diferencias del documento = app: '+dif.join(', '));
 ok(/Km: 1\.?745 /.test(pv.txt)&&/Tramos: 3/.test(pv.txt)&&!/sin llegada/.test(pv.txt),'documento: «Km: 1745 · Tramos: 3», sin pendientes');
 ok(/KM SALIDA SEMANA:? 100\.000/.test(pv.txt)&&/KM LLEGADA SEMANA:? 101\.745/.test(pv.txt),'documento: km salida/llegada de la semana iguales que en la app');
 ok(/salida 14\/12\/2026 06:00, llegada 14\/12\/2026 11:30/.test(pv.txt)&&/llegada 15\/12\/2026 11:45/.test(pv.txt),'salida y llegada de cada tramo en observaciones (sin rellenar horas de carga/descarga)');
 ok(!/Huelva/.test(pv.txt),'el viaje del 7 dic no se cuela en la semana del 14');
 if(SH)await pg.screenshot({path:SH+'/3-documento-360.png'});
 const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),pg.click('.sheet.on [data-pv=csv]')]);
 if(dl){const p=await dl.path(),c=fs.readFileSync(p,'utf8');const L=c.split(/\r?\n/).filter(l=>/Sevilla|Madrid|Burgos|Girona/.test(l)&&!/^\s*(OBS|Observ)/i.test(l)&&!/salida \d/.test(l));
   ok(L.length===3,'CSV: 3 filas de tramos');const cs=L.map(l=>l.split(/[;,]\s*/));
   ok(/1\.?745|1745/.test(c)&&L.every((l,i)=>l.includes(String(appk[i]))),'CSV: mismas diferencias ('+appk.join(', ')+') y total 1.745')}
 else ok(false,'el CSV se descarga');
 ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close();

 /* ===================== B) Duplicados con viajes manuales ===================== */
 console.log('\nB) Coincidencias con viajes manuales (390 px)');
 const tray=[{id:'t1',from:'Sevilla',to:'Madrid',sal:'2026-12-14T06:00',lle:'2026-12-14T11:30',km0:100000,km1:100530},{id:'t2',from:'Madrid',to:'Burgos',sal:'2026-12-14T12:30',lle:'2026-12-14T15:30',km0:100530,km1:100775},{id:'t3',from:'Burgos',to:'Girona',sal:'2026-12-14T16:30',lle:'2026-12-15T11:45',km0:100775,km1:101745}];
 const man=[
  {id:'mSame',d:'2026-12-14',driver:'',tractor:'1234ABC',tr1:'',tr2:'',vc:'C',km0:100000,km1:100530,ld:'',ud:'',from:'Sevilla',to:'Madrid',goods:'Palets',obs:''},
  {id:'mPos',d:'2026-12-14',driver:'',tractor:'1234ABC',tr1:'',tr2:'',vc:'V',km0:100530,km1:100790,ld:'',ud:'',from:'madrid',to:'BURGOS',goods:'',obs:''},
  {id:'mOtro',d:'2026-12-14',driver:'',tractor:'9999XYZ',tr1:'',tr2:'',vc:'C',km0:50000,km1:50530,ld:'',ud:'',from:'Sevilla',to:'Madrid',goods:'',obs:''},OLD];
 const dup={jor:[{id:'j1',sd:'2026-12-14',st:'05:30',ed:'2026-12-14',et:'19:00',km0:100000,km1:101020,plate:'1234ABC',prev:'si',seg:SEG,tray}],free:{},fin:[],fuel:[],trips:man,nights:[],veh:[],comp:{}};
 ({ctx,pg}=await nuevo(b,390,dup,'2026-12-16T10:00:00+01:00'));
 const manTxt=JSON.stringify((await real(pg)).trips);
 P=await parte(pg);
 const names=P.rows.map(r=>r.t+(r.tray?' [J]':' [M]')+' '+r.d).join(' | ');console.log('   lista: '+names);
 ok(!P.rows.some(r=>r.tray&&r.t==='Sevilla → Madrid'),'coincidencia segura (misma ruta, fecha y km): el trayecto no se repite');
 ok(P.rows.some(r=>!r.tray&&r.t==='Sevilla → Madrid'&&/También en Jornada: se cuenta una vez/.test(r.sub)),'y el viaje manual lo indica: «También en Jornada: se cuenta una vez»');
 const rv=P.rows.find(r=>r.rev);ok(rv&&rv.t==='Madrid → Burgos'&&rv.d==='No se suma','coincidencia posible (km 245 frente a 260): el trayecto queda «No se suma»');
 ok(/1 posible duplicado por revisar/.test(P.card),'aviso: «1 posible duplicado por revisar»');
 ok(P.rows.some(r=>!r.tray&&r.t==='Sevilla → Madrid'&&/9999XYZ/.test(r.sub)),'otro camión con la misma ruta no se confunde');
 ok(P.head==='4 tramos'&&n(P.kp['Km de la semana'])===530+260+970+530,'cuenta una vez: 4 tramos · '+P.kp['Km de la semana']+' (530 + 260 + 970 + 530 del otro camión)');
 let Pv=await parte(pg,null,'1234ABC');ok(Pv.head==='3 tramos'&&n(Pv.kp['Km de la semana'])===1760,'solo 1234ABC: 3 tramos · '+Pv.kp['Km de la semana']);
 await parte(pg,null,'');
 await pg.click('[data-yrev^="diff|"]');await pg.waitForTimeout(250);P=await parte(pg);
 ok(P.head==='5 tramos'&&n(P.kp['Km de la semana'])===2290+245,'«Son distintos»: se cuentan los dos → 5 tramos · '+P.kp['Km de la semana']);
 await pg.click('#tUndo');await pg.waitForTimeout(250);P=await parte(pg);
 ok(P.head==='4 tramos'&&P.rows.some(r=>r.rev),'«Deshacer» vuelve a dejarlo para revisar');
 await pg.click('[data-yrev^="same|"]');await pg.waitForTimeout(250);P=await parte(pg);
 ok(P.head==='4 tramos'&&n(P.kp['Km de la semana'])===2290&&!P.rows.some(r=>r.rev)&&!/posible duplicado/.test(P.card),'«Es el mismo»: se cuenta una vez y desaparece el aviso');
 await pg.reload();await pg.waitForTimeout(1300);P=await parte(pg);
 ok(P.head==='4 tramos'&&!P.rows.some(r=>r.rev),'la elección se conserva al recargar');
 R=await real(pg);ok(JSON.stringify(R.trips)===manTxt,'los 4 viajes manuales siguen idénticos (la elección se guarda en el trayecto)');
 ok(R.jor[0].tray.find(t=>t.id==='t2').rev==='same:mPos'&&R.jor[0].tray.every(t=>t.id==='t2'||!t.rev),'solo el trayecto revisado guarda la elección');
 const ov=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);ok(!ov,'nada se sale de la pantalla a 390 px');
 if(SH)await pg.screenshot({path:SH+'/4-duplicados-390.png',fullPage:true});
 ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close();
 await b.close();console.log(fails?'\n✘ '+fails+' fallo(s)':'\nTODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
