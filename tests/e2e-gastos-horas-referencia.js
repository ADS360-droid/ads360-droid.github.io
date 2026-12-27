/* 2027.3.13 · Referencia salarial guardada, deudas y ahorro en horas · SOLO DATOS INVENTADOS
   node tests/e2e-gastos-horas-referencia.js   (necesita tests/mock-supabase.js en 8090 y 8091 para la parte de dos móviles) */
const {chromium}=require('playwright');const APP='http://localhost:8090/',SB='http://127.0.0.1:8091';
let bad=0;const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)bad++};const plano=s=>s.replace(/\s+/g,' ');
/* Febrero terminado: 20 jornadas de 10 h (200 h) y nómina de 2.000 €. Marzo en curso: 4 jornadas (40 h) y neto previsto de 3.000 €. */
const D=()=>{const j=[],p=n=>String(n).padStart(2,'0'),jor=(d)=>({id:'j'+d,sd:d,st:'07:00',ed:d,et:'17:00',prev:'si',seg:[{id:'a'+d,type:'cond',sd:d,st:'07:00',ed:d,et:'13:00'},{id:'b'+d,type:'otros',sd:d,st:'13:00',ed:d,et:'17:00'}]});
 for(let n=1;n<=20;n++)j.push(jor('2027-02-'+p(n)));for(let n=1;n<=4;n++)j.push(jor('2027-03-'+p(n)));
 return{jor:j,free:{},fuel:[],trips:[],nights:[],veh:[],comp:{},fin:[{id:'n2',d:'2027-02-27',kind:'in',cat:'salario',amt:200000,note:''},{id:'v2',d:'2027-02-05',kind:'out',cat:'vivienda',amt:69900,note:''},{id:'c2',d:'2027-02-10',kind:'out',cat:'alimentacion',amt:43000,note:''},{id:'c3',d:'2027-03-02',kind:'out',cat:'cafe',amt:300,note:''}],
  debts:[{id:'dA',name:'Ejemplo aparte',total:30000,n:3,start:'2027-02',day:15,mode:'aparte',paid:{0:'2027-02-15'},note:''},{id:'dN',name:'Ejemplo nómina',total:10000,n:2,start:'2027-02',day:0,mode:'desc',paid:{},note:''}]}};
