/* 2027.3.18 · Jornada conectada con Finanzas: salario único, valor de la hora, minuto y día, desglose, provisional y definitivo · SOLO DATOS INVENTADOS
   node tests/e2e-jornada-finanzas.js   (necesita tests/mock-supabase.js en 8090; en 8091 para dos móviles) */
const {chromium}=require('playwright');const APP='http://localhost:8090/',SB='http://127.0.0.1:8091';
let bad=0;const ok=(c,m)=>{console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)bad++};const plano=s=>s.replace(/\s+/g,' ');const p2=n=>String(n).padStart(2,'0');
/* Jornada tipo: 6 h conducción, 1 h pausa, 1 h disponibilidad, 2 h otros trabajos = 8 h de trabajo en 10 h.
   Enero: 20 jornadas (160 h) y los otros 11 días libres. Febrero: 20 jornadas (160 h), sin marcar los otros 8. Marzo en curso (día 5): 4 jornadas (32 h).
   Salario 1.600 €: 10,00 €/h · 0,167 €/min · 80,00 €/día. Vivienda 200 € = 20 h = 2,5 días. */
const jor=(d,x)=>Object.assign({id:'j'+d,sd:d,st:'07:00',ed:d,et:'17:00',prev:'no',seg:[['cond','07:00','13:00'],['pausa','13:00','14:00'],['disp','14:00','15:00'],['otros','15:00','17:00']].map((s,i)=>({id:'s'+i+d,type:s[0],sd:d,st:s[1],ed:d,et:s[2]}))},x);
const D=()=>{const j=[],free={};for(let n=1;n<=31;n++){const d='2027-01-'+p2(n);if(n<=20)j.push(jor(d));else free[d]='libre'}for(let n=1;n<=20;n++)j.push(jor('2027-02-'+p2(n)));for(let n=1;n<=4;n++)j.push(jor('2027-03-'+p2(n)));
 return{jor:j,free,fuel:[],trips:[],nights:[],veh:[],comp:{},debts:[],fin:[{id:'v1',d:'2027-01-05',kind:'out',cat:'vivienda',amt:20000,note:''},{id:'v2',d:'2027-02-05',kind:'out',cat:'vivienda',amt:20000,note:''},{id:'v3',d:'2027-03-02',kind:'out',cat:'vivienda',amt:20000,note:''}]}};
