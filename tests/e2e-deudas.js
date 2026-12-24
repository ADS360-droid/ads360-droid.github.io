/* Presupuesto mensual, deudas y cuotas · SOLO CIFRAS INVENTADAS (no son datos de ningún usuario)
   Marzo 2027: ingreso neto 1.150 €; gastos base 1.030 € (alquiler 600, comida 240, moto 90, luz 40, agua 25, teléfono 35) → margen 120 €.
   Deuda inventada de 1.000 € en 6 cuotas: 5 × 166,67 + 166,65.
   Cuota aparte → 1.196,67 € de gastos · faltante 46,67 €. Cuota ya descontada → quedan 120 €. */
const {chromium}=require('playwright');const APP='http://localhost:8090/';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
async function perfil(b){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:412,height:900},acceptDownloads:true});
 await ctx.addInitScript(()=>{localStorage.setItem('ads360-sb-config',JSON.stringify({url:'http://127.0.0.1:8091',key:'sb_publishable_test'}));localStorage.setItem('ads360-pwa-welcome','1')});await ctx.clock.install({time:new Date('2027-03-10T10:00:00+01:00')});
 const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto(APP);await pg.waitForTimeout(800);return {ctx,pg}}
(async()=>{const b=await chromium.launch();const {pg}=await perfil(b);
 /* En móvil cada fila muestra etiquetas («Previsto 600,00 €»); se quitan para comparar las cifras */
 const t=async s=>(await pg.innerText(s)).replace(/\s+/g,' ').replace(/(Previsto|Gastado|Queda|Saldo) (?=[\d−-])/g,'');
 const addFin=(id,d,cat,amt)=>pg.evaluate(([id,d,cat,amt])=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin.push({id,d,kind:'out',cat,amt,note:'inventado'});c.setReal(R)},[id,d,cat,amt]);
 await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.jor.push({id:'jx1',sd:'2027-03-01',st:'06:00',ed:'2027-03-01',et:'15:00',seg:[],prev:'si'});R.fin.push({id:'fprev',d:'2027-02-20',kind:'out',cat:'otrosout',amt:1000,note:''});c.setReal(R);c.go('finanzas');document.querySelectorAll('#fpBud,#fpMore').forEach(d=>d.open=true)});
 console.log('1. Presupuesto mensual');
 ok((await t('#fMLab'))==='Marzo 2027','selector de mes en español en «Presupuesto y objetivo» (Marzo 2027)');
 await pg.click('#fMNext');ok((await t('#fLab')).includes('Abril 2027')&&(await t('#fMLab'))==='Abril 2027','› pasa a Abril 2027');
 await pg.click('#fMPrev');
 ok((await t('#mpBox')).includes('no tiene desglose propio'),'campos vacíos: ningún mes tiene presupuesto de serie');
 await pg.click('#mpNew');ok((await pg.inputValue('#mpInc'))===''&&(await pg.inputValue('#mp_alquiler'))==='','formulario vacío');
 await pg.fill('#mpInc','1150');for(const [k,v] of [['alquiler','600'],['comida','240'],['moto','90'],['luz','40'],['agua','25'],['telefono','35']])await pg.fill('#mp_'+k,v);
 await pg.click('#mpSave');await pg.waitForTimeout(150);let mp=await t('#mpBox');
 ok(/Total gastos base 1\.030,00 € 0,00 € 1\.030,00 €/.test(mp),'total 1.030 €');ok(/Ingresos Previstos en el desglose 1\.150,00 €/.test(await t('#bSum'))&&/Ahorro posible 120,00 €/.test(await t('#bSum')),'resumen: ingreso previsto 1.150 € · ahorro posible 120 €');
 await addFin('a1','2027-03-01','alquiler',60000);await addFin('l1','2027-03-08','luz',5250);
 await addFin('c1','2027-03-02','alimentacion',3500);await addFin('c2','2027-03-04','cafe',450);await addFin('c3','2027-03-09','alimentacion',5200);
 mp=await t('#mpBox');
 ok(/Alquiler 600,00 € 600,00 € 0,00 €/.test(mp),'gasto real de alquiler cubre lo previsto (queda 0 €)');
 ok(/Luz 40,00 € 52,50 € Exceso 12,50 €/.test(mp),'luz por encima: «Exceso 12,50 €»');
 ok(/Comida 240,00 € 91,50 € 148,50 €/.test(mp)&&/Queda para el mes 148,50 €/.test(mp)&&/Días restantes 22/.test(mp)&&/Media diaria disponible 6,75 €\/día/.test(mp),'comida: queda 148,50 € · 22 días · 6,75 €/día');
 ok(/1–7 mar 54,19 € 39,50 € 14,69 €/.test(mp)&&/8–14 mar 54,19 € 52,00 € 2,19 €/.test(mp)&&/29–31 mar 23,24 €/.test(mp),'saldo por bloque semanal');
 await pg.click('#fMNext');ok((await t('#mpBox')).includes('Abril 2027 no tiene desglose propio'),'abril no copia el presupuesto de marzo');
 await pg.click('#fMPrev');
 console.log('2. Deudas y cuotas');
 await pg.click('#debtCard > summary');await pg.click('[data-dbnew]');ok((await pg.inputValue('#dbTot'))===''&&(await pg.inputValue('#dbN'))==='','formulario de deuda vacío');
 await pg.fill('#dbName','Deuda inventada');await pg.fill('#dbTot','1.000');await pg.fill('#dbN','6');await pg.selectOption('#dbStartM','03');await pg.selectOption('#dbStartY','2027');ok((await pg.$$eval('#dbStartM option',o=>o.map(x=>x.textContent))).join()==='Enero,Febrero,Marzo,Abril,Mayo,Junio,Julio,Agosto,Septiembre,Octubre,Noviembre,Diciembre','mes de la primera cuota con los meses en español');
 ok((await t('#dbPrev')).includes('5 cuotas de 166,67 € y una última de 166,65 €'),'última cuota ajustada: suma exacta 1.000 €');
 await pg.click('#dbSave');await pg.waitForTimeout(150);
 const d=await pg.evaluate(()=>ADS360_core.getReal().debts[0]);ok(d.total===100000&&!Object.keys(d.paid).length,'sin pagos automáticos');
 // la luz se pasa 12,50: quitarla para comparar con el plan puro
 await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin=R.fin.filter(f=>f.id!=='l1');c.setReal(R)});
 let plan=await t('#dbPlan');console.log('    [aparte] '+plan);
 ok(/Gastos previstos 1\.196,67 €/.test(plan)&&/Faltante −46,67 €/.test(plan),'CUOTA APARTE: 1.196,67 € previstos · faltante 46,67 €');
 ok(!/166,67/.test(await t('#mpBox')),'la cuota no entra en los gastos base');
 const n0=await pg.evaluate(()=>ADS360_core.getReal().fin.length),k0=await t('#fKpis');await pg.click('[data-dbpay$="|0"]');await pg.waitForTimeout(150);
 ok(await pg.evaluate(()=>ADS360_core.getReal().fin.length)===n0&&(await t('#fKpis'))===k0&&/Faltante −46,67 €/.test(await t('#dbPlan')),'PAGO SIN DUPLICADOS: ni movimiento nuevo ni doble resta');
 let l=await t('#dbList');ok(/Pagado 166,67 € · 1\/6/.test(l)&&/Saldo restante 833,33 €/.test(l)&&/Cuotas pendientes 5/.test(l),'pagadas 1 · pendientes 5 · saldo 833,33 €');
 await pg.click('[data-dbpay$="|1"]');await pg.click('#cOk');await pg.waitForTimeout(200);
 ok((await pg.evaluate(()=>ADS360_core.getReal().fin.length))===n0&&/Faltante −213,34 €/.test(await t('#dbPlan')),'adelanto en marzo sin movimiento duplicado');
 await pg.click('[data-dbpay$="|1"]');await pg.click('#cOk');await pg.waitForTimeout(200);
 ok(/Faltante −46,67 €/.test(await t('#dbPlan')),'deshacer adelanto restaura la previsión');
 await pg.click('[data-dbedit]');await pg.click('[data-dbm=desc]');await pg.click('#dbSave');await pg.waitForTimeout(150);plan=await t('#dbPlan');console.log('    [descontada] '+plan);
 ok(/Gastos previstos 1\.030,00 €/.test(plan)&&/Sobrante 120,00 €/.test(plan),'CUOTA YA DESCONTADA: no se resta otra vez · quedan 120 €');
 console.log('3. Partes de empresa');
 const st=await pg.evaluate(()=>({debts:ADS360_core.getReal().debts,mplan:ADS360_core.getCfg().mplan}));
 await pg.evaluate(()=>ADS360_core.go('descargas'));await pg.click('[data-dm=empresa]');await pg.click('[data-dp=mes]');await pg.waitForTimeout(200);
 for(const k of ['jor','kms','cons','noct','viajes']){const c=pg.locator('[data-dd='+k+']');if(await c.count()&&!(await c.isChecked()))await c.check()}
 ok(await pg.locator('[data-dd=fin],[data-dd=est],[data-dd=notas]').count()===0,'el modo empresa no ofrece documentos privados');
 await pg.click('#dlGo');await pg.waitForTimeout(800);const doc=await pg.innerText('#pvPages');
 ok(/Resumen de jornadas/i.test(doc)&&/01\/03\/2027|1\/3\/2027|06:00/.test(doc),'el parte de empresa de marzo incluye la jornada');
 ok(!/Deuda inventada|166,6|833,33|Cuota|deuda|presupuesto|1\.030,00|1\.150|Margen|Ingreso neto/i.test(doc),'el parte de empresa no contiene deuda, cuotas ni presupuesto');
 console.log('4. Exportación y restauración en un perfil de prueba nuevo');
 await pg.reload();await pg.waitForTimeout(800);ok(await pg.evaluate(()=>ADS360_core.getReal().debts.length===1&&ADS360_core.getReal().jor.length===1&&!!ADS360_core.getCfg().mplan['2027-03']),'tras recargar, jornadas, deuda y presupuesto siguen guardados (regresión de carga)');await pg.evaluate(()=>ADS360_core.go('copias'));const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#bExp')]);const file=await dl.path();
 const J=JSON.parse(require('fs').readFileSync(file,'utf8'));ok(J.debts.length===1&&J.cfg.mplan['2027-03'],'la copia personal (JSON) incluye deuda y presupuesto');
 const P2=await perfil(b),q=P2.pg;await q.evaluate(()=>ADS360_core.go('copias'));await q.setInputFiles('#fImp',file);await q.waitForTimeout(300);await q.click('#cOk');await q.waitForTimeout(300);
 const st2=await q.evaluate(()=>({debts:ADS360_core.getReal().debts,mplan:ADS360_core.getCfg().mplan,fin:ADS360_core.getReal().fin.length,jor:ADS360_core.getReal().jor.length}));
 ok(JSON.stringify(st2.debts)===JSON.stringify(st.debts)&&JSON.stringify(st2.mplan)===JSON.stringify(st.mplan)&&st2.jor===1,'perfil nuevo restaurado: deuda, cuota pagada, presupuesto y registros idénticos');
 await q.evaluate(()=>ADS360_core.go('finanzas'));await q.click('#debtCard > summary');const p2=(await q.innerText('#dbPlan')).replace(/\s+/g,' ');ok(/Sobrante 120,00 €/.test(p2),'tras restaurar, la previsión coincide');
 for(const x of [pg,q])ok(!x.errs.length,'sin errores JS '+x.errs.join('|'));
 await b.close();console.log(fails?'FALLOS '+fails:'TODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
