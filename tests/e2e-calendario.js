/* Calendario laboral: datos exclusivamente ficticios. Usa tests/mock-supabase.js (localhost).
   Las fechas y los puentes esperados están calculados aparte, no con el código de la aplicación. */
const {chromium}=require('playwright');
const APP=process.env.APP||'http://localhost:8090/',KEY='ads360-tacografo-v1',CK='ads360-config-v3';
let n=0,fails=0;const ok=(c,m,x)=>{n++;console.log((c?'✔ ':'✘ ')+m+(c||x===undefined?'':' → '+JSON.stringify(x)));if(!c)fails++};
const FEST={'2027-01-01':'Año Nuevo','2027-01-06':'Reyes','2027-03-01':'Día de Andalucía','2027-03-25':'Jueves Santo','2027-03-26':'Viernes Santo','2027-04-14':'Feria de Abril','2027-05-01':'Fiesta del Trabajo','2027-05-27':'Corpus Christi','2027-08-16':'Asunción de la Virgen','2027-10-12':'Fiesta Nacional','2027-11-01':'Todos los Santos','2027-12-06':'Día de la Constitución','2027-12-08':'Inmaculada Concepción','2027-12-25':'Navidad'};
const mas=(d,k)=>new Date(Date.parse(d+'T00:00Z')+k*864e5).toISOString().slice(0,10),sem=d=>(new Date(d+'T00:00Z').getUTCDay()+6)%7,rango=(a,b)=>{const L=[];for(let d=a;d<=b;d=mas(d,1))L.push(d);return L};
const jor=(id,sd,st,ed,et,h)=>({id,sd,st,ed,et,km0:100,km1:200,prev:'si',seg:[{id:id+'c',type:'cond',sd,st,ed:h[0],et:h[1]},{id:id+'o',type:'otros',sd:h[0],st:h[1],ed,et}]});
const DATOS={jor:[jor('a','2027-03-01','06:00','2027-03-01','14:00',['2027-03-01','10:00']),jor('b','2027-03-06','20:00','2027-03-07','02:00',['2027-03-06','23:00']),jor('c','2027-03-26','06:00','2027-03-26','12:00',['2027-03-26','09:00'])],free:{'2027-03-15':'libre','2027-03-16':'descanso'},fin:[{id:'f1',d:'2027-03-02',kind:'out',cat:'cafe',amt:250,note:'Ficticio'}],fuel:[],trips:[],nights:[],veh:[],comp:{}};
(async()=>{const b=await chromium.launch(),errs=[];
 async function movil(o={}){const c=await b.newContext({serviceWorkers:'block',viewport:{width:o.w||360,height:800},locale:o.fr?'fr-FR':'es-ES',reducedMotion:'reduce'});
  await c.addInitScript(([d,k,ck,cfg])=>{localStorage.setItem('ads360-pwa-welcome','1');sessionStorage.setItem('ads360-splash','1');localStorage.setItem('ads360-sb-config',JSON.stringify({url:'http://localhost:8091',key:'sb_publishable_test'}));if(!localStorage.getItem(ck)){localStorage.setItem(ck,JSON.stringify(cfg));if(d)localStorage.setItem(k,JSON.stringify(d))}},[o.datos===undefined?DATOS:o.datos,KEY,CK,Object.assign({lang:o.fr?'fr':'es'},o.cfg)]);
  if(o.t!==null)await c.clock.install({time:new Date(o.t||'2027-03-10T10:00:00+01:00')});await c.route('**/*',r=>new URL(r.request().url()).hostname==='localhost'?r.continue():r.abort());
  c.abre=async()=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(APP);await p.waitForFunction(()=>window.ADS360_core&&window.ADS360_test);await p.evaluate(()=>ADS360_core.go('calendario'));return p};return c}
 const real=p=>p.evaluate(()=>JSON.parse(JSON.stringify(ADS360_core.getReal()))),disco=async p=>{/* lo guardado pasa al historial en unos milisegundos */await p.waitForFunction(()=>!Object.keys(localStorage).some(k=>k.includes('-v1~')));return p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)};
 const T=(p,f,...a)=>p.evaluate(([f,a])=>ADS360_test[f](...a),[f,a]);
 const vac=async(p,a,z)=>{await p.click('[data-labx=vac]');await p.fill('#oA',a);await p.fill('#oB',z);await p.click('#fO [type=submit]')};
 const plan=async p=>{await p.click('.modes [data-h=mes]');await p.click('[data-labx=plan]')},marcas=o=>Object.keys(o).filter(k=>o[k]==='vacaciones').sort();
 try{
 console.log('== Festivos');
 let c=await movil(),p=await c.abre(),antes=JSON.stringify(await real(p));
 const f=await p.evaluate(()=>{const o={};for(let t=Date.UTC(2026,0,1);t<Date.UTC(2029,0,1);t+=864e5){const d=new Date(t).toISOString().slice(0,10),x=ADS360_test.festivo(d);if(x)o[d]=x.n}return o});
 ok(JSON.stringify(f)===JSON.stringify(FEST),'los 14 festivos del BOE y del BOJA, y ninguno más en 2026-2028',f);
 ok(await p.locator('.cal [data-festivo]').count()===3,'marzo marca sus 3 festivos',await p.locator('.cal [data-festivo]').count());
 for(const m of ['dia','semana','mes','ano'])await p.click('.modes [data-h='+m+']');
 ok(JSON.stringify(await real(p))===antes,'ver el calendario no cambia ningún registro');
 ok((await T(p,'dayStatus','2027-12-08')).s==='fut'&&(await T(p,'dayStatus','2027-01-06')).s==='sin','un festivo no se convierte en descanso');
 console.log('== Estadísticas del mes (calculadas a mano)');
 await p.click('.modes [data-h=mes]');const m3=await T(p,'labMes',2027,3);
 ok(m3.trab===4&&m3.fest===3&&m3.lab===23-3&&m3.dt===1&&m3.ft.join()==='2027-03-01,2027-03-26','4 días trabajados (uno por pasar la medianoche), 20 laborables, 3 festivos (2 trabajados) y 1 domingo',m3);
 const kp=await p.locator('.labx .kpi').allInnerTexts();ok(kp.some(x=>/Trabajo efectivo\s+20 h/.test(x))&&kp.some(x=>/media de la jornada\s+6 h 40 min/.test(x)),'20 h de trabajo efectivo y 6 h 40 min de media',kp);
 await plan(p);const tab=await p.locator('.ltab tr').evaluateAll(R=>R.map(r=>[...r.cells].map(x=>x.textContent).join(' ')));
 ok(tab[3]==='Mar 4 10:00 20:00 0 2'&&tab[13]==='Total 4 10:00 20:00 0 2','tabla mes a mes: marzo y total',[tab[3],tab[13]]);
 const ya=await T(p,'periodAgg','2027-01-01','2028-01-01');ok(ya.trab===4&&ya.tot.cond===600&&ya.work===1200,'coincide con los cálculos que ya tenía la aplicación');
 console.log('== Vacaciones');
 await p.click('[data-labx=vac]');await p.fill('#oA','2027-03-12');await p.fill('#oB','2027-03-28');
 ok(/Se marcarán: 14 días[\s\S]*no se tocan: 1[\s\S]*se conservan: 2/.test(await p.innerText('#oTxt')),'avisa antes de guardar de lo que respeta',await p.innerText('#oTxt'));
 await p.click('#fO [type=submit]');let r=await real(p),esp=rango('2027-03-12','2027-03-28').filter(d=>!['2027-03-15','2027-03-16','2027-03-26'].includes(d));
 ok(marcas(r.free).join()===esp.join()&&r.free['2027-03-15']==='libre'&&r.free['2027-03-16']==='descanso','marca 14 días sin tocar la jornada, el libre ni el descanso');
 ok(JSON.stringify([r.jor,r.fin])===JSON.stringify([JSON.parse(antes).jor,JSON.parse(antes).fin]),'jornadas y movimientos idénticos');
 let t0=JSON.stringify(r);await vac(p,'2027-03-12','2027-03-28');ok(JSON.stringify(await real(p))===t0&&/ningún día nuevo/.test(await p.innerText('#eO')),'repetir el mismo periodo no duplica');
 for(const [a,z,e] of [['2027-05-10','2027-05-09',/anterior/],['2027-01-01','2027-12-31',/92/],['','2027-05-09',/dos fechas/]]){await p.fill('#oA','2020-01-01');await p.fill('#oB',z);await p.fill('#oA',a);await p.fill('#oB',z);await p.click('#fO [type=submit]');ok(e.test(await p.innerText('#eO')),'fechas no válidas rechazadas: '+a+' → '+z,await p.innerText('#eO'))}
 await p.click('#sO [data-close]');ok(JSON.stringify(await real(p))===t0,'los rechazos no guardan nada');
 await vac(p,'2027-07-05','2027-07-09');await p.evaluate(()=>{const R=JSON.parse(JSON.stringify(ADS360_core.getReal()));R.fin.push({id:'nuevo',d:'2027-03-10',kind:'out',cat:'cafe',amt:100,note:''});ADS360_core.setReal(R)});
 await p.click('#tUndo');r=await real(p);ok(!r.free['2027-07-05']&&r.fin.some(x=>x.id==='nuevo')&&marcas(r.free).length===14,'deshacer quita solo esos días, no lo guardado después');
 await vac(p,'2027-07-05','2027-07-09');await vac(p,'2027-07-12','2027-07-16');let v=await T(p,'vacInfo',2027);
 ok(v.per.filter(x=>x.a==='2027-07-05'&&x.b==='2027-07-16'&&x.n===10).length===1&&v.per.length===3,'dos semanas seguidas se leen como un periodo de 10 días',v.per);
 await p.click('[data-vacq="2027-07-05|2027-07-16"]');await p.click('#cOk');r=await real(p);ok(marcas(r.free).join()===esp.join()&&r.free['2027-03-15']==='libre','quitar un periodo no toca los demás');
 await p.click('#tUndo');ok(marcas((await real(p)).free).length===24,'y se puede deshacer');
 await p.click('[data-labx=cfg]');await p.fill('#lDias','30');await p.click('[data-lm=nat]');await p.click('#fL [type=submit]');v=await T(p,'vacInfo',2027);
 ok(v.hechas===0&&v.previstas===24&&/24 de 30 días/.test(await p.innerText('[data-lab=vac] summary')),'días naturales: 24 de 30',[v.hechas,v.previstas]);
 await p.click('[data-labx=cfg]');await p.click('[data-lm=lab]');await p.click('#fL [type=submit]');v=await T(p,'vacInfo',2027);
 const lab=marcas((await real(p)).free).filter(d=>sem(d)<5&&!FEST[d]).length;ok(v.previstas===lab,'días laborables: descuenta fines de semana y festivos ('+lab+')',v.previstas);
 await p.click('[data-labx=cfg]');await p.fill('#lDias','abc');await p.click('#fL [type=submit]');ok(/número entre/.test(await p.innerText('#eL')),'días al año no numéricos rechazados');
 await p.fill('#lDias','30');for(let i=0;i<5;i++)await p.click('[data-ls="'+i+'"]');await p.click('#fL [type=submit]');ok(/al menos un día/.test(await p.innerText('#eL')),'no deja quedarse sin días de trabajo');await p.click('#sL [data-close]');
 await p.evaluate(()=>{const R=JSON.parse(JSON.stringify(ADS360_core.getReal()));R.jor.push({id:'z',sd:'2027-03-09',st:'06:00',ed:'2027-03-09',et:'12:00',seg:[],prev:'si'});R.free['2027-03-09']='vacaciones';ADS360_core.setReal(R)});
 v=await T(p,'vacInfo',2027);ok(v.choque.join()==='2027-03-09'&&v.hechas===0,'vacaciones con jornada: cuenta como trabajado y avisa',v);
 const copia=await p.evaluate(()=>{document.getElementById('bShow').click();return document.getElementById('tCopy').value}),o=JSON.parse(copia);
 ok(marcas(o.free).length===25&&o.cfg.lab.dias===30,'la copia de seguridad incluye vacaciones y ajustes');
 await p.reload();await p.waitForFunction(()=>window.ADS360_test);ok(marcas((await real(p)).free).length===25&&(await T(p,'vacInfo',2027)).c.dias===30,'todo sigue al volver a abrir');await c.close();

 console.log('== Puentes (comprobados aparte)');
 for(const [nom,S,busca] of [['lunes a viernes',[0,1,2,3,4],[['2027-01-01','2027-01-03',''],['2027-01-06','2027-01-10','2027-01-07,2027-01-08'],['2027-03-25','2027-03-28',''],['2027-03-20','2027-03-28','2027-03-22,2027-03-23,2027-03-24'],['2027-05-27','2027-05-30','2027-05-28'],['2027-10-09','2027-10-12','2027-10-11'],['2027-12-04','2027-12-08','2027-12-07']]],['lunes a sábado',[0,1,2,3,4,5],[['2027-12-05','2027-12-08','2027-12-07'],['2027-05-01','2027-05-02',null]]]]){
  c=await movil({t:'2027-01-01T08:00:00+01:00',datos:null,cfg:{lab:{sem:S,dias:null,modo:'nat'}}});p=await c.abre();const P=await T(p,'puentes',2027),lib=d=>!S.includes(sem(d))||!!FEST[d];
  const mal=P.filter(x=>{const D=rango(x.a,x.b);return D.length!==x.n||D.filter(d=>!lib(d)).join()!==x.pide.join()||lib(mas(x.a,-1))||lib(mas(x.b,1))||!x.F.length||x.pide.length>4});
  ok(P.length>4&&!mal.length,nom+': en los '+P.length+' puentes cuadran los días seguidos y los que hay que pedir',mal);
  for(const [a,z,q] of busca){const h=P.find(x=>x.a===a&&x.b===z);ok(q===null?!h:h&&h.pide.join()===q,nom+': '+a+' → '+z+(q===null?' no se ofrece':q?' pidiendo '+q:' sin gastar'),h)}
  if(S.length===5){await plan(p);await p.click('[data-pue="2027-12-07"]');ok(!marcas((await real(p)).free).length,'apuntar pide confirmación antes');await p.click('#cOk');ok(marcas((await real(p)).free).join()==='2027-12-07'&&!await p.locator('[data-pue="2027-12-07"]').count(),'apuntar marca solo el 7 de diciembre y deja de ofrecerlo')}
  await c.close()}
 c=await movil({t:'2027-06-01T08:00:00+02:00',datos:null});p=await c.abre();ok((await T(p,'puentes',2027)).every(x=>x.a>='2027-06-01'),'no ofrece puentes pasados');
 await p.click('.modes [data-h=ano]');await p.click('#hNext');ok(/solo están cargados para 2027/.test(await p.innerText('#hView'))&&await p.locator('[data-lab=pue],[data-lab=fa]').count()===0,'2028: dice que faltan los festivos, no los inventa');await c.close();

 console.log('== Dos ventanas a la vez'); // Entre ventanas hay esperas de 150 ms: el navegador tarda unos milisegundos en llevar lo guardado de una a otra.
 c=await movil();p=await c.abre();let q=await c.abre();await plan(p);await plan(q);
 await vac(p,'2027-08-02','2027-08-03');await p.waitForTimeout(150);await vac(q,'2027-09-06','2027-09-07');let d=await disco(q);
 ok(marcas(d.free).join()==='2027-08-02,2027-08-03,2027-09-06,2027-09-07','vacaciones apuntadas en las dos ventanas: se guardan todas',marcas(d.free));
 await p.waitForTimeout(200);ok(marcas((await real(p)).free).length===4&&/6 sep/.test(await p.innerText('[data-lab=vac]')),'la otra ventana se pone al día sola');
 // Peor caso: la otra ventana no recibe el aviso (congelada por Android).
 await q.evaluate(()=>addEventListener('storage',e=>e.stopImmediatePropagation(),true));
 const mete=(w,k,x)=>w.evaluate(([k,x])=>{const R=JSON.parse(JSON.stringify(ADS360_core.getReal()));R[k].push(x);ADS360_core.setReal(R)},[k,x]).then(()=>w.waitForTimeout(150));
 await mete(p,'fin',{id:'p1',d:'2027-03-10',kind:'out',cat:'cafe',amt:111,note:''});await mete(p,'jor',jor('pj','2027-03-04','06:00','2027-03-04','12:00',['2027-03-04','09:00']));await mete(q,'fin',{id:'q1',d:'2027-03-10',kind:'out',cat:'cafe',amt:222,note:''});d=await disco(q);
 ok(d.fin.map(x=>x.id).sort().join()==='f1,p1,q1'&&d.jor.length===4,'gasto y jornada de una ventana sobreviven al guardado de la otra, sin duplicados',[d.fin.length,d.jor.length]);
 await p.evaluate(()=>{const R=JSON.parse(JSON.stringify(ADS360_core.getReal()));R.fin=R.fin.filter(x=>x.id!=='f1');ADS360_core.setReal(R)});await p.waitForTimeout(150);await mete(q,'fin',{id:'q2',d:'2027-03-10',kind:'out',cat:'cafe',amt:333,note:''});
 d=await disco(q);ok(!d.fin.some(x=>x.id==='f1')&&d.fin.length===3,'lo borrado en una ventana no reaparece al guardar en la otra',d.fin.map(x=>x.id));
 await p.evaluate(()=>ADS360_core.setCfg({budget:120000}));await p.waitForTimeout(150);await q.evaluate(()=>ADS360_core.setCfg({saveGoal:5000}));await p.waitForTimeout(150);const cf=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),CK);ok(cf.budget===120000&&cf.saveGoal===5000,'los ajustes tampoco se pisan',[cf.budget,cf.saveGoal]);
 await p.click('[data-labx=vac]');await p.fill('#oA','2027-10-01');await mete(q,'fin',{id:'q3',d:'2027-03-10',kind:'out',cat:'cafe',amt:1,note:''});await p.waitForTimeout(200);
 ok(await p.inputValue('#oA')==='2027-10-01','un formulario abierto no se borra al llegar cambios');await p.click('#sO [data-close]');await p.waitForTimeout(100);ok((await real(p)).fin.some(x=>x.id==='q3'),'al cerrar el formulario se incorpora lo de la otra ventana');await c.close();
 c=await movil({datos:null});p=await c.abre();q=await c.abre();await q.evaluate(()=>addEventListener('storage',e=>e.stopImmediatePropagation(),true));await mete(p,'fin',{id:'u1',d:'2027-03-10',kind:'out',cat:'cafe',amt:1,note:''});await mete(q,'fin',{id:'u2',d:'2027-03-10',kind:'out',cat:'cafe',amt:2,note:''});
 ok((await disco(p)).fin.length===2,'también en un teléfono recién estrenado');await c.close();

 console.log('== Dos móviles con la misma cuenta');
 const entra=async(p)=>{await p.evaluate(()=>ADS360_core.go('cuenta'));await p.fill('#acEmail','calendario@test.invalid');await p.fill('#acPw','secreto123');await p.click('#acGo');await p.waitForFunction(()=>ADS360_sync.status().init);await sinc(p)};
 const sinc=async p=>{await p.evaluate(()=>ADS360_sync.sync(true));await p.waitForFunction(()=>ADS360_sync.status().pending===0);await p.evaluate(()=>ADS360_sync.sync(true))};
 /* con la hora real: la sesión simulada caduca con el reloj del servidor */const c1=await movil({t:null,datos:null}),c2=await movil({t:null,datos:null}),a1=await c1.abre(),a2=await c2.abre();await plan(a1);await vac(a1,'2027-08-02','2027-08-06');await plan(a2);await vac(a2,'2027-08-05','2027-08-09');
 await a1.evaluate(()=>ADS360_core.setCfg({lab:{sem:[0,1,2,3,4,5],dias:31,modo:'nat'}}));await entra(a1);await entra(a2);await sinc(a1);await sinc(a2);
 const x1=marcas((await real(a1)).free),x2=marcas((await real(a2)).free);ok(x1.join()===rango('2027-08-02','2027-08-09').join()&&x1.join()===x2.join(),'periodos cruzados en dos móviles: 8 días en ambos, sin duplicar',[x1,x2]);
 const filas=(await(await fetch('http://localhost:8091/__state')).json()).rows.filter(r=>r.kind==='free'&&/^2027-08-0/.test(r.rid));ok(filas.length===8&&new Set(filas.map(r=>r.rid)).size===8,'en la nube hay una sola fila por día',filas.length);
 ok((await T(a2,'vacInfo',2027)).c.dias===31,'los ajustes laborales llegan al segundo móvil');await c1.close();await c2.close();

 console.log('== Pantalla y francés');
 for(const [fr,w] of [[false,320],[false,412],[true,320],[true,360]]){c=await movil({fr,w});p=await c.abre();let des=0;const txt=[],peq=[];
  const mira=async()=>{await p.waitForTimeout(150);des=Math.max(des,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));txt.push(await p.evaluate(()=>{const s=document.querySelector('.sheet.on')||document.getElementById('hView');return s.innerText+[...s.querySelectorAll('[aria-label],[placeholder]')].map(e=>e.getAttribute('aria-label')||e.placeholder).join('\n')}));peq.push(...await p.evaluate(()=>[...document.querySelectorAll('.labx button,.lab button,.sheet.on .btns button,.sem7 button')].filter(e=>e.offsetParent&&(e.offsetHeight<44||e.scrollWidth>e.clientWidth+1)).map(e=>e.textContent)))};
  await mira();await plan(p);await p.evaluate(()=>document.querySelectorAll('.lab').forEach(d=>d.open=true));await mira();await vac(p,'2027-03-12','2027-03-28');await mira();await p.click('[data-labx=vac]');await p.fill('#oA','2027-03-12');await p.fill('#oB','2027-04-02');await mira();await p.click('#sO [data-close]');await p.click('[data-labx=cfg]');await mira();await p.click('#sL [data-close]');await p.click('[data-lab=fa] [data-day="2027-12-08"]');await mira();await p.click('.modes [data-h=semana]');await mira();
  ok(des<=0&&!peq.length,(fr?'FR':'ES')+' '+w+' px: nada se sale y los botones miden al menos 44 px',[des,peq]);
  if(fr){const es=txt.join('\n').match(/(festivo|vacacion|puente|laborable|jornada|trabaj|días|\bdía|añad|marcar|pedir|descanso|\benero|\bdic\b|sevilla capital|navidad)[^\n]*/gi);ok(!es,'FR '+w+' px: sin textos en español',es)}await c.close()}
 ok(!errs.length,'sin errores de JavaScript',errs);
 }catch(e){fails++;console.log('✘ '+e.stack)}finally{await b.close()}
 console.log(fails?'FALLOS '+fails+' de '+n:'TODO CORRECTO: '+n);process.exit(fails||n<40?1:0)})();