(async()=>{const b=await chromium.launch();
const abre=async(L,d,cfg,hoy,w)=>{const c=await b.newContext({viewport:{width:w||360,height:800},serviceWorkers:'block',reducedMotion:'reduce'});await c.route(/supabase\.co/,r=>r.abort());await c.clock.install({time:new Date(hoy||'2027-03-05T20:00:00+01:00')});
 await c.addInitScript(([d,L,cfg])=>{localStorage.setItem('ads360-pwa-welcome','1');if(!localStorage.getItem('ads360-tacografo-v1')){localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-config-v3',JSON.stringify(Object.assign({lang:L},cfg)))}},[d,L,cfg||{}]);
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(APP);
 const o={c,p,errs,t:async s=>plano(await p.innerText(s)),fin:async()=>{await p.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('timeCard').open=true});await p.waitForTimeout(200)},
  modo:async k=>{await p.click('[data-fm="'+k+'"]');await p.waitForTimeout(150)},ant:async()=>{await p.click('#fPrev');await p.waitForTimeout(200)},sig:async()=>{await p.click('#fNext');await p.waitForTimeout(200)},cfg:()=>p.evaluate(()=>JSON.parse(JSON.stringify(ADS360_core.getCfg()))),real:()=>p.evaluate(()=>JSON.stringify(ADS360_core.getReal())),
  pon:async(n,btn)=>{await p.click('#lfEdit');await p.fill('#lfNet',n);await p.click(btn||'#lfSave');await p.waitForTimeout(200)}};
 await o.fin();return o};
const tareas=['es','fr'].map(L=>async()=>{const X=(es,fr)=>L==='es'?es:fr,A=await abre(L,D()),{p,t}=A,ini=await A.real(),k=(c,m)=>ok(c,L+': '+m);
 await A.modo('mes');k(!(await A.cfg()).tcPay&&/^$/.test(await t('#lfPay')),'sin salario de fábrica');
 k((await t('#lfOut')).includes(X('Pon tu salario','Indiquez votre salaire'))&&/32 h/.test(await t('#lfOut')),'las horas ya están, solo falta el salario');
 for(const v of['0','-5','abc',''])await p.click('#lfEdit').catch(()=>{}),await p.fill('#lfNet',v),await p.click('#lfSave'),k(!(await A.cfg()).tcPay&&(await t('#lfErr')).length>5,'rechaza «'+v+'»'),await p.click('#lfCancel');
 await A.pon('1.600');let o=await t('#lfOut');
 k(JSON.stringify((await A.cfg()).tcPay)==='{"list":[{"m":"","net":160000}]}','salario guardado una vez');
 k(/10,00 €/.test(o)&&/0,167 €/.test(o)&&/80,00 €/.test(o),'marzo en curso: 10 €/h, 0,167 €/min, 80 €/día con la media de enero y febrero');
 k(/32 h/.test(o)&&/160 h/.test(o)&&o.includes(X('Provisional','Provisoire'))&&o.includes(X('El mes no ha terminado','Le mois n’est pas terminé')),'marzo es provisional: 32 h reales, 160 h estimadas');
 k(o.includes(X('meses usados: 2','mois utilisés : 2')),'dice cuántos meses usa');
 for(const [n,v] of [[X('Conducción','Conduite'),'24 h'],[X('Otros trabajos','Autres tâches'),'8 h'],[X('Disponibilidad','Disponibilité'),'4 h'],[X('Pausas','Pauses'),'4 h'],[X('Descansos','Repos'),'0 min']]){const f=(await p.locator('#lfOut .lfK').allInnerTexts()).map(plano).find(x=>x.startsWith(n))||'';k(f.endsWith(v),n+' aparte: '+v+' ('+f+')')}
 k(/8,00 €/.test(o),'con disponibilidad y pausas: 1.600 € / 200 h = 8 €');
 await p.click('#tcActual');await p.waitForTimeout(150);let r=await t('#tcResults');k(/20 h/.test(r)&&/2,5/.test(r)&&/12,50 %/.test(r),'gasto de 200 € = 20 h = 2,5 días = 12,5 %');
 k((await t('#tcState'))===X('Provisional','Provisoire'),'Gastos en horas también lo marca');
 /* Febrero: terminado, sin nómina y con 8 días sin marcar */
 await A.ant();o=await t('#lfOut');k(o.includes(X('Provisional','Provisoire'))&&/160 h/.test(o)&&/: 8/.test(o.replace(/\s:/g,':')),'febrero: horas reales y motivos ('+X('8 días sin marcar','8 jours')+')');
 await p.click('[data-lfclose="1"]');await p.waitForTimeout(200);k((await t('#lfOut')).includes(X('Definitivo','Définitif'))&&(await A.cfg()).tcClose['2027-02'].min===9600,'confirmado: definitivo');
 await p.evaluate(()=>{const R=JSON.parse(JSON.stringify(ADS360_core.getReal())),j=R.jor.find(x=>x.sd==='2027-02-20');j.et='18:00';j.seg[3].et='18:00';ADS360_core.setReal(R)});await p.waitForTimeout(250);
 o=await t('#lfOut');k(/161 h/.test(o)&&/9,94 €/.test(o)&&o.includes(X('han cambiado','ont changé')),'corregir la jornada actualiza solo (161 h, 9,94 €) y vuelve a provisional');
 await p.evaluate(s=>ADS360_core.setReal(JSON.parse(s)),ini);await p.waitForTimeout(250);k((await t('#lfOut')).includes(X('Definitivo','Définitif')),'al deshacer la corrección, definitivo otra vez');
 await p.click('[data-lfclose="0"]');await p.waitForTimeout(200);k((await t('#lfOut')).includes(X('Provisional','Provisoire')),'se puede reabrir');
 /* Enero: todos los días informados. Falta la nómina; al registrarla queda definitivo sin confirmar */
 await A.ant();k((await t('#lfOut')).includes(X('La nómina no está','La paie n’est pas')),'enero: solo falta la nómina');
 await p.evaluate(()=>{const R=JSON.parse(JSON.stringify(ADS360_core.getReal()));R.fin.push({id:'n1',d:'2027-01-31',kind:'in',cat:'salario',amt:176000,note:''});ADS360_core.setReal(R)});await p.waitForTimeout(250);
 o=await t('#lfOut');k(o.includes(X('Definitivo','Définitif'))&&/11,00 €/.test(o)&&/88,00 €/.test(o)&&!(await p.locator('[data-lfclose]').count()),'con nómina de 1.760 €: definitivo solo, 11 €/h y 88 €/día');
 /* Año */
 await A.modo('ano');o=await t('#lfOut');k((await p.locator('#lfOut tbody tr').count())===3&&/11,00 €\/h/.test(o)&&/10,00 €\/h/.test(o),'año: un renglón por mes');k(/10,50 €/.test(o)&&/84,00 €/.test(o),'año: 3.360 € / 320 h = 10,50 €; / 40 días = 84 €');
 await p.click('[data-lfm="2027-02"]');await p.waitForTimeout(200);k((await t('#lfOut')).includes(X('Febrero','Février')),'tocar un mes lo abre');
 /* Subida de sueldo desde marzo; luego corregir todo */
 await A.sig();await A.pon('2000');k(/12,50 €/.test(await t('#lfOut')),'desde marzo, 2.000 €: 12,50 €/h');await A.ant();k(/10,00 €/.test(await t('#lfOut')),'febrero conserva 1.600 €');
 await A.pon('1800','#lfFix');k(JSON.stringify((await A.cfg()).tcPay.list)==='[{"m":"","net":180000},{"m":"2027-03","net":200000}]','corregir los anteriores no toca marzo');
 await p.click('#tUndo');await p.waitForTimeout(200);k(/10,00 €/.test(await t('#lfOut')),'deshacer');
 await p.click('#lfEdit');await p.click('[data-lfdel="2027-03"]');await p.waitForTimeout(200);k((await A.cfg()).tcPay.list.length===1,'quitar un cambio de sueldo');
 /* Futuro */
 await A.sig();await A.sig();o=await t('#lfOut');k(o.includes(X('Previsión','Prévision'))&&/10,00 €/.test(o),'abril: previsión, sin escribir horas');
 /* Recarga, copia y datos */
 await p.reload();await A.fin();k(/1\.600,00 €/.test(await t('#lfPay')),'se conserva al recargar');
 const real=JSON.parse(await A.real());real.fin=real.fin.filter(f=>f.id!=='n1');k(JSON.stringify(real)===ini,'jornadas y movimientos intactos');
 await p.evaluate(()=>{ADS360_core.go('ajustes');ADS360_core.go('finanzas');document.querySelector('.mpb #mpNew').click()});k(await p.inputValue('#mpInc')==='1600,00','el desglose nuevo ya trae el salario');
 let cabe=true;await A.modo('ano');for(const w of[320,360,412])for(const m of['ano','mes']){await p.setViewportSize({width:w,height:800});await A.modo(m);if(m==='mes'&&!await p.isVisible('#lfForm'))await p.click('#lfEdit');if(await p.evaluate(()=>{const e=document.getElementById('lifeCard');return document.documentElement.scrollWidth>innerWidth||e.scrollWidth>e.clientWidth+1}))cabe=false}k(cabe,'cabe a 320, 360 y 412 px');
 if(L==='fr'){await p.evaluate(()=>document.querySelectorAll('#lifeCard details').forEach(x=>x.open=true));await p.waitForTimeout(200);let f=await t('#lifeCard');await A.ant();f+=await t('#lifeCard');const es=['Salario','Horas','Hora ','Jornada','Mes ','trabajo','Por qué','Cuenta','Aparte','días','Usar'].filter(w=>f.includes(w));k(!es.length,'francés completo '+es);k(!/\b(tu|ton|tes)\b/i.test(f),'trato de «vous»')}
 if(process.env.OUT){await p.click('#lfCancel').catch(()=>{});await p.setViewportSize({width:390,height:844});for(const m of['mes','ano']){await A.modo(m);await p.locator('#lifeCard').screenshot({path:process.env.OUT+'/vida-'+m+'-'+L+'.png'})}}
 await p.evaluate(()=>ADS360_core.reset());const z=await A.cfg();k(z.tcPay===null&&z.tcClose===null,'cambio de cuenta: el salario no pasa a otra persona');
 k(!A.errs.length,'sin errores de JavaScript '+A.errs.slice(0,2));await A.c.close()});
tareas.push(async()=>{/* Casos límite */
 /* Jornada nocturna entre dos meses: 22:00 del 31/1 a 06:00 del 1/2 */
 const n={id:'n',sd:'2027-01-31',st:'22:00',ed:'2027-02-01',et:'06:00',prev:'pend',seg:[{id:'a',type:'cond',sd:'2027-01-31',st:'22:00',ed:'2027-02-01',et:'06:00'}]},base=D();
 let A=await abre('es',Object.assign(D(),{jor:[n]}),{tcPay:{list:[{m:'',net:160000}]}});await A.modo('mes');await A.ant();let f=await A.t('#lfOut');ok(/trabajo 6 h/i.test(f)&&/Días trabajados 0/.test(f)&&!/Infinity|NaN/.test(f),'nocturna: 6 h en febrero, el día cuenta en enero');await A.ant();f=await A.t('#lfOut');ok(/trabajo 2 h/i.test(f)&&/Días trabajados 1/.test(f),'nocturna: 2 h y el día en enero');await A.c.close();
 /* Pocos datos: no se inventa una media */
 A=await abre('es',Object.assign(D(),{jor:base.jor.slice(-4),free:{}}),{tcPay:{list:[{m:'',net:160000}]}});await A.modo('mes');f=await A.t('#lfOut');ok(/pocos días/.test(f),'día 5 sin meses anteriores: avisa');await A.sig();ok(/Aún no hay meses suficientes/.test(await A.t('#lfOut')),'mes futuro sin historial: no inventa horas');await A.c.close();
 /* Ritmo: día 10 de marzo con 8 jornadas (64 h) y 2 días sin marcar: 64/10*31 = 198 h 24 min */
 A=await abre('es',Object.assign(D(),{jor:Array.from({length:8},(_,i)=>jor('2027-03-'+p2(i+1))),free:{}}),{tcPay:{list:[{m:'',net:160000}]}},'2027-03-10T20:00:00+01:00');await A.modo('mes');ok(/ritmo de este mes: 198 h 24 min/.test(await A.t('#lfOut')),'sin meses anteriores: ritmo del mes');await A.c.close();
 /* Jornada abierta: no se puede cerrar el mes; tiempo sin clasificar: se avisa */
 let d=D();delete d.jor[25].ed;delete d.jor[25].et;d.jor[26].seg.splice(2,1);A=await abre('es',d,{tcPay:{list:[{m:'',net:160000}]}});await A.modo('mes');await A.ant();f=await A.t('#lfOut');ok(/Jornadas sin hora de fin: 1/.test(f)&&/no cuenta como trabajo: 1 h/.test(f)&&!(await A.p.locator('[data-lfclose]').count()),'jornada sin terminar: no deja dar el mes por definitivo');await A.c.close();
 /* Actualizar con la referencia de la 2027.3.17: mismo resultado que antes hasta que se pone el salario */
 A=await abre('es',D(),{tcRef:{net:200000,min:12000}});await A.modo('mes');ok(/10,00 €/.test(await A.t('#tcRate'))&&(await A.cfg()).tcRef.min===12000,'la referencia antigua sigue valiendo');await A.pon('1600');ok(/8,00 €/.test(await A.t('#tcRate')),'con salario: 1.600 € y las 200 h de la referencia');
 await A.p.fill('#tcNet','2000');await A.p.click('#tcSave');await A.p.waitForTimeout(200);ok(/2\.000,00 €/.test(await A.t('#lfPay'))&&/10,00 €/.test(await A.t('#tcRate')),'cambiar el neto abajo cambia el mismo salario');
 await A.p.click('#tcForget');await A.p.waitForTimeout(200);ok(/12,50 €/.test(await A.t('#tcRate')),'sin referencia: horas automáticas');
 const cp=await A.p.evaluate(()=>{const c=ADS360_core.getCfg();return!!c.tcPay});ok(cp,'salario en los ajustes');await A.c.close();
 /* Datos dañados y PIN */
 A=await abre('es',D(),{tcPay:{list:[{m:'x',net:5},{m:'',net:-3},null,{m:'',net:160000}]},tcClose:{'2027-02':'x'}});await A.modo('mes');ok(/1\.600,00 €/.test(await A.t('#lfPay'))&&!A.errs.length,'salario dañado: se usa solo lo válido');await A.c.close();
 A=await abre('es',D(),{tcPay:{list:[{m:'',net:160000}]},pinHash:'x'});ok(!(await A.p.isVisible('#lifeCard'))&&!/€/.test(await A.p.evaluate(()=>document.getElementById('lifeCard').textContent.replace(/\(€\)/g,''))),'con PIN: ni se ve ni queda en la página');await A.c.close();
 /* Jornada en marcha: Finanzas avanza sola */
 d=D();d.jor=d.jor.slice(0,40);d.jor.push({id:'viva',sd:'2027-03-05',st:'19:00',ed:'',et:'',active:true,prev:'no',seg:[],live:{type:'cond',sd:'2027-03-05',st:'19:00'}});A=await abre('es',d,{tcPay:{list:[{m:'',net:160000}]}});await A.modo('mes');const a1=await A.t('#lfOut');await A.c.clock.runFor(30*60000);const a2=await A.t('#lfOut');ok(/Conducción Cuenta como trabajo 1 h /.test(a1)&&/Conducción Cuenta como trabajo 1 h 30 min/.test(a2),'jornada en marcha: de 1 h a 1 h 30 min sin tocar nada');await A.c.close()});
tareas.push(async()=>{/* Reloj, año, solapes, borrados y duplicados */
 const pay={tcPay:{list:[{m:'',net:160000}]}},noche=(a,b,id)=>({id:id||'n',sd:a,st:'22:00',ed:b,et:'06:00',prev:'pend',seg:[{id:'a',type:'cond',sd:a,st:'22:00',ed:b,et:'06:00'}]}),V=(x)=>Object.assign(D(),{jor:[],free:{},fin:[]},x);
 let A=await abre('es',V({jor:[noche('2027-03-27','2027-03-28')]}),pay,'2027-04-05T12:00:00+02:00');await A.modo('mes');await A.ant();ok(/trabajo 7 h /i.test(await A.t('#lfOut')),'cambio a horario de verano: 22:00 a 06:00 son 7 h');await A.c.close();
 A=await abre('fr',V({jor:[noche('2027-10-30','2027-10-31')]}),pay,'2027-11-05T12:00:00+01:00');await A.modo('mes');await A.ant();ok(/travail 9 h /i.test(await A.t('#lfOut')),'cambio a horario de invierno: son 9 h');await A.c.close();
 A=await abre('es',V({jor:[noche('2026-12-31','2027-01-01')]}),pay,'2027-02-05T12:00:00+01:00');await A.modo('mes');await A.ant();ok(/trabajo 6 h /i.test(await A.t('#lfOut')),'Nochevieja: 6 h en enero de 2027');await A.ant();ok(/Diciembre 2026/.test(await A.t('#lfOut'))&&/trabajo 2 h /i.test(await A.t('#lfOut')),'y 2 h en diciembre de 2026');await A.modo('ano');ok((await A.p.locator('#lfOut tbody tr').count())===1,'cada año, solo sus meses');await A.c.close();
 /* Conducción 07-13 y otros trabajos 12-15: la hora repetida no se atribuye */
 const so=jor('2027-02-01');so.seg=[{id:'a',type:'cond',sd:so.sd,st:'07:00',ed:so.sd,et:'13:00'},{id:'b',type:'otros',sd:so.sd,st:'12:00',ed:so.sd,et:'17:00'}];
 A=await abre('es',V({jor:[so]}),pay);await A.modo('mes');await A.ant();let f=await A.t('#lfOut');ok(/trabajo 9 h /i.test(f)&&/Superpuesto \(sin atribuir\) Sin asignar: no cuenta 1 h/.test(f),'actividades superpuestas: 9 h de trabajo y 1 h aparte');await A.c.close();
 /* Cuota de 100 € pagada y anotada también como movimiento: vinculada, cuenta una vez. Otra deuda en nómina no se resta */
 const d=D();d.fin.push({id:'q',d:'2027-02-15',kind:'out',cat:'otrosout',amt:10000,note:''});d.debts=[{id:'dA',name:'Ejemplo',total:30000,n:3,start:'2027-02',day:15,mode:'aparte',paid:{0:'2027-02-15'},link:{0:'q'},note:''},{id:'dN',name:'Nómina',total:10000,n:2,start:'2027-02',day:0,mode:'desc',paid:{},note:''}];
 A=await abre('es',d,pay);await A.modo('mes');await A.ant();f=await A.t('#lfOut');ok(/Gastado este mes [^€]*300,00 € 30 h/.test(f),'200 € + cuota vinculada de 100 € = 300 € = 30 h, sin duplicar');ok(/Te queda del salario [^€]*1\.300,00 € 130 h/.test(f),'quedan 1.300 € = 130 h');ok(/Deudas por pagar [^€]*300,00 € 30 h/.test(f),'deudas pendientes: 200 € + 100 € = 30 h');
 ok((await A.t('#tcTot')).includes('300,00 €'),'coincide con Gastos en horas');
 const cambia=async fn=>{await A.p.evaluate(s=>{const R=JSON.parse(JSON.stringify(ADS360_core.getReal()));(0,eval)('('+s+')')(R);ADS360_core.setReal(R)},String(fn));await A.p.waitForTimeout(200);return A.t('#lfOut')};
 f=await cambia(R=>{R.jor=R.jor.filter(j=>j.sd!=='2027-02-20')});ok(/trabajo 152 h/i.test(f)&&/Días trabajados 19/.test(f)&&/10,53 €/.test(f),'borrar una jornada: 152 h, 19 días, 10,53 €/h');
 f=await cambia(R=>{R.fin=R.fin.filter(x=>x.id!=='v2')});ok(/Gastado este mes [^€]*100,00 €/.test(f),'borrar un gasto');
 f=await cambia(R=>{R.fin.push({id:'n1',d:'2027-02-26',kind:'in',cat:'salario',amt:152000,note:''},{id:'d1',d:'2027-02-26',kind:'in',cat:'dietas',amt:50000,note:''})});ok(/10,00 €/.test(f)&&/Salario registrado: 1\.520,00 €/.test(f),'la nómina sustituye al salario mensual; las dietas no suben la hora');
 ok(!A.errs.length,'sin errores de JavaScript');await A.c.close()});
tareas.push(async()=>{const movil=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844}}),p=await c.newPage();await c.addInitScript(sb=>{localStorage.setItem('ads360-sb-config',JSON.stringify({url:sb,key:'sb_publishable_test'}));localStorage.setItem('ads360-pwa-welcome','1')},SB);
 await p.goto(APP);await p.waitForTimeout(800);await p.evaluate(()=>ADS360_core.go('cuenta'));await p.waitForSelector('#acEmail');await p.fill('#acEmail','vida@test.es');await p.fill('#acPw','secreto123');await p.click('#acGo');await p.waitForTimeout(2500);if(await p.isVisible('#acEmail'))throw Error('la cuenta de prueba no ha entrado');return{c,p}};
 const sync=async m=>{await m.p.evaluate(()=>window.ADS360_sync.sync(true));await m.p.waitForTimeout(1500)},pay=m=>m.p.evaluate(()=>JSON.stringify(ADS360_core.getCfg().tcPay));
 const A=await movil();await A.p.evaluate(()=>ADS360_core.go('finanzas'));await A.p.click('#lfEdit');await A.p.fill('#lfNet','1600');await A.p.click('#lfSave');await sync(A);
 const B=await movil();ok(await pay(B)==='{"list":[{"m":"","net":160000}]}','el segundo móvil recibe el salario');
 await B.p.evaluate(()=>ADS360_core.go('finanzas'));await B.p.click('#lfEdit');await B.p.click('[data-lfdel]');await sync(B);await sync(A);ok(await pay(A)==='{}','quitarlo llega al otro móvil');await A.c.close();await B.c.close()});
await Promise.all(tareas.map(f=>f()));
await b.close();console.log(bad?'FALLOS '+bad:'TODO CORRECTO');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
