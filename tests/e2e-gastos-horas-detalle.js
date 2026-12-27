/* 2027.3.14 · Cada gasto con su tiempo, cuotas una sola vez, neto restante, porcentajes y tiempo al apuntar · SOLO DATOS INVENTADOS
   node tests/e2e-gastos-horas-detalle.js [url] */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/';
let bad=0;const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)bad++};const plano=s=>s.replace(/\s+/g,' ').trim();
const F=(id,d,cat,amt,note)=>({id,d,kind:'out',cat,amt,note:note||''});
/* Referencia 2.000 € y 200 h: 10 €/h. Marzo de 2027 en curso. */
const D=()=>({jor:[],free:{},fuel:[],trips:[],nights:[],veh:[],comp:{},fin:[F('viv','2027-03-01','vivienda',69900,'Piso de ejemplo'),F('com','2027-03-03','alimentacion',12000),F('caf','2027-03-10','cafe',250),F('gas','2027-03-09','combpers',4000),F('mot','2027-03-09','moto',6000),F('luz','2027-02-10','luz',5000),F('tel','2027-03-04','telefono',3000),F('com2','2027-03-10','otrosout',8000,'Botas <b>de prueba</b>')],
 debts:[{id:'dA',name:'Ejemplo aparte',total:30000,n:3,start:'2027-02',day:10,mode:'aparte',paid:{1:'2027-03-10'},note:''},{id:'dN',name:'Ejemplo nómina',total:10000,n:2,start:'2027-03',day:10,mode:'desc',paid:{},note:''}]});
