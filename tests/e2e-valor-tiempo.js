/* 2027.3.18 · Valor de mi tiempo: salario mensual, día = salario ÷ días del mes, hora = día ÷ 24; gastos en meses, días y horas · SOLO DATOS INVENTADOS
   node tests/e2e-valor-tiempo.js   (necesita tests/mock-supabase.js en 8090; en 8091 para dos móviles) */
const {chromium}=require('playwright');const APP='http://localhost:8090/',SB='http://127.0.0.1:8091';
let bad=0;const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)bad++};const plano=s=>s.replace(/\s+/g,' ').trim();
const O=(id,d,amt,x)=>Object.assign({id,d,kind:'out',cat:'vivienda',amt,note:''},x);
/* Salario 1.680 €. Febrero 28 días: 60,00 €/día y 2,50 €/h. Marzo 31: 54,19 y 2,26. Abril 30: 56,00 y 2,33. Febrero de 2028, 29: 57,93 y 2,41. */
const D=()=>({jor:[{id:'j1',sd:'2027-03-01',st:'07:00',ed:'2027-03-01',et:'17:00',prev:'si',seg:[{id:'s1',type:'cond',sd:'2027-03-01',st:'07:00',ed:'2027-03-01',et:'17:00'}]}],free:{},fuel:[],trips:[],nights:[],veh:[],comp:{},debts:[],
 fin:[O('v1','2027-01-05',42000),O('v2','2027-02-05',42000),O('v3','2027-03-02',42000),O('c3','2027-03-03',150,{cat:'cafe'})]});
