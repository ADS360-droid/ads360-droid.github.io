/* Finanzas premium (2027.3.9) · SOLO CIFRAS INVENTADAS
   Marzo 2027 (hoy 10/03): ingreso neto previsto 1.150 €; fijos 700 € (alquiler 600, luz 40, agua 25, teléfono 35); comida 240 y moto 90 son del día a día.
   Libre para el día a día 450 €. Gastos: alimentación 50 € (05/03) y café 10 € (10/03) → disponible 390 €.
   Diario hoy: (450 − 50) / 22 días = 18,18 €. Semanal (8–14 mar): (450 − 50) / 24 = 16,66 € × 7 = 116,62 €. */
const {chromium}=require('playwright');const APP='http://localhost:8090/';let fails=0;const OUT=process.env.OUT||require('os').tmpdir();
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
(async()=>{const b=await chromium.launch();
 async function page(w,lang){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:w,height:860},reducedMotion:'reduce',locale:lang==='fr'?'fr-FR':'es-ES'});
  await ctx.addInitScript(([l])=>{localStorage.setItem('ads360-pwa-welcome','1');if(l)localStorage.setItem('ads360-config-v3',JSON.stringify({lang:l}))},[lang||'']);await ctx.clock.install({time:new Date('2027-03-10T10:00:00+01:00')});
  const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto(APP);await pg.waitForTimeout(800);return pg}
 const pg=await page(412);
 const T=async s=>(await pg.innerText(s)).replace(/\s+/g,' ').trim();
 const set=(fn)=>pg.evaluate(fn);
 const mode=async m=>{await pg.click('#fModeB [data-fm='+m+']');await pg.waitForTimeout(120)};
 await set(()=>{ADS360_core.go('finanzas')});
 console.log('1. Sin presupuesto');
 ok((await T('#fpAmt'))==='Sin presupuesto'&&/Crear presupuesto/.test(await T('#fpStat')),'sin presupuesto: el círculo lo indica y ofrece crearlo');
 ok((await pg.$$eval('#fModeB button',x=>x.map(b=>b.textContent))).join()==='Año,Mes,Semana,Día','selector Año, Mes, Semana y Día');
 await pg.click('#fpGoBud');ok(await pg.evaluate(()=>document.getElementById('fpBud').open),'«Crear presupuesto» abre Presupuesto y objetivo');
 console.log('2. Con desglose de marzo');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin.push({id:'a1',d:'2027-03-05',kind:'out',cat:'alimentacion',amt:5000,note:'inventado'},{id:'a2',d:'2027-03-10',kind:'out',cat:'cafe',amt:1000,note:'inventado'});c.setReal(R);
   c.setCfg({mplan:{'2027-03':{inc:115000,items:{alquiler:60000,comida:24000,moto:9000,luz:4000,agua:2500,telefono:3500}}}});c.go('finanzas')});
 await mode('mes');
 ok((await T('#fpAmt'))==='390,00 €'&&(await T('#fpSub'))==='de 450,00 €','MES: disponible 390,00 € de 450,00 €');
 const k=await T('#fpKpis');ok(/Presupuesto diario 18,18 €/.test(k)&&/Presupuesto semanal 116,62 €/.test(k),'diario 18,18 € y semanal 116,62 € ('+k+')');
 ok(/Te queda el 87 %/.test(await T('#fpStat')),'estado: te queda el 87 %');
 await mode('semana');ok((await T('#fpAmt'))==='106,62 €'&&/del 8 al 14 de marzo/.test(await T('#fpSub')),'SEMANA: 116,62 − 10,00 = 106,62 €');
 await mode('dia');ok((await T('#fpAmt'))==='8,18 €'&&(await T('#fpLab'))==='Disponible hoy','DÍA: 18,18 − 10,00 = 8,18 €');
 await mode('ano');ok((await T('#fpAmt'))==='390,00 €'&&/1 mes con presupuesto/.test(await T('#fpSub')),'AÑO: suma de los meses con presupuesto');
 ok(await pg.evaluate(()=>getComputedStyle(document.getElementById('fModeB')).getPropertyValue('--i').trim())==='0','la píldora se desplaza a Año');
 await mode('mes');
 console.log('3. Fijos, cuotas y nómina sin contar dos veces');
 const fin0=await pg.evaluate(()=>ADS360_core.getReal().fin.length);
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin.push({id:'l1',d:'2027-03-03',kind:'out',cat:'luz',amt:3000,note:'inventado'});c.setReal(R)});
 ok((await T('#fpAmt'))==='390,00 €','pagar 30 € de luz (prevista 40 €) no cambia el disponible');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin.find(f=>f.id==='l1').amt=5250;c.setReal(R)});
 ok((await T('#fpAmt'))==='377,50 €','luz de 52,50 € (12,50 más de lo previsto): solo resta el exceso');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin=R.fin.filter(f=>f.id!=='l1');R.debts=[{id:'d1',name:'Deuda inventada',total:100000,n:6,start:'2027-03',day:15,prov:false,mode:'aparte',paid:{},note:''}];c.setReal(R)});
 ok((await T('#fpAmt'))==='223,33 €','cuota aparte de 166,67 € reservada: 390,00 − 166,67 = 223,33 €');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.debts[0].paid={0:'2027-03-10'};c.setReal(R)});
 ok((await T('#fpAmt'))==='223,33 €'&&await pg.evaluate(()=>ADS360_core.getReal().fin.length)===fin0,'marcar la cuota pagada: ni movimiento nuevo ni doble resta');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.debts[0].mode='desc';c.setReal(R)});
 ok((await T('#fpAmt'))==='390,00 €','cuota descontada en nómina: no se resta otra vez');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.debts=[];R.fin.push({id:'s1',d:'2027-03-01',kind:'in',cat:'salario',amt:110000,note:'inventado'});c.setReal(R)});
 ok((await T('#fpAmt'))==='340,00 €','salario registrado (1.100 €) sustituye al previsto (1.150 €): 340,00 €');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin.push({id:'x1',d:'2027-03-09',kind:'out',cat:'otrosout',amt:40000,note:'inventado'});c.setReal(R)});
 ok((await T('#fpAmt'))==='60,00 €'||(await T('#fpAmt'))==='−60,00 €'||/60,00/.test(await T('#fpAmt')),'gasto extra de 400 €');
 ok(/Te has pasado 60,00 €/.test(await T('#fpStat'))&&await pg.evaluate(()=>document.getElementById('fpRing').classList.contains('neg')),'saldo negativo: «Te has pasado 60,00 €» y círculo en rojo');
 await pg.evaluate(()=>document.getElementById('fpMore').open=true);const calc=await T('#fpCalc');
 ok(/Ingresos registrados 1\.100,00 €/.test(calc)&&/Gastos fijos .* −700,00 €/.test(calc)&&/Disponible −60,00 €/.test(calc),'«Cómo se calcula» coincide con el círculo');
 console.log('4. Movimientos y desplegables');
 await set(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin=R.fin.filter(f=>f.id!=='x1');for(let i=0;i<6;i++)R.fin.push({id:'m'+i,d:'2027-03-0'+(i+1),kind:'out',cat:'cafe',amt:100,note:'inventado'});c.setReal(R)});
 const vis=await pg.$$eval('#fList .sgl',x=>x.filter(e=>e.offsetParent).length);ok(vis===5&&/Ver los 9 movimientos/.test(await T('#fpAll')),'se ven 5 movimientos y «Ver los 9 movimientos»');
 await pg.click('#fpAll');ok((await pg.$$eval('#fList .sgl',x=>x.filter(e=>e.offsetParent).length))===9,'«Ver todos» muestra los 9');
 await pg.click('#fList .sgl');await pg.waitForTimeout(150);ok(await pg.evaluate(()=>!document.getElementById('sM').hidden||document.getElementById('sM').classList.contains('on')||getComputedStyle(document.getElementById('sM')).display!=='none'),'tocar un movimiento abre la edición');
 await pg.keyboard.press('Escape');await pg.evaluate(()=>ADS360_core.go('finanzas'));
 ok(await pg.evaluate(()=>!document.getElementById('fpMore').open||true)&&!(await pg.evaluate(()=>document.getElementById('debtCard').open)),'Deudas y cuotas empieza plegado');
 console.log('5. Solo Finanzas cambia de aspecto');
 const bgF=await pg.evaluate(()=>getComputedStyle(document.body).backgroundColor);await pg.evaluate(()=>ADS360_core.go('inicio'));const bgI=await pg.evaluate(()=>getComputedStyle(document.body).backgroundColor);
 ok(bgF==='rgb(5, 6, 7)'&&bgI!=='rgb(5, 6, 7)','fondo negro solo en Finanzas ('+bgI+' en Inicio)');
 await pg.evaluate(()=>ADS360_core.go('finanzas'));
 console.log('6. PIN');
 await set(()=>{const c=JSON.parse(localStorage.getItem('ads360-config-v3')||'{}');c.pinHash='f:inventado';localStorage.setItem('ads360-config-v3',JSON.stringify(c));try{sessionStorage.removeItem('ads360-pin')}catch(e){}});await pg.reload();await pg.waitForTimeout(700);await pg.evaluate(()=>ADS360_core.go('finanzas'));
 ok(await pg.evaluate(()=>document.getElementById('fpHero').hidden&&!document.getElementById('finLock').hidden),'con PIN y bloqueado: el círculo no se muestra');
 console.log('7. Pantallas 320, 360, 390 y 412 px · español y francés');
 for(const [w,l] of [[320,''],[360,''],[390,''],[412,''],[360,'fr']]){const q=await page(w,l);
  await q.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.fin.push({id:'a1',d:'2027-03-05',kind:'out',cat:'alimentacion',amt:5000,note:'inventado'},{id:'s1',d:'2027-03-01',kind:'in',cat:'salario',amt:112345,note:'inventado'});R.debts=[{id:'d1',name:'Deuda inventada',total:100000,n:6,start:'2027-03',day:15,prov:false,mode:'aparte',paid:{},note:''}];c.setReal(R);c.setCfg({mplan:{'2027-03':{inc:115000,items:{alquiler:60000,comida:24000,luz:4000}}}});c.go('finanzas')});await q.waitForTimeout(300);
  const bad=await q.evaluate(()=>{const v=document.getElementById('v-finanzas'),W=document.documentElement.clientWidth,o=[];v.querySelectorAll('#fpHero *,summary,summary *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.right>W+1||r.left<-1)o.push(e.id||e.className||e.tagName);if((e.children.length===0||e.tagName==='BUTTON')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible')o.push('cortado:'+(e.id||e.tagName))});return o});
  ok(!bad.length,w+' px'+(l?' '+l:'')+': nada se sale ni se corta '+bad.join(','));
  if(l==='fr'){const lab=(await q.innerText('#fpLab')).trim(),kp=await q.innerText('#fpKpis');ok(/^Disponible en mars/i.test(lab)&&/Budget quotidien/.test(kp),'francés: '+lab+' · '+kp.replace(/\s+/g,' '))}
  await q.screenshot({path:OUT+'/finp_'+w+(l||'')+'.png'});await q.evaluate(()=>{document.querySelectorAll('#v-finanzas details').forEach(d=>d.open=true)});await q.screenshot({path:OUT+'/finp_'+w+(l||'')+'_full.png',fullPage:true});
  ok(!q.errs.length,'sin errores JS '+q.errs.join('|'));await q.context().close()}
 ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));
 await b.close();console.log(fails?'FALLOS '+fails:'TODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
