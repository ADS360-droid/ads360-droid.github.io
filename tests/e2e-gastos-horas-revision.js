/* 2027.3.17 · Regresión de las cuatro revisiones independientes de ChatGPT, sobre 64f868d, 3329b72, 90652e6 y 1a343c2 · SOLO DATOS INVENTADOS
   Cada caso parte de datos propios y compara el texto exacto de las celdas del total. node tests/e2e-gastos-horas-revision.js [url] */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/';
let bad=0;const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)bad++};const plano=s=>s.replace(/\s+/g,' ').trim();
const igual=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+(JSON.stringify(a)===JSON.stringify(b)?'':' · sale '+JSON.stringify(a)+' · se espera '+JSON.stringify(b)));
/* 2027.3.18: tiempo natural, calculado aquí por separado de la aplicación. Salario de 2.000 € y mes de 31 días, salvo que se indique */
let LG='es';const H=(e,net,dias)=>{const v=Number(e.replace(/\./g,'').replace(',','.')),tot=v/(net||2000)*(dias||31)*24,r=Math.round(tot),mes=(dias||31)*24;if(tot>0&&tot<1)return'< 1 h';const m=Math.floor(r/mes),d=Math.floor(r%mes/24),h=r%mes%24,o=[];if(m)o.push(m+(LG==='fr'?' mois':m>1?' meses':' mes'));if(d)o.push(d+(LG==='fr'?' jour':' día')+(d>1?'s':''));if(h||!o.length)o.push(h+' h');return o.join(' ')};
const G=(id,d,amt,cat,note)=>({id,d,kind:'out',cat:cat||'otrosout',amt,note:note||''}),N=(id,d,amt)=>({id,d,kind:'in',cat:'salario',amt,note:''});
const jor=(d)=>({id:'j'+d,sd:d,st:'07:00',ed:d,et:'17:00',prev:'si',seg:[{id:'a'+d,type:'cond',sd:d,st:'07:00',ed:d,et:'13:00'},{id:'b'+d,type:'otros',sd:d,st:'13:00',ed:d,et:'17:00'}]});
const mes=(m,n)=>Array.from({length:n},(_,i)=>jor(m+'-'+String(i+1).padStart(2,'0')));
const deuda=(paid,x)=>Object.assign({id:'dA',name:'Ejemplo de deuda',total:30000,n:3,start:'2027-02',day:10,mode:'aparte',paid,note:''},x);
(async()=>{const b=await chromium.launch();
async function caso(L,hoy,datos,cfg){LG=L;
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
 igual(await q.total(),['250,00 € 12,5 %',H('250,00')],'sin confirmar: suma los dos, y lo dice');ok((await q.t('#tcPair')).includes(X('Ahora cuentan los dos','les deux sont comptés')),'pregunta antes de tocar nada');
 const antes=await q.real();
 await q.p.click('[data-tcsame]');await q.p.waitForTimeout(200);
 for(const [k,v] of [['mes',['150,00 € 7,5 %',H('150,00')]],['ano',['150,00 € 7,5 %',H('150,00')]],['semana',['150,00 € 7,5 %',H('150,00')]],['dia',['150,00 € 7,5 %',H('150,00')]]]){await q.modo(k);igual(await q.total(),v,'vinculado, '+k+': una sola vez')}
 await q.modo('mes');igual((await q.saldos()).map(x=>x[1]),['1.850,00 € · '+H('1.850,00')],'neto restante sin duplicar');
 const tras=await q.real();igual(tras.fin,antes.fin,'los movimientos siguen idénticos');igual(tras.debts[0].paid,antes.debts[0].paid,'las cuotas pagadas también');
 ok((await q.t('#fList [data-fin=m]')).includes(X('Vinculado a una cuota','Lié à une mensualité')),'el movimiento sigue en la lista, con su etiqueta');ok(await q.p.locator('#tcPair button').count()===0,'ya no pregunta');
 await q.p.reload();await q.abre();igual(await q.total(),['150,00 € 7,5 %',H('150,00')],'se conserva al recargar');
 const copia=await q.p.evaluate(()=>{const c=ADS360_core,o=JSON.parse(JSON.stringify(c.getReal()));c.setReal(o);return c.getReal().debts[0].link});igual(copia,{1:'m'},'y al restaurar una copia');
 await q.p.click('[data-tccat=cuota]');ok((await q.t('#tcTab .tcItem')).includes(X('Vinculada con un movimiento','Liée à une opération')),'la cuota enseña el vínculo');
 await q.p.click('[data-tcsplit]');await q.p.waitForTimeout(150);igual(await q.total(),['250,00 € 12,5 %',H('250,00')],'separar los vuelve a contar');await q.p.click('#tUndo');await q.p.waitForTimeout(150);igual(await q.total(),['150,00 € 7,5 %',H('150,00')],'deshacer recupera el vínculo');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.fin.filter(f=>f.id==='m')[0].amt=10300;c.setReal(s)});await q.p.waitForTimeout(150);igual(await q.total(),['153,00 € 7,7 %',H('153,00')],'si el movimiento pasa a 103 €, solo cuentan 3 € de más');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.fin=s.fin.filter(f=>f.id!=='m');c.setReal(s)});await q.p.waitForTimeout(150);igual(await q.total(),['150,00 € 7,5 %',H('150,00')],'si se borra el movimiento, la cuota sigue contando');await q.fin();
 q=await caso(L,'2027-03-10',{fin:[G('m','2027-03-09',10000),G('m2','2027-03-08',10000)],debts:[deuda({1:'2027-03-10'})]},REF);
 await q.p.click('[data-tcdiff]');await q.p.waitForTimeout(150);ok(await q.p.locator('[data-tcsame]').count()===1,'son distintos: pasa al siguiente parecido');await q.p.click('[data-tcdiff]');await q.p.waitForTimeout(150);igual(await q.total(),['300,00 € 15,0 %',H('300,00')],'pagos distintos: cuentan los tres');ok(await q.p.locator('#tcPair button').count()===0,'y no vuelve a preguntar');
 await q.fin();
 /* Vínculo con un gasto que ya estaba en el plan del mes, pago a caballo de dos meses, desmarcar y eliminar la deuda */
 q=await caso(L,'2027-04-01',{fin:[G('m','2027-03-31',10000)],debts:[deuda({1:'2027-04-01'})]},REF);
 ok(await q.p.locator('[data-tcsame]').count()===1,'cuota el 1 de abril y movimiento el 31 de marzo: también pregunta');await q.p.click('[data-tcsame]');await q.p.waitForTimeout(150);igual(await q.total(),['100,00 € 5,0 %',H('100,00',2000,30)],'abril: cuenta la cuota');
 await q.p.click('#fPrev');await q.p.waitForTimeout(200);ok(await q.p.locator('#tcTab tfoot').count()===0,'marzo: el movimiento vinculado no se vuelve a contar');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.debts[0].paid={};c.setReal(s)});await q.p.waitForTimeout(150);igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'cuota desmarcada: el movimiento vuelve a contar');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.debts=[];c.setReal(s)});await q.p.waitForTimeout(150);igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'deuda eliminada: el movimiento sigue contando una vez');await q.fin();
 /* presupuesto y ahorro posible: 2.000 − máx(previsto 50, gastado 50) − cuota 100 = 1.850 */
 q=await caso(L,'2027-03-10',{fin:[G('m','2027-03-09',10000),G('v','2027-03-10',5000,'luz')],debts:[deuda({1:'2027-03-10'},{link:{1:'m'}})]},{mplan:{'2027-03':{inc:200000,items:{luz:5000}}}});
 ok((await q.p.evaluate(()=>document.getElementById('bSum').textContent)).replace(/\s+/g,' ').split('1.850,00 €').length===3,'Presupuesto y objetivo: disponible y ahorro posible, 1.850 € los dos');ok(/1\.850/.test(await q.t('#fpAmt')),'círculo de Finanzas: 1.850 €');await q.fin();

 console.log(L+' · 2. Salario registrado, sin jornadas');
 q=await caso(L,'2027-04-10',{fin:[N('n','2027-03-01',210000),G('g','2027-03-05',30000)]});await q.p.click('#fPrev');await q.p.waitForTimeout(200);
 igual(await q.total(),['300,00 € 14,3 %',H('300,00',2100)],'no hacen falta horas de trabajo');igual(await q.saldos(),[[X('Neto restante','Net restant'),'1.800,00 € · '+H('1.800,00',2100),X('Salario registrado: 2.100,00 €','Salaire enregistré : 2.100,00 €')]],'1.800 € restantes');await q.fin();

 console.log(L+' · 3. Salario real y de referencia');
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',210000),G('g','2027-03-05',30000)]},REF);
 igual(await q.saldos(),[[X('Neto restante','Net restant'),'1.800,00 € · '+H('1.800,00',2100),X('Salario registrado: 2.100,00 €','Salaire enregistré : 2.100,00 €')]],'con salario registrado, el saldo usa ese y no la referencia');igual(await q.total(),['300,00 € 14,3 %',H('300,00',2100)],'y el tiempo también');await q.fin();
 q=await caso(L,'2027-03-10',{fin:[G('g','2027-03-05',30000)]},REF);igual(await q.saldos(),[[X('Neto restante estimado','Net restant estimé'),'1.700,00 € · '+H('1.700,00'),X('Salario de referencia: 2.000,00 €','Salaire de référence : 2.000,00 €')]],'sin salario registrado: estimado');await q.fin();
 q=await caso(L,'2027-03-10',{fin:[G('g','2027-03-05',30000)]},{mplan:{'2027-03':{inc:150000,items:{}}}});igual((await q.saldos())[0],[X('Neto restante estimado','Net restant estimé'),'1.200,00 € · '+H('1.200,00',1500),X('Salario previsto: 1.500,00 €','Salaire prévu : 1.500,00 €')],'con neto previsto: estimado');await q.fin();

 console.log(L+' · 4. Año');
 /* enero: salario y nada más · febrero: 200 h, salario y gasto · marzo: gasto sin salario conocido */
 const an={jor:mes('2027-02',20),fin:[N('n1','2027-01-30',190000),N('n2','2027-02-27',200000),G('g2','2027-02-05',50000),G('g3','2027-03-05',10000)]};
 const Y22=X('1 mes 22 días 7 h','1 mois 22 jours 7 h');/* enero entero, 744 h, y tres cuartos de febrero, 504 h */
 q=await caso(L,'2027-03-10',an);await q.modo('ano');
 igual(await q.saldos(),[[X('Neto restante','Net restant'),'3.400,00 € · '+Y22,X('Meses con salario registrado: 2 · 3.900,00 €','Mois avec salaire enregistré : 2 · 3.900,00 €')]],'enero entra aunque no tenga horas ni gastos: 3.900 − 500');
 ok(/: 1$/.test(await q.t('#tcTot .tcPart')),'resultado parcial: marzo no incluido');igual(await q.total(),['600,00 € 12,8 %','—'],'500 de 3.900 = 12,8 %; marzo no se mezcla');await q.fin();
 q=await caso(L,'2027-03-10',an,REF);await q.modo('ano');
 igual(await q.saldos(),[[X('Neto restante','Net restant'),'3.400,00 € · '+Y22,X('Meses con salario registrado: 2 · 3.900,00 €','Mois avec salaire enregistré : 2 · 3.900,00 €')],[X('Neto restante estimado','Net restant estimé'),'1.900,00 € · '+H('1.900,00'),X('Meses sin salario registrado: 1 · 2.000,00 €','Mois sans salaire enregistré : 1 · 2.000,00 €')]],'con referencia: registrado y estimado, sin mezclarlos');
 igual(await q.total(),['600,00 € 10,2 %',X('8 días 13 h','8 jours 13 h')],'600 de 5.900 = 10,2 %; 7 días de febrero y 1,55 de marzo');await q.fin();

 console.log(L+' · 5. Periodo sin gastos');
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',200000)]},REF);const s5=[X('Neto restante · Marzo 2027','Net restant · Mars 2027'),'2.000,00 € · '+H('2.000,00'),X('Salario registrado: 2.000,00 €','Salaire enregistré : 2.000,00 €')];
 igual((await q.saldos())[0].slice(1),s5.slice(1),'mes');await q.modo('semana');igual(await q.saldos(),[s5],'semana');await q.modo('dia');igual(await q.saldos(),[s5],'día');await q.modo('ano');igual((await q.saldos()).map(x=>x[1]),['2.000,00 € · '+H('2.000,00')],'año');await q.fin();
 q=await caso(L,'2027-03-10',{});ok(await q.p.locator('.tcLeft').count()===0,'sin ningún dato no se inventa un saldo');await q.fin();

 console.log(L+' · 6. Semana entre dos meses');
 /* Lunes 29/03 a domingo 04/04 de 2027. Marzo 2.000 €, abril 1.000 € */
 q=await caso(L,'2027-04-01',{fin:[N('n3','2027-03-01',200000),N('n4','2027-04-01',100000),G('a','2027-03-30',10000,'luz'),G('b','2027-04-01',10000,'luz'),G('c','2027-04-02',5000,'cafe')]},REF);await q.modo('semana');
 igual(await q.total(),[X('250,00 € 5,0 % mar 15,0 % abr','250,00 € 5,0 % mars 15,0 % avr.'),X('6 días 1 h','6 jours 1 h')],'total: un porcentaje por mes, sin sumarlos');
 igual((await q.p.locator('#tcTab tr:has([data-tccat=luz]) td').allInnerTexts()).map(plano),[X('200,00 € 5,0 % mar 10,0 % abr','200,00 € 5,0 % mars 10,0 % avr.'),X('4 días 13 h','4 jours 13 h')],'la categoría, igual');
 igual((await q.saldos()).map(x=>x.slice(0,2)),[[X('Neto restante · Marzo 2027','Net restant · Mars 2027'),'1.900,00 € · '+H('1.900,00')],[X('Neto restante · Abril 2027','Net restant · Avril 2027'),'850,00 € · '+H('850,00',1000,30)]],'un saldo por mes');
 let ancho=true;for(const extra of [0,1])for(const w of [320,360,390,412]){if(extra)await q.p.addStyleTag({content:'#timeCard *{letter-spacing:.07em}'});await q.p.setViewportSize({width:w,height:800});if(await q.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.getElementById('timeCard').scrollWidth>document.getElementById('timeCard').clientWidth+1))ancho=false}ok(ancho,'cabe a 320, 360, 390 y 412 px, también con letra más ancha');await q.fin();

 /* ===== Segunda revisión de ChatGPT (sobre 3329b72) · 2027.3.16 · con los botones de la app ===== */
 const espera=()=>q.p.waitForTimeout(200),ver=async s=>{await q.p.locator(s).first().scrollIntoViewIfNeeded()};
 const deudas=()=>q.p.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('debtCard').open=true;document.getElementById('timeCard').open=true});
 const modalidad=async m=>{await deudas();await q.p.click('[data-dbedit]');await espera();await q.p.click('[data-dbm='+m+']');await q.p.click('#dbSave');await espera()};
 console.log(L+' · 7. Una deuda vinculada pasa a descontarse en nómina');
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',200000)]},REF);await deudas();
 await q.p.click('[data-dbnew]');await espera();await q.p.fill('#dbName','Deuda ficticia');await q.p.fill('#dbTot','300');await q.p.fill('#dbN','3');await q.p.selectOption('#dbStartM','03');await q.p.selectOption('#dbStartY','2027');await q.p.click('#dbSave');await espera();
 await q.p.click('[data-dbpay$="|0"]');await espera();if(await q.p.isVisible('#cOk'))await q.p.click('#cOk');await espera();
 await q.p.evaluate(()=>document.querySelector('#fpHero [data-addfin=out]').click());await espera();await q.p.fill('#mAmt','100');await q.p.fill('#mNote','Pago ficticio');await q.p.click('#mCats [data-mc=otrosout]');await q.p.click('#fM button[type=submit]');await espera();
 igual(await q.total(),['200,00 € 10,0 %',H('200,00')],'deuda, pago y gasto creados con los botones: cuentan los dos');
 await q.p.click('[data-tcsame]');await espera();igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'vinculados: 100 €');
 const f7=(await q.real()).fin;
 await modalidad('desc');ok((await q.t('#sC')).includes(X('Hay pagos vinculados a esta deuda','Des paiements sont liés à cette dette')),'al cambiar la modalidad, avisa antes de guardar');
 await q.p.click('#sC [data-close]');await espera();ok((await q.real()).debts[0].mode==='aparte','cancelar no cambia nada');
 await q.p.click('#dbSave');await espera();await q.p.click('#cOk');await espera();ok((await q.real()).debts[0].mode==='desc','confirmar guarda la modalidad');
 for(const k of ['mes','ano','semana','dia']){await q.modo(k);igual(await q.total(),['100,00 € 5,0 %',H('100,00')],k+': el movimiento no desaparece, cuentan sus 100 €')}
 await q.modo('mes');igual((await q.saldos()).map(x=>x[1]),['1.900,00 € · '+H('1.900,00')],'saldo con el movimiento dentro');ok(await q.p.locator('[data-tccheck=desc]').count()===1,'pide confirmar el vínculo');ok((await q.t('#fList')).includes(X('Vínculo por revisar','Lien à vérifier')),'y lo marca en la lista');
 await q.p.click('[data-tcsame]');await espera();ok(await q.p.locator('#tcTab tfoot').count()===0,'confirmado: ya salió de la nómina, no se resta otra vez');igual((await q.saldos()).map(x=>x[1]),['2.000,00 € · '+H('2.000,00')],'saldo 2.000 €');ok((await q.t('.tcPaid')).includes(X('Ya descontado en nómina','Déjà prélevé sur le salaire'))&&(await q.t('.tcPaid')).includes('100,00 €'),'el movimiento excluido queda a la vista');
 await q.p.reload();await q.abre();ok(await q.p.locator('.tcPaid').count()===1,'se conserva al recargar');
 await q.p.click('.tcPaid [data-tcsplit]');await espera();igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'separar: vuelve a contar');await q.p.click('#tUndo');await espera();ok(await q.p.locator('.tcPaid').count()===1,'deshacer');
 await modalidad('aparte');igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'de vuelta a pago aparte: cuenta la cuota, una vez');
 await modalidad('desc');await q.p.click('#cOk');await espera();ok(await q.p.locator('[data-tccheck=desc]').count()===1,'si vuelve a nómina, pregunta otra vez');await q.p.click('[data-tcdiff]');await espera();igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'son pagos distintos: el gasto cuenta');ok(await q.p.locator('#tcPair button').count()===0,'y no insiste');
 const orden=l=>l.map(f=>[f.id,f.d,f.kind,f.cat,f.amt,f.note]);igual(orden((await q.real()).fin),orden(f7),'los movimientos, idénticos en todo el recorrido');await q.fin();

 console.log(L+' · 8. Presupuesto: previsto y registrado, por separado');
 const plan=async(inc,luz)=>{await q.p.evaluate(()=>{document.getElementById('fpBud').open=true});await espera();await q.p.click((await q.p.locator('#mpEdit').count())?'#mpEdit':'#mpNew');await q.p.fill('#mpInc',inc);await q.p.fill('#mp_luz',luz);await q.p.click('#mpSave');await espera()};
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',210000),G('g','2027-03-05',30000)]},REF);await plan('2000','500');await q.p.click('#tcPlanned');await espera();
 igual(await q.total(),['500,00 € 23,8 %',H('500,00',2100)],'total del presupuesto: 500 de 2.100');
 igual(await q.saldos(),[[X('Neto restante previsto','Net restant prévu'),'1.600,00 € · '+H('1.600,00',2100),X('Salario registrado: 2.100,00 € Gastos previstos: 500,00 €','Salaire enregistré : 2.100,00 € Dépenses prévues : 500,00 €')],[X('Neto restante','Net restant'),'1.800,00 € · '+H('1.800,00',2100),X('Salario registrado: 2.100,00 € Gastado: 300,00 €','Salaire enregistré : 2.100,00 € Dépensé : 300,00 €')]],'1.600 € previstos y 1.800 € registrados');
 await q.p.click('#tcActual');await espera();igual((await q.saldos()).map(x=>x.slice(0,2)),[[X('Neto restante','Net restant'),'1.800,00 € · '+H('1.800,00',2100)]],'Registrados da el mismo saldo registrado');await q.fin();
 q=await caso(L,'2027-03-10',{},REF);await plan('','500');await q.p.click('#tcPlanned');await espera();igual(await q.saldos(),[[X('Neto restante previsto','Net restant prévu'),'1.500,00 € · '+H('1.500,00'),X('Salario de referencia: 2.000,00 € Gastos previstos: 500,00 €','Salaire de référence : 2.000,00 € Dépenses prévues : 500,00 €')]],'sin salario registrado: solo previsto');await q.fin();

 console.log(L+' · 9. Presupuesto sin gastos');
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',200000)]},REF);await q.p.click('#tcPlanned');await espera();
 igual((await q.saldos()).map(x=>x.slice(0,2)),[[X('Neto restante previsto','Net restant prévu'),'2.000,00 € · '+H('2.000,00')],[X('Neto restante','Net restant'),'2.000,00 € · '+H('2.000,00')]],'sin desglose: los dos saldos');
 await plan('1500','');await q.p.click('#tcPlanned');await espera();igual((await q.saldos()).map(x=>x[1]),['2.000,00 € · '+H('2.000,00'),'2.000,00 € · '+H('2.000,00')],'desglose solo con ingreso: igual, manda el salario registrado');await q.fin();
 q=await caso(L,'2027-03-10',{});await plan('1500','');await q.p.click('#tcPlanned');await espera();igual(await q.saldos(),[[X('Neto restante previsto','Net restant prévu'),'1.500,00 € · '+X('1 mes','1 mois'),X('Salario previsto: 1.500,00 € Gastos previstos: 0,00 €','Salaire prévu : 1.500,00 € Dépenses prévues : 0,00 €')]],'solo ingreso previsto');await q.fin();

 console.log(L+' · 10. Copia con un movimiento vinculado a varias cuotas');
 const copia10=(p1,p2)=>JSON.stringify({app:'ADS 360',version:3,jor:[],free:{},fin:[N('n','2027-03-01',200000),G('m','2027-03-09',10000,'otrosout','Pago ficticio')],debts:[deuda(p1,{link:{1:'m'}}),deuda(p2,{id:'dB',name:'Otra deuda',link:{1:'m'}})]});
 const importa=async txt=>{await q.p.evaluate(()=>ADS360_core.go('copias'));await q.p.setInputFiles('#fImp',{name:'copia.json',mimeType:'application/json',buffer:Buffer.from(txt)});await q.p.waitForTimeout(300);const aviso=await q.t('#cTxt');await q.p.click('#cOk');await q.p.waitForTimeout(300);await q.abre();return aviso};
 q=await caso(L,'2027-03-10',{},REF);let av=await importa(copia10({1:'2027-03-10'},{1:'2027-03-10'}));
 ok(av.includes(X('vinculados a varias cuotas (1)','liées à plusieurs mensualités (1)')),'avisa antes de importar');
 let r10=await q.real();ok(r10.fin.length===2&&r10.debts.length===2&&r10.debts.every(d=>d.paid[1]&&!d.link&&String(d.conf[1])==='m'),'todo se conserva y ninguna cuota queda vinculada');
 igual(await q.total(),['300,00 € 15,0 %',H('300,00')],'sin resolver: cuentan las dos cuotas y el movimiento');ok(await q.p.locator('[data-tccheck=conf]').count()===1&&(await q.t('#fList')).includes(X('Vínculo por revisar','Lien à vérifier')),'pregunta de qué cuota es');
 await q.modo('ano');ok(await q.p.locator('[data-tccheck=conf] button').count()===3,'también en Año: dos cuotas y «De ninguna»');await q.modo('mes');
 await q.p.reload();await q.abre();ok(await q.p.locator('[data-tccheck=conf]').count()===1,'la duda sigue tras recargar');
 let cabe=true;for(const w of [320,360]){await q.p.setViewportSize({width:w,height:800});if(await q.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))cabe=false}ok(cabe,'la pregunta cabe a 320 y 360 px');
 await q.p.click('[data-tccheck=conf] [data-tcsame^="dB|"]');await espera();igual(await q.total(),['200,00 € 10,0 %',H('200,00')],'elegida una: las dos cuotas, y el movimiento no se repite');r10=await q.real();ok(r10.debts[1].link[1]==='m'&&!(r10.debts[0].link||{})[1]&&!(r10.debts[0].conf||{})[1],'un solo vínculo');ok(await q.p.locator('#tcPair button').count()===0,'no vuelve a preguntar');
 await q.p.click('#tUndo');await espera();ok(await q.p.locator('[data-tccheck=conf]').count()===1,'deshacer devuelve la pregunta');await q.p.click('[data-tcnone]');await espera();igual(await q.total(),['300,00 € 15,0 %',H('300,00')],'de ninguna: tres pagos distintos');ok(await q.p.locator('#tcPair button').count()===0,'y no insiste');
 av=await importa(copia10({1:'2027-03-10'},{}));ok(!/\(1\)/.test(av),'si solo una de las cuotas está pagada no hay conflicto');igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'y vale su vínculo');
 /* identificadores repetidos en la copia */
 const rep=JSON.parse(copia10({1:'2027-03-10'},{1:'2027-03-10'}));rep.debts[1].id='dA';delete rep.debts[1].link;rep.fin.push(G('m','2027-03-08',2500,'cafe'));await importa(JSON.stringify(rep));r10=await q.real();ok(new Set(r10.debts.map(d=>d.id)).size===2&&new Set(r10.fin.map(f=>f.id)).size===3,'identificadores repetidos: se conserva todo con identificador propio');igual(await q.total(),['325,00 € 16,3 %',H('325,00')],'sin elegir, cuentan todos');await q.p.click('[data-tccheck=confq] [data-tcsame$="|m"]');await espera();igual(await q.total(),['225,00 € 11,3 %',H('225,00')],'el vínculo no arrastra a otro movimiento');
 await q.fin();

 /* ===== Tercera revisión de ChatGPT (sobre 90652e6) · 2027.3.17 ===== */
 const copiaD=(fin,debts)=>JSON.stringify({app:'ADS 360',version:3,jor:[],free:{},fin:[N('n','2027-03-01',200000)].concat(fin),debts});
 const A=G('m','2027-03-09',10000,'otrosout','Pago ficticio A'),B=G('m','2027-03-08',10000,'otrosout','Pago ficticio B'),P={1:'2027-03-10'};
 const notas=r=>r.fin.filter(f=>f.kind==='out').map(f=>f.note).sort(),movId=(r,n)=>r.fin.find(f=>f.note===n).id;
 console.log(L+' · 11. Identificadores repetidos al importar');
 q=await caso(L,'2027-03-10',{},REF);let a11=await importa(copiaD([A,B],[deuda(P,{link:{1:'m'}})]));
 ok(a11.includes(X('identificador repetido (1): se conservan todos','même identifiant (1) : tous sont conservés')),'avisa del identificador repetido');ok(a11.includes(X('varios movimientos posibles (1)','plusieurs opérations possibles (1)')),'y de que hay que elegir');
 let r11=await q.real();igual(notas(r11),['Pago ficticio A','Pago ficticio B'],'los dos movimientos se conservan');ok(new Set(r11.fin.map(f=>f.id)).size===3,'cada uno con identificador propio');
 ok(!r11.debts[0].link&&r11.debts[0].conf[1].length===2,'ningún vínculo automático: los dos quedan como posibles');igual(await q.total(),['300,00 € 15,0 %',H('300,00')],'sin elegir: cuota y los dos movimientos');
 ok(await q.p.locator('[data-tccheck=confq] button').count()===3,'pregunta con los dos movimientos y «Ninguno»');for(const k of ['ano','semana','dia']){await q.modo(k);ok(await q.p.locator('[data-tccheck=confq]').count()===1,k+': también pregunta')}await q.modo('mes');
 let c11=true;for(const extra of [0,1])for(const w of [320,360]){if(extra)await q.p.addStyleTag({content:'#timeCard *{letter-spacing:.07em}'});await q.p.setViewportSize({width:w,height:800});if(await q.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))c11=false}ok(c11,'cabe a 320 y 360 px, también con letra ancha');
 await q.p.reload();await q.abre();ok(await q.p.locator('[data-tccheck=confq]').count()===1,'la duda sigue tras recargar');
 await q.p.locator('[data-tccheck=confq] button',{hasText:'Pago ficticio B'}).click();await espera();igual(await q.total(),['200,00 € 10,0 %',H('200,00')],'elegido B: cuota y movimiento A');r11=await q.real();ok(r11.debts[0].link[1]===movId(r11,'Pago ficticio B')&&!(r11.debts[0].conf||{})[1],'el vínculo es con B, no con el primero');ok(await q.p.locator('#tcPair button').count()===0,'no vuelve a preguntar');
 await q.p.click('#tUndo');await espera();await q.p.click('[data-tcnoneq]');await espera();igual(await q.total(),['300,00 € 15,0 %',H('300,00')],'ninguno: tres pagos');ok(await q.p.locator('#tcPair button').count()===0,'y no insiste');
 a11=await importa(copiaD([Object.assign(N('m','2027-03-02',5000),{cat:'dietas'}),A],[deuda(P,{link:{1:'m'}})]));r11=await q.real();if(r11.fin.length===3){ok(r11.debts[0].link[1]===movId(r11,'Pago ficticio A'),'si solo uno de los repetidos es un gasto, no hay duda');igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'y cuenta una vez')}else ok(false,'el ingreso de prueba no se importó');
 a11=await importa(copiaD([Object.assign({},A,{id:'a'}),Object.assign({},B,{id:'b'})],[deuda(P,{link:{1:'a'}})]));ok(!/\(1\)/.test(a11),'copia sin repetidos: sin aviso');igual(await q.total(),['200,00 € 10,0 %',H('200,00')],'y su vínculo vale');await q.fin();

 console.log(L+' · 12. Una cuota con «link» y «conf» diferentes');
 const a=Object.assign({},A,{id:'a'}),b2=Object.assign({},B,{id:'b'});
 q=await caso(L,'2027-03-10',{},REF);
 for(const [conf,m] of [['b','conf de la 2027.3.16'],[['b'],'conf de la 2027.3.17']]){const av12=await importa(copiaD([a,b2],[deuda(P,{link:{1:'a'},conf:{1:conf}})]));const r=await q.real();igual((r.debts[0].conf[1]||[]).slice().sort(),['a','b'],m+': se conservan las dos referencias');ok(!r.debts[0].link,m+': ninguna se aplica sola');ok(av12.includes(X('varios movimientos posibles (1)','plusieurs opérations possibles (1)')),m+': avisa al importar')}
 igual(await q.total(),['300,00 € 15,0 %',H('300,00')],'sin elegir, cuentan todos');
 const [dl]=await Promise.all([q.p.waitForEvent('download'),(async()=>{await q.p.evaluate(()=>ADS360_core.go('copias'));await q.p.click('#bExp')})()]);const exp=require('fs').readFileSync(await dl.path(),'utf8');igual(JSON.parse(exp).debts[0].conf[1].slice().sort(),['a','b'],'la copia exportada lleva las dos');await importa(exp);
 await q.p.click('[data-tccheck=confq] [data-tcsame$="|a"]');await espera();igual(await q.total(),['200,00 € 10,0 %',H('200,00')],'elegida la referencia a');let r12=await q.real();ok(r12.debts[0].link[1]==='a'&&!r12.debts[0].conf||!Object.keys(r12.debts[0].conf||{}).length,'un solo vínculo');igual(r12.debts[0].diff[1],['b'],'la otra queda anotada como pago distinto');igual(notas(r12),['Pago ficticio A','Pago ficticio B'],'los movimientos no cambian');
 await importa(copiaD([a],[deuda(P,{link:{1:'a'},conf:{1:'a'}})]));igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'si las dos referencias son la misma, no hay duda');
 /* cuota sin pagar: la referencia no actúa, pero se guarda */
 await importa(copiaD([a,b2],[deuda({},{link:{1:'a'},conf:{1:'b'}})]));igual((await q.real()).debts[0].conf[1].slice().sort(),['a','b'],'cuota sin pagar: se guardan las dos');igual(await q.total(),['200,00 € 10,0 %',H('200,00')],'y no afectan al total');
 await importa(copiaD([a],[deuda(P,{link:{1:'a'}}),deuda({},{id:'dB',name:'Otra deuda',link:{1:'a'}})]));r12=await q.real();ok(r12.debts[0].link[1]==='a'&&String(r12.debts[1].conf[1])==='a','el vínculo de una cuota sin pagar tampoco se pierde');igual(await q.total(),['100,00 € 5,0 %',H('100,00')],'y vale el de la pagada');await q.fin();

 console.log(L+' · 13. Descontado en nómina y gasto residual');
 q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',200000),G('m','2027-03-09',13000,'otrosout','Pago ficticio')],debts:[deuda(P,{link:{1:'m'}})]},REF);
 igual(await q.total(),['130,00 € 6,5 %',H('130,00')],'pago aparte: cuota de 100 y 30 de resto');await modalidad('desc');await q.p.click('#cOk');await espera();igual(await q.total(),['130,00 € 6,5 %',H('130,00')],'en nómina y sin confirmar: 130');await q.p.click('[data-tcsame]');await espera();
 igual(await q.total(),['30,00 € 1,5 %',H('30,00')],'confirmado: solo cuentan 30');igual((await q.saldos()).map(x=>x[1]),['1.970,00 € · '+H('1.970,00')],'saldo 1.970 €');
 igual([await q.t('.tcPart1 b'),await q.t('.tcPart2 b')],['100,00 €','30,00 €'],'dos importes separados');ok((await q.t('.tcPart1')).startsWith(X('Ya descontado en nómina','Déjà prélevé sur le salaire'))&&(await q.t('.tcPart2')).startsWith(X('Cuenta como gasto','Compte comme dépense')),'cada uno con su nombre');
 const col=s=>q.p.$eval(s,e=>{const c=getComputedStyle(e);return[c.borderLeftColor,c.backgroundColor].join()});ok(await col('.tcPart1')!==await col('.tcPart2'),'y con aspecto distinto');
 await q.p.click('[data-tccat=otrosout]').catch(()=>{});if(!await q.p.locator('#tcTab .tcItem').count())await q.p.locator('#tcTab [data-tccat]').first().click();ok((await q.t('#tcTab .tcItem .tcRest')).includes('130,00 €'),'el detalle dice de qué total sale el resto');ok((await q.t('#fList .tcRest')).includes('30,00 € ≈ '+H('30,00')),'y la lista de movimientos también');
 let c13=true;for(const extra of [0,1])for(const w of [320,360]){if(extra)await q.p.addStyleTag({content:'#timeCard *{letter-spacing:.07em}'});await q.p.setViewportSize({width:w,height:800});if(await q.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))c13=false}ok(c13,'cabe a 320 y 360 px, también con letra ancha');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.fin.find(f=>f.id==='m').amt=10000;c.setReal(s)});await espera();ok(await q.p.locator('.tcPart1').count()===1&&await q.p.locator('.tcPart2').count()===0,'sin resto, solo el importe descontado');
 await q.p.evaluate(()=>{const c=ADS360_core,s=JSON.parse(JSON.stringify(c.getReal()));s.fin.find(f=>f.id==='m').amt=9000;c.setReal(s)});await espera();igual(await q.t('.tcPart1 b'),'90,00 €','movimiento menor que la cuota: 90, no 100');
 await q.fin();

 /* ===== Cuarta revisión de ChatGPT (sobre 1a343c2) ===== */
 console.log(L+' · 14. Marcar pagada una cuota con un vínculo en conflicto');
 for(const [modo,n,antes14,pend,elegido] of [['aparte',X('pago aparte','paiement à part'),['100,00 € 5,0 %',H('100,00')],['300,00 € 15,0 %',H('300,00')],['200,00 € 10,0 %',H('200,00')]],['desc',X('nómina','salaire'),[],['100,00 € 5,0 %',H('100,00')],[]]]){
  const x=modo==='desc'?{mode:modo,ded:{1:true}}:{mode:modo};
  q=await caso(L,'2027-03-10',{fin:[N('n','2027-03-01',200000),G('a','2027-03-09',10000,'otrosout','Pago ficticio')],debts:[deuda(P,Object.assign({link:{1:'a'}},x)),deuda({},{id:'dB',name:'Otra deuda',mode:modo,conf:{1:['a']}})]},REF);await deudas();
  igual(await q.total(),antes14,n+': antes de pagar, vale el vínculo de la cuota pagada');const f14=(await q.real()).fin;
  await q.p.evaluate(()=>document.querySelectorAll('#debtCard details').forEach(d=>d.open=true));await q.p.click('[data-dbpay="dB|1"]');await espera();if(await q.p.isVisible('#cOk'))await q.p.click('#cOk');await espera();
  ok((await q.real()).debts[1].paid[1]==='2027-03-10',n+': la segunda cuota queda pagada');
  const t1=await q.total(),s1=await q.saldos(),d1=(await q.real()).debts;igual(t1,pend,n+': total nada más pagar');ok(await q.p.locator('[data-tccheck=conf]').count()===1,n+': pregunta sin esperar a recargar');
  await q.p.reload();await q.abre();igual(await q.total(),t1,n+': el total es el mismo después de recargar');igual(await q.saldos(),s1,n+': y el saldo');igual((await q.real()).debts,d1,n+': y las deudas');igual((await q.real()).fin,f14,n+': los movimientos no cambian');
  await q.p.click('[data-tccheck=conf] [data-tcsame^="dB|"]');await espera();igual(await q.total(),elegido,n+': elegida la cuota');await q.p.reload();await q.abre();igual(await q.total(),elegido,n+': igual tras recargar');await q.fin()}
}
await b.close();console.log(bad?'FALLOS '+bad:'TODO CORRECTO');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