(async()=>{const b=await chromium.launch();
for(const L of ['es','fr']){console.log(L);const X=(es,fr)=>L==='es'?es:fr;
 const c=await b.newContext({viewport:{width:360,height:800},serviceWorkers:'block',reducedMotion:'reduce'});await c.route(/supabase\.co/,r=>r.abort());await c.clock.install({time:new Date('2027-03-05T20:00:00+01:00')});
 await c.addInitScript(([d,L])=>{localStorage.setItem('ads360-pwa-welcome','1');if(!localStorage.getItem('ads360-tacografo-v1')){localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-config-v3',JSON.stringify({lang:L,mplan:{'2027-03':{inc:300000,items:{alquiler:69900}}}}))}},[D(),L]);
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 const abre=async()=>{await p.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('timeCard').open=true});await p.waitForTimeout(250)};
 const t=async s=>plano(await p.innerText(s)),modo=async k=>{await p.click('[data-fm="'+k+'"]');await p.waitForTimeout(200)};
 const cuadro=async n=>{const l=await p.locator('#tcMore .tcSum').allInnerTexts();return plano(l.find(x=>x.startsWith(n))||'')};
 await p.goto(APP);await abre();await p.click('#tcPlanned');
 ok(await p.evaluate(()=>ADS360_core.getCfg().tcRef)===null&&!(await p.isVisible('#tcForget')),'sin referencia de fábrica: nada precargado');
 /* 2027.3.18: ya no divide el sueldo entero entre las horas de cinco días (75 €/h); usa las 200 h de febrero */
 ok(!(await p.isVisible('#tcProv'))&&/15,00/.test(await t('#tcRate')),'mes en curso: horas estimadas con febrero ('+await t('#tcRate')+')');
 await p.fill('#tcNet','2000');ok(!(await p.isVisible('#tcProv')),'el aviso desaparece al escribir');await p.fill('#tcHours','200');
 ok(/10,00/.test(await t('#tcRate')),'2.000 € entre 200 h = 10 €/h');ok(/69 h 54 min/.test(await t('#tcResults')),'699 € = 69 h 54 min');
 await p.click('#tcSave');await p.waitForTimeout(200);ok(await p.inputValue('#tcNet')===''&&/10,00/.test(await t('#tcRate')),'guardada: se usa sin volver a escribirla');
 ok(await t('#tcSource')===X('Referencia guardada','Référence gardée'),'se indica el origen');
 await p.reload();await abre();await p.click('#tcPlanned');ok(/10,00/.test(await t('#tcRate'))&&/69 h 54 min/.test(await t('#tcResults')),'se conserva al recargar');
 await p.click('#tcActual');await modo('mes');await p.click('#fPrev');await p.waitForTimeout(250);await p.click('#tcActual');await p.waitForTimeout(200);
 ok(await t('#tcSource')===X('Salario registrado y jornadas','Salaire enregistré et journées'),'mes terminado: usa las horas reales, no la referencia');
 ok(/1\.229,00 €/.test(await t('#tcResults'))&&/122 h 54 min/.test(await t('#tcResults')),'1.129 € + cuota pagada de 100 € = 122 h 54 min');
 ok(/771,00 €/.test(await t('#tcTot'))&&/77 h 6 min/.test(await t('#tcTot')),'neto restante 2.000 − 1.229 = 771 € = 77 h 6 min');
 const todo=await t('#tcMore');ok(/50,00 €/.test(todo)&&/5 h/.test(todo),'descontada en nómina, separada');
 ok(!/771,00/.test(todo),'el ahorro no se repite si es igual al neto restante');
 await modo('ano');const an=await t('#tcMore');ok(/200,00 €/.test(an)&&/1\.232,00 €/.test(await t('#tcResults')),'año: la cuota pagada en el total y las dos pendientes aparte');ok(/771,00 €/.test(an)&&/: 1/.test(an.replace(/\u00a0/g,' ')),'año: marzo sin ingresos no entra en el ahorro y se avisa');
 await modo('semana');ok((await t('#tcMore')).includes(X('por mes o por año','par mois ou par année')),'semana: el ahorro remite a mes o año');await modo('dia');ok((await t('#tcMore')).includes(X('por mes o por año','par mois ou par année')),'día: igual');
 const es=['Referencia','Guardar','Quitar','Pagadas','Pendientes','Ahorro','nómina','Ingresos','Meses'];
 if(L==='fr'){await modo('ano');await p.evaluate(()=>{document.querySelector('.tcAbout').open=true});await p.waitForTimeout(250);const f=await t('#timeCard');ok(!es.some(w=>f.includes(w)),'francés completo '+es.filter(w=>f.includes(w)));ok(!/\b(tu|ton|tes)\b/i.test(f),'trato de «vous»')}
 let ancho=true;for(const w of [320,360,390,412]){await p.setViewportSize({width:w,height:800});if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.getElementById('timeCard').scrollWidth>document.getElementById('timeCard').clientWidth+1))ancho=false}ok(ancho,'cabe a 320, 360, 390 y 412 px');
 await modo('mes');await p.click('#fNext');await p.waitForTimeout(250);await p.click('#tcForget');await p.waitForTimeout(200);ok(/15,00/.test(await t('#tcRate')),'quitar la referencia');
 await p.click('#tUndo');await p.waitForTimeout(200);ok(/10,00/.test(await t('#tcRate')),'deshacer');
 const antes=JSON.stringify(D().fin);ok(JSON.stringify(await p.evaluate(()=>ADS360_core.getReal().fin))===antes,'los movimientos no cambian');
 await p.evaluate(()=>ADS360_core.reset());ok(await p.evaluate(()=>ADS360_core.getCfg().tcRef)===null,'cambio de cuenta: no pasa a otro usuario');
 ok(!errs.length,'sin errores de JavaScript '+errs.slice(0,2));await c.close()}
console.log('dos móviles');
const est=async()=>(await fetch(SB+'/__state')).json();
const movil=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844}}),p=await c.newPage();await c.addInitScript(sb=>{localStorage.setItem('ads360-sb-config',JSON.stringify({url:sb,key:'sb_publishable_test'}));localStorage.setItem('ads360-pwa-welcome','1')},SB);
 await p.goto(APP);await p.waitForTimeout(800);await p.evaluate(()=>ADS360_core.go('cuenta'));await p.waitForSelector('#acEmail');await p.fill('#acEmail','horas@test.es');await p.fill('#acPw','secreto123');await p.click('#acGo');await p.waitForTimeout(2500);if(await p.isVisible('#acEmail'))throw Error('la cuenta de prueba no ha entrado');return{c,p}};
const A=await movil(),cfg=async()=>{const s=await est(),r=s.rows.filter(x=>x.kind==='cfg');return r.map(x=>x.data).filter(Boolean)};
ok(!(await cfg()).some(x=>'tcRef' in x),'sin usarla, no se envía nada nuevo a la nube');
await A.c.setOffline(true);await A.p.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('timeCard').open=true});await A.p.fill('#tcNet','2000');await A.p.fill('#tcHours','200');await A.p.click('#tcSave');await A.p.waitForTimeout(400);
ok(await A.p.evaluate(()=>ADS360_core.getCfg().tcRef.net)===200000,'guardar sin conexión funciona');
await A.c.setOffline(false);await A.p.evaluate(()=>window.ADS360_sync.sync(true));await A.p.waitForTimeout(1500);
const B=await movil();ok(JSON.stringify(await B.p.evaluate(()=>ADS360_core.getCfg().tcRef))==='{"net":200000,"min":12000}','el segundo móvil la recibe');
await B.p.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('timeCard').open=true});await B.p.click('#tcForget');await B.p.waitForTimeout(300);await B.p.evaluate(()=>window.ADS360_sync.sync(true));await B.p.waitForTimeout(1500);await A.p.evaluate(()=>window.ADS360_sync.sync(true));await A.p.waitForTimeout(1500);
ok(JSON.stringify(await A.p.evaluate(()=>ADS360_core.getCfg().tcRef))==='{}','quitarla también llega al otro móvil');
const k=(await est()).rows.map(r=>r.user_id+r.kind+r.rid);ok(new Set(k).size===k.length,'sin filas duplicadas en la nube');
await b.close();console.log(bad?'FALLOS '+bad:'TODO CORRECTO');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
