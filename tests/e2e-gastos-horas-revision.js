/* 2027.3.15 · Regresión de la revisión independiente de ChatGPT sobre 64f868d · SOLO DATOS INVENTADOS
   Cada caso parte de datos propios y compara el texto exacto de las celdas del total. node tests/e2e-gastos-horas-revision.js [url] */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/';
let bad=0;const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)bad++};const plano=s=>s.replace(/\s+/g,' ').trim();
const igual=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+(JSON.stringify(a)===JSON.stringify(b)?'':' · sale '+JSON.stringify(a)+' · se espera '+JSON.stringify(b)));
const G=(id,d,amt,cat,note)=>({id,d,kind:'out',cat:cat||'otrosout',amt,note:note||''}),N=(id,d,amt)=>({id,d,kind:'in',cat:'salario',amt,note:''});
const jor=(d)=>({id:'j'+d,sd:d,st:'07:00',ed:d,et:'17:00',prev:'si',seg:[{id:'a'+d,type:'cond',sd:d,st:'07:00',ed:d,et:'13:00'},{id:'b'+d,type:'otros',sd:d,st:'13:00',ed:d,et:'17:00'}]});
const mes=(m,n)=>Array.from({length:n},(_,i)=>jor(m+'-'+String(i+1).padStart(2,'0')));
const deuda=(paid,x)=>Object.assign({id:'dA',name:'Ejemplo de deuda',total:30000,n:3,start:'2027-02',day:10,mode:'aparte',paid,note:''},x);
(async()=>{const b=await chromium.launch();
async function caso(L,hoy,datos,cfg){
 const c=await b.newContext({viewport:{width:360,height:800},serviceWorkers:'block',reducedMotion:'reduce'});await c.route(/supabase\.co/,r=>r.abort());await c.clock.install({time:new Date(hoy+'T20:00:00+01:00')});
 await c.addInitScript(([d,k])=>{localStorage.setItem('ads360-pwa-welcome','1');sessionStorage.setItem('ads360-splash','1');if(!localStorage.getItem('ads360-tacografo-v1')){localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-config-v3',JSON.stringify(k))}},[Object.assign({jor:[],free:{},fin:[],debts:[]},datos),Object.assign({lang:L,theme:'dark'},cfg)]);
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(APP);
 const q={p,abre:async()=>{await p.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('timeCard').open=true});await p.waitForTimeout(200)},
  modo:async k=>{await p.click('[data-fm="'+k+'"]');await p.waitForTimeout(150)},t:async s=>plano(await p.innerText(s)),
  /* celdas exactas del total: [importe y porcentajes, tiempo] */
  total:async()=>(await p.locator('#tcTab tfoot td').allInnerTexts()).map(plano),
  /* cada saldo: [etiqueta, valor, detalle] */
  saldos:async()=>p.$$eval('#tcTot .tcLeft',a=>a.map(x=>{const f=s=>s.replace(/\s+/g,' ').trim();return[f(x.querySelector('.tcLine span').innerText),f(x.querySelector('.tcLine b').innerText),f(x.querySelector('small').innerText)]})),
  real:()=>p.evaluate(()=>JSON.parse(JSON.stringify(ADS360_core.getReal()))),fin:async()=>{ok(!errs.length,'sin errores de JavaScript '+errs.slice(0,2));await c.close()}};
 await q.abre();return q}
const REF={tcRef:{net:200000,min:12000}};
for(const L of ['es','fr']){const X=(es,fr)=>L==='es'?es:fr;let q;
 console.log(L+' · 1. La misma cuota en Deudas y en Movimientos');
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',200000),G('m','2027-03-09',10000,'otrosout','Pago ficticio'),G('v','2027-03-10',5000,'luz')],debts:[deuda({1:'2027-03-10'})]},REF);
 igual(await q.total(),['250,00 € 12,5 %','25 h'],'sin confirmar: suma los dos, y lo dice');ok((await q.t('#tcPair')).includes(X('Ahora cuentan los dos','les deux sont comptés')),'pregunta antes de tocar nada');
 const antes=await q.real();
 await q.p.click('[data-tcsame]');await q.p.waitForTimeout(200);
 for(const [k,v] of [['mes',['150,00 € 7,5 %','15 h']],['ano',['150,00 € 7,5 %','15 h']],['semana',['150,00 € 7,5 %','15 h']],['dia',['150,00 € 7,5 %','15 h']]]){await q.modo(k);igual(await q.total(),v,'vinculado, '+k+': una sola vez')}
 await q.modo('mes');igual((await q.saldos()).map(x=>x[1]),['1.850,00 € · 185 h'],'neto restante sin duplicar');
 const tras=await q.real();igual(tras.fin,antes.fin,'los movimientos siguen idénticos');igual(tras.debts[0].paid,antes.debts[0].paid,'las cuotas pagadas también');
 ok((await q.t('#fList [data-fin=m]')).includes(X('Vinculado a una cuota','Lié à une mensualité')),'el movimiento sigue en la lista, con su etiqueta');ok(await q.p.locator('#tcPair button').count()===0,'ya no pregunta');
 await q.p.reload();await q.abre();igual(await q.total(),['150,00 € 7,5 %','15 h'],'se conserva al recargar');
 const copia=await q.p.evaluate(()=>{const c=ADS360_core,o=JSON.parse(JSON.stringify(c.getReal()));c.setReal(o);return c.getReal().debts[0].link});igual(copia,{1:'m'},'y al restaurar una copia');
 await q.p.click('[data-tccat=cuota]');ok((await q.t('#tcTab .tcItem')).includes(X('Vinculada con un movimiento','Liée à une opération')),'la cuota enseña el vínculo');
 await q.p.click('[data-tcsplit]');await q.p.waitForTimeout(150);igual(await q.total(),['250,00 € 12,5 %','25 h'],'separar los vuelve a contar');await q.p.click('#tUndo');await q.p.waitForTimeout(150);igual(await q.total(),['150,00 € 7,5 %','15 h'],'deshacer recupera el vínculo');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.fin.filter(f=>f.id==='m')[0].amt=10300;c.setReal(s)});await q.p.waitForTimeout(150);igual(await q.total(),['153,00 € 7,7 %','15 h 18 min'],'si el movimiento pasa a 103 €, solo cuentan 3 € de más');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.fin=s.fin.filter(f=>f.id!=='m');c.setReal(s)});await q.p.waitForTimeout(150);igual(await q.total(),['150,00 € 7,5 %','15 h'],'si se borra el movimiento, la cuota sigue contando');await q.fin();
 q=await caso(L,'2027-03-10',{fin:[G('m','2027-03-09',10000),G('m2','2027-03-08',10000)],debts:[deuda({1:'2027-03-10'})]},REF);
 await q.p.click('[data-tcdiff]');await q.p.waitForTimeout(150);ok(await q.p.locator('[data-tcsame]').count()===1,'son distintos: pasa al siguiente parecido');await q.p.click('[data-tcdiff]');await q.p.waitForTimeout(150);igual(await q.total(),['300,00 € 15,0 %','30 h'],'pagos distintos: cuentan los tres');ok(await q.p.locator('#tcPair button').count()===0,'y no vuelve a preguntar');
 await q.fin();
 /* Vínculo con un gasto que ya estaba en el plan del mes, pago a caballo de dos meses, desmarcar y eliminar la deuda */
 q=await caso(L,'2027-04-01',{fin:[G('m','2027-03-31',10000)],debts:[deuda({1:'2027-04-01'})]},REF);
 ok(await q.p.locator('[data-tcsame]').count()===1,'cuota el 1 de abril y movimiento el 31 de marzo: también pregunta');await q.p.click('[data-tcsame]');await q.p.waitForTimeout(150);igual(await q.total(),['100,00 € 5,0 %','10 h'],'abril: cuenta la cuota');
 await q.p.click('#fPrev');await q.p.waitForTimeout(200);ok(await q.p.locator('#tcTab tfoot').count()===0,'marzo: el movimiento vinculado no se vuelve a contar');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.debts[0].paid={};c.setReal(s)});await q.p.waitForTimeout(150);igual(await q.total(),['100,00 € 5,0 %','10 h'],'cuota desmarcada: el movimiento vuelve a contar');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.debts=[];c.setReal(s)});await q.p.waitForTimeout(150);igual(await q.total(),['100,00 € 5,0 %','10 h'],'deuda eliminada: el movimiento sigue contando una vez');await q.fin();
 /* presupuesto y ahorro posible: 2.000 − máx(previsto 50, gastado 50) − cuota 100 = 1.850 */
 q=await caso(L,'2027-03-10',{fin:[G('m','2027-03-09',10000),G('v','2027-03-10',5000,'luz')],debts:[deuda({1:'2027-03-10'},{link:{1:'m'}})]},{mplan:{'2027-03':{inc:200000,items:{luz:5000}}}});
 ok((await q.p.evaluate(()=>document.getElementById('bSum').textContent)).replace(/\s+/g,' ').split('1.850,00 €').length===3,'Presupuesto y objetivo: disponible y ahorro posible, 1.850 € los dos');ok(/1\.850/.test(await q.t('#fpAmt')),'círculo de Finanzas: 1.850 €');await q.fin();

 console.log(L+' · 2. Salario registrado sin horas');
 q=await caso(L,'2027-04-10',{fin:[N('n','2027-03-01',210000),G('g','2027-03-05',30000)]});await q.p.click('#fPrev');await q.p.waitForTimeout(200);
 igual(await q.total(),['300,00 € 14,3 %','—'],'importe y porcentaje sí, tiempo no');igual(await q.saldos(),[[X('Neto restante','Net restant'),'1.800,00 €',X('Salario registrado: 2.100,00 €','Salaire enregistré : 2.100,00 €')]],'1.800 € restantes');ok(await q.p.locator('.tcPend').count()===1,'solo queda pendiente el tiempo');await q.fin();

 console.log(L+' · 3. Salario real y de referencia');
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',210000),G('g','2027-03-05',30000)]},REF);
 igual(await q.saldos(),[[X('Neto restante','Net restant'),'1.800,00 € · 180 h',X('Salario registrado: 2.100,00 €','Salaire enregistré : 2.100,00 €')]],'con salario registrado, el saldo usa ese y no la referencia');igual(await q.total(),['300,00 € 14,3 %','30 h'],'la referencia solo da el precio de la hora');
 await q.p.fill('#tcNet','3000');igual((await q.saldos())[0].slice(0,2),[X('Neto restante estimado','Net restant estimé'),'2.700,00 € · 180 h'],'un dato temporal se marca como estimado');await q.fin();
 q=await caso(L,'2027-03-10',{fin:[G('g','2027-03-05',30000)]},REF);igual(await q.saldos(),[[X('Neto restante estimado','Net restant estimé'),'1.700,00 € · 170 h',X('Salario de referencia: 2.000,00 €','Salaire de référence : 2.000,00 €')]],'sin salario registrado: estimado');await q.fin();
 q=await caso(L,'2027-03-10',{fin:[G('g','2027-03-05',30000)]},{mplan:{'2027-03':{inc:150000,items:{}}}});igual((await q.saldos())[0],[X('Neto restante estimado','Net restant estimé'),'1.200,00 €',X('Salario previsto: 1.500,00 €','Salaire prévu : 1.500,00 €')],'con neto previsto: estimado');await q.fin();

 console.log(L+' · 4. Año');
 /* enero: salario y nada más · febrero: 200 h, salario y gasto · marzo: gasto sin salario conocido */
 const an={jor:mes('2027-02',20),fin:[N('n1','2027-01-30',190000),N('n2','2027-02-27',200000),G('g2','2027-02-05',50000),G('g3','2027-03-05',10000)]};
 q=await caso(L,'2027-03-10',an);await q.modo('ano');
 igual(await q.saldos(),[[X('Neto restante','Net restant'),'3.400,00 €',X('Meses con salario registrado: 2 · 3.900,00 €','Mois avec salaire enregistré : 2 · 3.900,00 €')]],'enero entra aunque no tenga horas ni gastos: 3.900 − 500');
 ok(/: 1$/.test(await q.t('#tcTot .tcPart')),'resultado parcial: marzo no incluido');igual(await q.total(),['600,00 € 12,8 %','—'],'500 de 3.900 = 12,8 %; marzo no se mezcla');await q.fin();
 q=await caso(L,'2027-03-10',an,REF);await q.modo('ano');
 igual(await q.saldos(),[[X('Neto restante','Net restant'),'3.400,00 € · 340 h',X('Meses con salario registrado: 2 · 3.900,00 €','Mois avec salaire enregistré : 2 · 3.900,00 €')],[X('Neto restante estimado','Net restant estimé'),'1.900,00 € · 190 h',X('Meses sin salario registrado: 1 · 2.000,00 €','Mois sans salaire enregistré : 1 · 2.000,00 €')]],'con referencia: registrado y estimado, sin mezclarlos');
 igual(await q.total(),['600,00 € 10,2 %','60 h'],'600 de 5.900 = 10,2 %');await q.fin();

 console.log(L+' · 5. Periodo sin gastos');
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',200000)]},REF);const s5=[X('Neto restante · Marzo 2027','Net restant · Mars 2027'),'2.000,00 € · 200 h',X('Salario registrado: 2.000,00 €','Salaire enregistré : 2.000,00 €')];
 igual((await q.saldos())[0].slice(1),s5.slice(1),'mes');await q.modo('semana');igual(await q.saldos(),[s5],'semana');await q.modo('dia');igual(await q.saldos(),[s5],'día');await q.modo('ano');igual((await q.saldos()).map(x=>x[1]),['2.000,00 € · 200 h'],'año');await q.fin();
 q=await caso(L,'2027-03-10',{});ok(await q.p.locator('.tcLeft').count()===0,'sin ningún dato no se inventa un saldo');await q.fin();

 console.log(L+' · 6. Semana entre dos meses');
 /* Lunes 29/03 a domingo 04/04 de 2027. Marzo 2.000 €, abril 1.000 € */
 q=await caso(L,'2027-04-01',{fin:[N('n3','2027-03-01',200000),N('n4','2027-04-01',100000),G('a','2027-03-30',10000,'luz'),G('b','2027-04-01',10000,'luz'),G('c','2027-04-02',5000,'cafe')]},REF);await q.modo('semana');
 igual(await q.total(),[X('250,00 € 5,0 % mar 15,0 % abr','250,00 € 5,0 % mars 15,0 % avr.'),'25 h'],'total: un porcentaje por mes, sin sumarlos');
 igual((await q.p.locator('#tcTab tr:has([data-tccat=luz]) td').allInnerTexts()).map(plano),[X('200,00 € 5,0 % mar 10,0 % abr','200,00 € 5,0 % mars 10,0 % avr.'),'20 h'],'la categoría, igual');
 igual((await q.saldos()).map(x=>x.slice(0,2)),[[X('Neto restante · Marzo 2027','Net restant · Mars 2027'),'1.900,00 € · 190 h'],[X('Neto restante · Abril 2027','Net restant · Avril 2027'),'850,00 € · 85 h']],'un saldo por mes');
 let ancho=true;for(const extra of [0,1])for(const w of [320,360,390,412]){if(extra)await q.p.addStyleTag({content:'#timeCard *{letter-spacing:.07em}'});await q.p.setViewportSize({width:w,height:800});if(await q.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.getElementById('timeCard').scrollWidth>document.getElementById('timeCard').clientWidth+1))ancho=false}ok(ancho,'cabe a 320, 360, 390 y 412 px, también con letra más ancha');await q.fin()}
await b.close();console.log(bad?'FALLOS '+bad:'TODO CORRECTO');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
