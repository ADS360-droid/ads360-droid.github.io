/* 2027.3.11 · Presupuesto y objetivo · SOLO CIFRAS INVENTADAS (no son datos de ningún usuario)
   Marzo 2027 (hoy 10/03). Desglose: ingreso neto previsto 1.150 €; alquiler 600, comida 240, luz 40 → 880 €.
   Presupuesto general guardado de 1.100 € (no debe verse ni usarse en marzo, que tiene desglose).
   Deuda inventada de 600 € en 6 cuotas de 100 € «aparte».
   - Sin nómina: ingresos 1.150 (previstos) · gastos previstos 880 · cuota 100 → ahorro posible 170 €.
   - Nómina registrada de 1.200 € → sustituye al previsto: ahorro 220 €.
   - Luz de 52,50 € (12,50 más de lo previsto) → gastos previstos 892,50 €: ahorro 207,50 €.
   - Pagar la cuota no crea movimiento ni se resta dos veces. Cuota descontada en nómina: no se resta (ahorro 307,50 €).
   - Abril (sin desglose): se ve y se usa el presupuesto general (1.100 €) y la cuota aparte de abril (100 €).
   Uso: node tests/e2e-presupuesto.js [url] [carpeta-capturas]  ·  IDIOMA=fr para francés */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/',SH=process.argv[3]||'',FR=process.env.IDIOMA==='fr';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