(async()=>{const b=await chromium.launch();
for(const L of ['es','fr']){console.log(L);const X=(es,fr)=>L==='es'?es:fr;
 const c=await b.newContext({viewport:{width:360,height:800},serviceWorkers:'block',reducedMotion:'reduce'});await c.route(/supabase\.co/,r=>r.abort());await c.clock.install({time:new Date('2027-03-10T20:00:00+01:00')});
 await c.addInitScript(([d,L])=>{localStorage.setItem('ads360-pwa-welcome','1');sessionStorage.setItem('ads360-splash','1');if(!localStorage.getItem('ads360-tacografo-v1')){localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-config-v3',JSON.stringify({lang:L,theme:'dark'}))}},[D(),L]);
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(APP);
 const pausa=()=>p.waitForTimeout(200),t=async s=>plano(await p.innerText(s)),modo=async k=>{await p.click('[data-fm="'+k+'"]');await pausa()};
 const fila=async k=>plano(await p.locator('#tcTab tr:has([data-tccat="'+k+'"])').innerText());
 await p.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('timeCard').open=true});await pausa();
 ok(/—/.test(await t('#tcTab'))&&await p.isVisible('#tcTot .tcWarning'),'sin neto ni horas: avisa y no inventa tiempo');
 await p.fill('#tcNet','2000');await p.fill('#tcHours','200');await p.click('#tcSave');await pausa();
 /* 699+120+2,50+40+60+30+80 = 1.031,50 + cuota pagada 100 = 1.131,50 */
 const tot=await t('#tcTot');ok(/1\.131,50 €/.test(tot)&&/113 h 9 min/.test(tot),'mes: gastos + cuota pagada = 1.131,50 € = 113 h 9 min');
 ok(/56,5[78] %/.test(tot)&&/868,50 €/.test(tot)&&/86 h 51 min/.test(tot),'quedan 868,50 € = 86 h 51 min');
 ok(/69 h 54 min/.test(await fila('alquiler'))&&/35,0 %/.test(await fila('alquiler')),'vivienda: 699 € = 69 h 54 min = 35,0 % del neto');
 ok(/40,00 €.*4 h/.test(await fila('combpers'))&&/60,00 €.*6 h/.test(await fila('transporte')),'combustible y moto por separado');
 ok(/100,00 €.*5,0 %.*10 h/.test(await fila('cuota')),'cuota: 100 € = 5,0 % = 10 h');
 ok(!/50,00 €/.test(await t('#tcTab')),'la descontada en nómina no entra en el total');
 ok(await p.locator('#tcTab .tcItem').count()===0,'cerrado: solo categorías');
 await p.click('[data-tccat="alquiler"]');await pausa();const it=plano(await p.innerText('#tcTab .tcItem'));
 ok(/Piso de ejemplo/.test(it)&&it.includes(X('Vivienda','Logement'))&&/699,00 €/.test(it)&&/69 h 54 min/.test(it),'cada gasto: concepto, categoría, importe y tiempo · '+it);
 ok(await p.evaluate(()=>document.activeElement.dataset.tccat)==='alquiler'&&await p.getAttribute('[data-tccat="alquiler"]','aria-expanded')==='true','el foco se queda en la categoría abierta');
 await p.click('[data-tccat="cuota"]');await p.click('[data-tccat="otros"]');await pausa();ok(/Ejemplo aparte/.test(await t('#tcTab'))&&/2\/3/.test(await t('#tcTab')),'la cuota sale con el nombre de la deuda');
 ok((await t('#tcTab')).includes('Botas <b>de prueba</b>'),'una nota con símbolos se muestra como texto');
 /* editar desde el detalle */
 await p.click('#tcTab [data-fin="viv"]');await pausa();ok(/69 h 54 min/.test(await t('#mWork')),'el formulario enseña el tiempo');
 await p.fill('#mAmt','700');ok(/70 h/.test(await t('#mWork'))&&/35,0 %/.test(await t('#mWork')),'cambia mientras se escribe');
 await p.click('#fM [type=submit]');await pausa();ok(/70 h/.test(await t('#tMsg')),'al guardar: '+await t('#tMsg'));ok(/1\.132,50 €/.test(await t('#tcTot'))&&/113 h 15 min/.test(await t('#tcTot')),'editar recalcula');
 await p.click('#tUndo');await pausa();ok(/1\.131,50 €/.test(await t('#tcTot')),'deshacer también');
 /* añadir y eliminar */
 await p.evaluate(()=>document.querySelector('#fpHero [data-addfin=out]').click());await pausa();ok(!(await p.isVisible('#mWork')),'sin importe no hay tiempo');await p.fill('#mAmt','25,50');ok(/2 h 33 min/.test(await t('#mWork')),'25,50 € = 2 h 33 min');
 await p.click('#mKind [data-k=in]');ok(!(await p.isVisible('#mWork')),'en un ingreso no aparece');await p.click('#mKind [data-k=out]');await p.click('#mCats [data-mc=cafe]');await p.click('#fM [type=submit]');await pausa();
 ok(/1\.157,00 €/.test(await t('#tcTot'))&&/115 h 42 min/.test(await t('#tcTot')),'añadir recalcula');
 await p.click('[data-tccat="comida"]');await pausa();await p.locator('#tcTab .tcItem',{hasText:'25,50'}).locator('button').click();await p.click('#bMDel');await p.click('#cOk');await pausa();ok(/1\.131,50 €/.test(await t('#tcTot')),'eliminar recalcula');
 /* periodos: 10/03 es miércoles */
 await modo('dia');let z=await t('#tcTot');ok(/182,50 €/.test(z)&&/18 h 15 min/.test(z)&&/868,50 €/.test(z)&&z.includes(X('Neto restante estimado · Marzo 2027','Net restant estimé · Mars 2027')),'día: 2,50 + 80 + cuota 100; queda lo del mes');
 await modo('semana');z=await t('#tcTot');ok(/282,50 €/.test(z)&&/28 h 15 min/.test(z),'semana: + combustible 40 y moto 60');
 await modo('ano');z=await t('#tcTot');ok(/1\.181,50 €/.test(z)&&/118 h 9 min/.test(z)&&/2\.818,50 €/.test(z)&&/: 2 · 4\.000,00 €/.test(z.replace(/ :/g,':')),'año: febrero y marzo, 4.000 − 1.181,50 = 2.818,50 €');
 ok(/29,54 %/.test(z),'año: porcentaje sobre los dos meses con datos');
 /* cuotas: marcar pagada la pendiente de febrero, sin duplicar */
 ok(/200,00 €/.test(await t('#tcMore')),'dos cuotas pendientes fuera del total');
 await modo('mes');await p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.debts[0].paid[0]='2027-03-10';c.setReal(s)});await pausa();z=await t('#tcTot');ok(/1\.231,50 €/.test(z),'pagar otra cuota suma 100 € una vez');
 ok(await p.locator('#tcPair button').count()===0,'sin pregunta de repetido');
 await p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.fin.push({id:'rep',d:'2027-03-09',kind:'out',cat:'otrosout',amt:10000,note:''});c.setReal(s)});await pausa();ok(/100,00 €/.test(await t('#tcPair')),'cuota anotada también en Movimientos: pregunta si es el mismo pago');
 await p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.fin.pop();c.setReal(s)});
 /* cada cuota con su tiempo en Deudas */
 await p.evaluate(()=>{document.getElementById('debtCard').open=true});const dw=await p.locator('#dbList .dbrow .workCost').allInnerTexts();ok(dw.length===3&&dw.every(x=>/10 h/.test(x)),'Deudas: cada cuota aparte con su tiempo, las de nómina no');
 ok(await p.locator('#fList .workCost').count()===7,'Movimientos: el tiempo en todos los gastos');
 await p.click('#tcPlanned');await pausa();ok(await p.locator('#fList .workCost').count()===7,'también en la vista de presupuesto');await p.click('#tcActual');
 if(L==='fr'){for(const k of ['alquiler','comida','cuota','otros'])if(await p.getAttribute('[data-tccat="'+k+'"]','aria-expanded')!=='true')await p.click('[data-tccat="'+k+'"]');await p.evaluate(()=>{document.querySelector('.tcAbout').open=true});await pausa();const f=await t('#timeCard'),es=['Compras','Combustible ','Cuota','Neto restante','Gastos','Cada','Contarán','Alimentación','pagada','del neto'];ok(!es.some(w=>f.includes(w)),'francés completo '+es.filter(w=>f.includes(w)))}
 let ancho=true;for(const w of [320,360,390,412]){await p.setViewportSize({width:w,height:800});if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.getElementById('timeCard').scrollWidth>document.getElementById('timeCard').clientWidth+1))ancho=false}ok(ancho,'cabe a 320, 360, 390 y 412 px');
 if(process.env.CAP){await p.setViewportSize({width:390,height:844});await p.locator('#timeCard').screenshot({path:process.env.CAP+'-'+L+'.png'});await p.evaluate(()=>document.querySelector('#fpHero [data-addfin=out]').click());await p.fill('#mAmt','699');await pausa();await p.screenshot({path:process.env.CAP+'-form-'+L+'.png'});await p.click('#sM [data-close]')}
 /* PIN: nada a la vista */
 await p.evaluate(()=>{ADS360_core.getCfg().pinHash='solo-prueba';ADS360_core.go('finanzas')});await pausa();ok(await p.evaluate(()=>document.getElementById('timeCard').hidden&&!document.getElementById('tcResults').textContent.trim()&&!document.querySelector('#fList .workCost')),'con PIN no queda nada a la vista');
 ok(!errs.length,'sin errores de JavaScript '+errs.slice(0,2));await c.close()}
await b.close();console.log(bad?'FALLOS '+bad:'TODO CORRECTO');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