(async()=>{const b=await chromium.launch();
const abre=async(L,d,cfg,hoy)=>{const c=await b.newContext({viewport:{width:360,height:800},serviceWorkers:'block',reducedMotion:'reduce'});await c.route(/supabase\.co/,r=>r.abort());await c.clock.install({time:new Date(hoy||'2027-03-05T20:00:00+01:00')});
 await c.addInitScript(([d,L,cfg])=>{localStorage.setItem('ads360-pwa-welcome','1');if(!localStorage.getItem('ads360-tacografo-v1')){localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-config-v3',JSON.stringify(Object.assign({lang:L},cfg)))}},[d,L,cfg||{}]);
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(APP);const w=()=>p.waitForTimeout(200);
 const o={c,p,errs,t:async s=>plano(await p.innerText(s)),fin:async()=>{await p.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('timeCard').open=true});await w()},modo:async k=>{await p.click('[data-fm="'+k+'"]');await w()},ant:async()=>{await p.click('#fPrev');await w()},sig:async()=>{await p.click('#fNext');await w()},
  cfg:()=>p.evaluate(()=>JSON.parse(JSON.stringify(ADS360_core.getCfg()))),real:()=>p.evaluate(()=>JSON.stringify(ADS360_core.getReal())),dia:async()=>(await p.locator('#lfOut .lfT b').allInnerTexts()).map(plano).join(' | '),
  pon:async(n,x)=>{await p.click('#lfEdit');await p.fill('#lfNet',n);await p.click(x||'#lfSave');await w()},cambia:async fn=>{await p.evaluate(s=>{const R=JSON.parse(JSON.stringify(ADS360_core.getReal()));(0,eval)('('+s+')')(R);ADS360_core.setReal(R)},String(fn));await w()}};
 await o.fin();return o};
const tareas=['es','fr'].map(L=>async()=>{const X=(es,fr)=>L==='es'?es:fr,A=await abre(L,D()),{p,t}=A,ini=await A.real(),k=(c,m)=>ok(c,L+': '+m);
 k(!(await A.cfg()).tcPay&&!await t('#lfPay')&&(await t('#lfOut')).includes(X('Escribe tu salario','Saisissez votre salaire')),'sin salario de fábrica: lo pide y no inventa nada');
 for(const v of['0','-5','abc','']){await p.click('#lfEdit');await p.fill('#lfNet',v);await p.click('#lfSave');k(!(await A.cfg()).tcPay&&(await t('#lfErr')).length>5,'rechaza «'+v+'»');await p.click('#lfCancel')}
 await A.pon('1.680');k(JSON.stringify((await A.cfg()).tcPay)==='{"list":[{"m":"","net":168000}]}','salario guardado una vez');
 k(await A.dia()==='54,19 € | 2,26 €','marzo, 31 días: 54,19 € y 2,26 €');k((await t('#lfOut')).includes(X('31 días de 24 horas','31 jours de 24 heures')),'dice los días del mes');
 k(!/min\b|minut/i.test(await t('#lfOut'))&&!/Conducci|Conduite|Disponib|Otros trabajos|Autres t/i.test(await t('#lfOut')+await t('#timeCard')),'sin minutos, conducción, otros trabajos ni disponibilidad');
 /* 420 € = un cuarto de mes = 186 h; 1,50 € < 1 h; total 421,50 € = 186,66 h */
 await p.click('#tcActual');await p.waitForTimeout(150);let r=await t('#tcTot');k(r.includes(X('7 días 19 h','7 jours 19 h'))&&/0,25/.test(r)&&/7,8/.test(r)&&/187 h/.test(r),'marzo: 421,50 € = 7 días 19 h = 0,25 meses = 7,8 días = 187 h · '+r);
 const li=(await p.locator('#fList .workCost').allInnerTexts()).map(plano);k(li.includes(X('≈ 7 días 18 h','≈ 7 jours 18 h'))&&li.includes('≈ < 1 h'),'cada gasto con su tiempo: '+li);
 await A.ant();k(await A.dia()==='60,00 € | 2,50 €','febrero, 28 días: cambia solo al cambiar de mes');k((await t('#lfOut')).includes(X('7 días','7 jours'))&&(await t('#lfOut')).includes('1.260,00 €'),'febrero: 420 € = 7 días y quedan 1.260 €');
 await A.sig();await A.sig();k(await A.dia()==='56,00 € | 2,33 €','abril, 30 días');for(let i=0;i<10;i++)await p.click('#fNext');await p.waitForTimeout(200);k(await A.dia()==='57,93 € | 2,41 €','febrero de 2028, bisiesto: 29 días');for(let i=0;i<11;i++)await p.click('#fPrev');await p.waitForTimeout(200);
 /* cambio de salario desde marzo, corrección y deshacer */
 await A.pon('1.860');k(await A.dia()==='60,00 € | 2,50 €','al cambiar el salario se recalcula: 1.860 € en 31 días');k((await t('#tcTot')).includes(X('7 días','7 jours')),'y los gastos también');
 await A.ant();k(await A.dia()==='60,00 € | 2,50 €'&&/1\.680,00/.test(await t('#lfPay')),'febrero conserva 1.680 €');await A.sig();
 await A.pon('1.550','#lfFix');k(await A.dia()==='50,00 € | 2,08 €','corregir');await p.click('#tUndo');await p.waitForTimeout(200);k(await A.dia()==='60,00 € | 2,50 €','deshacer');
 await A.modo('ano');k((await p.locator('#lfOut tbody tr').count())===12,'año: doce meses con su día y su hora');await p.locator('#lfOut [data-lfm]').nth(1).click();await p.waitForTimeout(200);k((await t('#lfOut')).includes(X('Febrero 2027','Février 2027')),'tocar un mes lo abre');await A.sig();
 k(await A.real()===ini,'jornadas, movimientos y deudas intactos');
 /* gasto igual o mayor que el salario */
 await A.cambia(R=>{R.fin.push({id:'g',d:'2027-03-04',kind:'out',cat:'moto',amt:186000+6250,note:''})});let li2=(await p.locator('#fList .workCost').allInnerTexts()).map(plano);k(li2.includes(X('≈ 1 mes 1 día 1 h','≈ 1 mois 1 jour 1 h')),'1.922,50 € = 1 mes 1 día 1 h · '+li2);
 k((await t('#lfOut')).includes(X('Exceso sobre el neto','Dépassement')),'gastar más que el salario se avisa');await A.cambia(R=>{R.fin=R.fin.filter(x=>x.id!=='g')});
 /* nómina registrada y dietas */
 await A.cambia(R=>{R.fin.push({id:'n',d:'2027-03-04',kind:'in',cat:'salario',amt:223200,note:''},{id:'di',d:'2027-03-04',kind:'in',cat:'dietas',amt:90000,note:''})});k(await A.dia()==='72,00 € | 3,00 €'&&(await t('#lfOut')).includes(X('Nómina registrada','Paie enregistrée')),'la nómina registrada manda y las dietas no suman');
 await A.cambia(R=>{R.fin=R.fin.filter(x=>!['n','di'].includes(x.id))});k(await A.dia()==='60,00 € | 2,50 €','al borrarla vuelve el salario mensual');
 await p.evaluate(()=>document.querySelector('#fpHero [data-addfin=out]').click());await p.fill('#mAmt','60');const f=await t('#mWork');k(f.startsWith(X('1 día','1 jour'))&&/0,03/.test(f)&&/24 h/.test(f),'al apuntar 60 €: 1 día, 0,03 meses, 24 h · '+f);await p.click('#sM [data-close]');
 await p.reload();await A.fin();k(await A.dia()==='60,00 € | 2,50 €','se conserva al cerrar y abrir');
 let ancho=true;for(const w of [320,360,390,412]){await p.setViewportSize({width:w,height:800});if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||['lifeCard','timeCard'].some(i=>{const e=document.getElementById(i);return e.scrollWidth>e.clientWidth+1})))ancho=false}k(ancho,'cabe a 320, 360, 390 y 412 px');
 if(L==='fr'){await p.evaluate(()=>{document.querySelector('.tcAbout').open=true});await p.click('#lfEdit');await p.waitForTimeout(200);const z=await t('#lifeCard')+await t('#timeCard'),es=['Salario','Un día','Una hora','días','Gast','Deudas','Equivale','Tiempo','Cambiar','Guardar','Usar','Vale desde','Hora','Día','nómina','Cancelar'];k(!es.some(w=>z.includes(w)),'francés completo '+es.filter(w=>z.includes(w))+(es.some(w=>z.includes(w))?z:''));await p.click('#lfCancel')}
 await p.evaluate(()=>{ADS360_core.getCfg().pinHash='solo-prueba';ADS360_core.go('finanzas')});await p.waitForTimeout(200);k(await p.evaluate(()=>document.getElementById('lifeCard').hidden&&!document.getElementById('lfOut').textContent&&!document.getElementById('lfPay').textContent),'con PIN no queda nada a la vista');
 k(!A.errs.length,'sin errores de JavaScript '+A.errs.slice(0,2));await A.c.close()});
tareas.push(async()=>{/* datos de versiones anteriores y datos dañados */
 let A=await abre('es',D(),{tcRef:{net:186000,min:12000}});ok(await A.dia()==='60,00 € | 2,50 €'&&(await A.t('#lfOut')).includes('Tu referencia guardada'),'la referencia de la 2027.3.17 se aprovecha: no hay que volver a escribir el salario');await A.pon('1550');ok(JSON.stringify((await A.cfg()).tcRef)==='{"net":186000,"min":12000}'&&await A.dia()==='50,00 € | 2,08 €','y no se borra al poner el salario');await A.c.close();
 for(const x of [{tcPay:'x'},{tcPay:{list:'x'}},{tcPay:{list:[null,{m:'9',net:5},{m:'',net:-1}]}},{tcRef:{net:'x'}}]){A=await abre('es',D(),x);ok(!A.errs.length&&!await A.t('#lfPay'),'dato dañado '+JSON.stringify(x)+': se ignora');await A.c.close()}
 /* cuota pagada y vinculada: una vez; en nómina: no se resta */
 const d=D();d.fin=[O('q','2027-02-15',10000),O('v','2027-02-05',20000)];d.debts=[{id:'dA',name:'Ejemplo',total:30000,n:3,start:'2027-02',day:15,mode:'aparte',paid:{0:'2027-02-15'},link:{0:'q'},note:''},{id:'dN',name:'Nómina',total:10000,n:2,start:'2027-02',day:0,mode:'desc',paid:{},note:''}];
 A=await abre('es',d,{tcPay:{list:[{m:'',net:168000}]}});await A.modo('mes');await A.ant();const f=await A.t('#lfOut');ok(/Gastado este mes [^€]*300,00 € 5 días/.test(f)&&/Te queda del salario [^€]*1\.380,00 € 23 días/.test(f)&&/Deudas por pagar [^€]*300,00 € 5 días/.test(f),'cuota vinculada una sola vez: 300 € = 5 días; quedan 23 días; deudas, 5 días · '+f);ok((await A.t('#tcTot')).includes('300,00 €'),'coincide con Gastos en tiempo');await A.c.close()});
tareas.push(async()=>{const movil=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844}}),p=await c.newPage();await c.addInitScript(sb=>{localStorage.setItem('ads360-sb-config',JSON.stringify({url:sb,key:'sb_publishable_test'}));localStorage.setItem('ads360-pwa-welcome','1')},SB);
 await p.goto(APP);await p.waitForTimeout(800);await p.evaluate(()=>ADS360_core.go('cuenta'));await p.waitForSelector('#acEmail');await p.fill('#acEmail','vida@test.es');await p.fill('#acPw','secreto123');await p.click('#acGo');await p.waitForTimeout(2500);if(await p.isVisible('#acEmail'))throw Error('la cuenta de prueba no ha entrado');return{c,p}};
 const sync=async m=>{await m.p.evaluate(()=>window.ADS360_sync.sync(true));await m.p.waitForTimeout(1500)},pay=m=>m.p.evaluate(()=>JSON.stringify(ADS360_core.getCfg().tcPay)),filas=async()=>(await(await fetch(SB+'/__state')).json()).rows;
 const A=await movil();ok(!(await filas()).some(r=>r.kind==='cfg'&&r.data&&('tcPay' in r.data)),'sin usarlo, no se envía nada nuevo a la nube');
 await A.c.setOffline(true);await A.p.evaluate(()=>ADS360_core.go('finanzas'));await A.p.click('#lfEdit');await A.p.fill('#lfNet','1600');await A.p.click('#lfSave');await A.p.waitForTimeout(200);ok(await pay(A)==='{"list":[{"m":"","net":160000}]}'&&/1\.600/.test(await A.p.innerText('#lfPay')),'funciona sin conexión');await A.c.setOffline(false);await sync(A);
 const B=await movil();ok(await pay(B)==='{"list":[{"m":"","net":160000}]}','el segundo móvil recibe el salario');
 await B.p.evaluate(()=>ADS360_core.go('finanzas'));await B.p.click('#lfEdit');await B.p.click('[data-lfdel]');await sync(B);await sync(A);ok(await pay(A)==='{}','quitarlo llega al otro móvil');const k=(await filas()).map(r=>r.user_id+r.kind+r.rid);ok(new Set(k).size===k.length,'sin filas duplicadas en la nube');await A.c.close();await B.c.close()});
await Promise.all(tareas.map(f=>f()));
await b.close();console.log(bad?'FALLOS '+bad:'TODO CORRECTO');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