(async()=>{const b=await chromium.launch();
 /* navegador en inglés a propósito: los meses tienen que salir igualmente en español (o en francés) */
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:800},locale:'en-US',reducedMotion:'reduce'});await ctx.route(/supabase\.co/,r=>r.abort());
 await ctx.addInitScript(fr=>{if(sessionStorage.getItem('seed'))return;sessionStorage.setItem('seed','1');localStorage.setItem('ads360-pwa-welcome','1');
  localStorage.setItem('ads360-config-v3',JSON.stringify(Object.assign({theme:'dark',budget:110000,mplan:{'2027-03':{inc:115000,items:{alquiler:60000,comida:24000,luz:4000}}}},fr?{lang:'fr'}:{})));
  localStorage.setItem('ads360-tacografo-v1',JSON.stringify({jor:[{id:'jx',sd:'2027-03-01',st:'06:00',ed:'2027-03-01',et:'15:00',seg:[],prev:'si'}],free:{},fuel:[{id:'fu',d:'2027-03-02',t:'08:00',km:1000,gas:300,plate:'1234ABC'}],trips:[],nights:[],veh:[],comp:{},
   fin:[{id:'a1',d:'2027-03-01',kind:'out',cat:'alquiler',amt:60000,note:'inventado'},{id:'c1',d:'2027-03-02',kind:'out',cat:'alimentacion',amt:3000,note:'inventado'}],
   debts:[{id:'d1',name:'Deuda inventada',total:60000,n:6,start:'2027-03',day:15,prov:false,mode:'aparte',paid:{},note:''}]}))},FR);
 await ctx.clock.install({time:new Date('2027-03-10T10:00:00+01:00')});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto(APP);await pg.waitForTimeout(1200);
 const T=async s=>(await pg.innerText(s)).replace(/\s+/g,' ').trim();
 const real=()=>pg.evaluate(()=>JSON.parse(JSON.stringify(ADS360_core.getReal())));
 const set=fn=>pg.evaluate(fn);
 const L=FR?{inc:'Revenus',prev:'Dépenses prévues',cuo:'Échéances de dettes',disp:'Disponible à dépenser',sav:'Épargne possible',goal:'Objectif d’épargne',mar:'Mars 2027',abr:'Avril 2027',feb:'Février 2027',pv:'Prévus dans la répartition',sust:'Enregistrés · remplacent le prévu',ded:'Prélevées sur le salaire'}
  :{inc:'Ingresos',prev:'Gastos previstos',cuo:'Cuotas de deudas',disp:'Disponible para gastar',sav:'Ahorro posible',goal:'Objetivo de ahorro',mar:'Marzo 2027',abr:'Abril 2027',feb:'Febrero 2027',pv:'Previstos en el desglose',sust:'Registrados · sustituyen al previsto',ded:'Descontadas en nómina'};
 const R0=await real();
 await set(()=>{ADS360_core.go('finanzas');document.getElementById('fpBud').open=true});await pg.waitForTimeout(250);
 console.log('1. Mes en '+(FR?'francés':'español')+' y presupuesto general oculto con desglose'+(FR?' · francés':''));
 ok((await T('#fMLab'))===L.mar,'mes «'+L.mar+'» con el navegador en inglés (antes: «March 2027»)');
 ok(!(await pg.$('#fpBud input[type=month]')),'sin selector de mes nativo en el apartado');
 ok(!(await pg.isVisible('#fBud')),'marzo tiene desglose: el presupuesto general (1.100 €) no se muestra');
 let s=await T('#bSum');ok(!/1\.100,00/.test(s),'ni se usa en el resumen');
 console.log('2. Cálculo automático'+(FR?' · francés':''));
 ok(s.includes(L.inc)&&/1\.150,00 €/.test(s)&&s.includes(L.pv),'ingresos 1.150 € (previstos: aún no hay nómina)');
 ok(s.includes(L.prev)&&/880,00 €/.test(s),'gastos previstos 880 € (lo registrado cubre lo previsto)');
 ok(s.includes(L.cuo)&&/100,00 €/.test(s),'cuota de la deuda: 100 € una vez');
 const tile=async k=>(await pg.$$eval('#bSum .btiles>div',x=>x.map(e=>e.innerText.replace(/\s+/g,' ').trim()))).find(x=>x.startsWith(k))||'';
 ok(/170,00 €$/.test(await tile(L.sav)),'ahorro posible 170 € = 1.150 − 880 − 100 ('+await tile(L.sav)+')');
 ok((await tile(L.disp)).endsWith(await T('#fpAmt')),'«Disponible para gastar» coincide con el círculo ('+await T('#fpAmt')+')');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin.push({id:'s1',d:'2027-03-05',kind:'in',cat:'salario',amt:120000,note:'inventado'});c.setReal(R)});await pg.waitForTimeout(150);
 s=await T('#bSum');ok(/1\.200,00 €/.test(s)&&s.includes(L.sust)&&/220,00 €$/.test(await tile(L.sav)),'nómina de 1.200 € registrada: sustituye al previsto sin escribirla otra vez · ahorro 220 €');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin.push({id:'l1',d:'2027-03-08',kind:'out',cat:'luz',amt:5250,note:'inventado'});c.setReal(R)});await pg.waitForTimeout(150);
 s=await T('#bSum');ok(/892,50 €/.test(s)&&/207,50 €$/.test(await tile(L.sav)),'luz de 52,50 € (prevista 40): solo cuenta el exceso · gastos 892,50 € · ahorro 207,50 €');
 ok((await tile(L.disp)).endsWith(await T('#fpAmt')),'el disponible sigue coincidiendo con el círculo ('+await T('#fpAmt')+')');
 console.log('3. Deudas y cuotas sin duplicar'+(FR?' · francés':''));
 const n0=(await real()).fin.length;await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.debts[0].paid={0:'2027-03-10'};c.setReal(R)});await pg.waitForTimeout(150);
 ok((await real()).fin.length===n0&&/207,50 €$/.test(await tile(L.sav)),'cuota pagada: ni movimiento nuevo ni doble resta (ahorro 207,50 €)');
 await set(()=>{document.getElementById('debtCard').open=true});ok(/207,50 €/.test(await T('#dbPlan')),'la previsión de «Deudas y cuotas» da el mismo resultado (207,50 €)');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.debts[0].mode='desc';c.setReal(R)});await pg.waitForTimeout(150);
 s=await T('#bSum');ok(s.includes(L.ded)&&!s.includes(L.cuo)&&/307,50 €$/.test(await tile(L.sav)),'cuota descontada en nómina: se muestra aparte y no se resta otra vez · ahorro 307,50 €');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.debts[0].mode='aparte';c.setReal(R)});
 console.log('4. Objetivo de ahorro opcional y editable'+(FR?' · francés':''));
 ok(!(await pg.$('#bSum .bgoal')),'sin objetivo: no aparece');
 await pg.fill('#fGoal','150');await pg.press('#fGoal','Tab');await pg.waitForTimeout(200);
 ok(await pg.evaluate(()=>ADS360_core.getCfg().saveGoal)===15000,'se guarda solo al salir del campo (150 €), sin botón «Guardar»');
 s=await T('#bSum .bgoal');ok(s.includes(L.goal)&&/150,00 €/.test(s)&&(FR?/Objectif atteint : il vous reste 57,50 €/:/Objetivo cumplido: te sobran 57,50 €/).test(s),'207,50 € ≥ 150 €: «cumplido, te sobran 57,50 €»');
 if(SH)await (await pg.$('#fpBud')).screenshot({path:SH+'/presupuesto-marzo'+(FR?'-fr':'')+'.png'});
 await pg.fill('#fGoal','300');await pg.press('#fGoal','Tab');await pg.waitForTimeout(200);
 ok((FR?/Il vous manque 92,50 €/:/Te faltan 92,50 €/).test(await T('#bSum .bgoal')),'objetivo 300 €: «te faltan 92,50 €»');
 await pg.fill('#fGoal','abc');await pg.press('#fGoal','Tab');await pg.waitForTimeout(200);
 ok(await pg.evaluate(()=>ADS360_core.getCfg().saveGoal)===30000&&(await pg.inputValue('#fGoal'))==='300,00','importe no válido: no se guarda y se restaura 300,00');
 await pg.fill('#fGoal','');await pg.press('#fGoal','Tab');await pg.waitForTimeout(200);
 ok(await pg.evaluate(()=>ADS360_core.getCfg().saveGoal)==null&&!(await pg.$('#bSum .bgoal')),'campo vacío: objetivo quitado (es opcional)');
 await pg.fill('#fGoal','150');await pg.press('#fGoal','Tab');await pg.waitForTimeout(150);
 console.log('5. Mes sin desglose: presupuesto general'+(FR?' · francés':''));
 await pg.click('#fMNext');await pg.waitForTimeout(200);
 ok((await T('#fMLab'))===L.abr&&(await T('#fLab')).includes(L.abr),'› pasa a '+L.abr+' (también arriba)');
 ok(await pg.isVisible('#fBud')&&(await pg.inputValue('#fBud'))==='1100,00','abril sin desglose: aparece el presupuesto general (1.100 €)');
 s=await T('#bSum');ok(/1\.100,00 €/.test(s)&&/100,00 €/.test(s),'resumen de abril: presupuesto 1.100 € y cuota de abril 100 €');
 ok((await tile(L.disp)).endsWith('1.000,00 €')&&(await T('#fpAmt'))==='1.000,00 €','disponible 1.000 € = 1.100 − 100 de cuota (el círculo también reserva la cuota)');
 await pg.fill('#fBud','1.250');await pg.press('#fBud','Tab');await pg.waitForTimeout(200);
 ok(await pg.evaluate(()=>ADS360_core.getCfg().budget)===125000&&(await tile(L.disp)).endsWith('1.150,00 €'),'editar el presupuesto general (1.250 €) recalcula al momento');
 await pg.click('#fMPrev');await pg.click('#fMPrev');await pg.waitForTimeout(200);ok((await T('#fMLab'))===L.feb,'‹ ‹ vuelve a '+L.feb);
 await pg.click('#fMNext');await pg.waitForTimeout(150);
 console.log('6. Registros conservados'+(FR?' · francés':''));
 const R1=await real();
 ok(JSON.stringify(R1.jor)===JSON.stringify(R0.jor)&&JSON.stringify(R1.fuel)===JSON.stringify(R0.fuel),'jornadas y gasoil sin cambios');
 ok(R1.fin.length===R0.fin.length+2&&R0.fin.every(f=>JSON.stringify(R1.fin.find(x=>x.id===f.id))===JSON.stringify(f)),'movimientos originales intactos (solo los 2 añadidos por la prueba)');
 ok(JSON.stringify(await pg.evaluate(()=>ADS360_core.getCfg().mplan))===JSON.stringify({'2027-03':{inc:115000,items:{alquiler:60000,comida:24000,luz:4000}}}),'el desglose de marzo no cambia');
 await pg.reload();await pg.waitForTimeout(1000);
 ok(await pg.evaluate(()=>ADS360_core.getCfg().saveGoal===15000&&ADS360_core.getCfg().budget===125000),'objetivo y presupuesto siguen guardados tras recargar');
 const ov=await pg.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('fpBud').open=true;return[...document.querySelectorAll('#fpBud *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length});
 ok(ov===0,'nada se sale de la pantalla a 360 px');
 ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));
 await b.close();console.log(fails?'\n✘ '+fails+' fallo(s)':'\nTODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
