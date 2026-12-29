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
 const real=p=>p.evaluate(()=>JSON.parse(JSON.stringify(ADS360_core.getReal()))),disco=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 const T=(p,f,...a)=>p.evaluate(([f,a])=>ADS360_test[f](...a),[f,a]);
 try{
 const c=await movil({t:'2027-01-02T10:00:00Z',cfg:{lab:{sem:[1,2,3,4,5],modo:'lab'}}}),p=await c.abre(),q=await c.abre();
 const act=(w,id)=>w.evaluate(id=>{const x=structuredClone(ADS360_core.getReal());x.fin.push({id,d:'2027-03-10',kind:'out',cat:'cafe',amt:100,note:''});ADS360_core.setReal(x)},id);
 const click=(w,id)=>w.evaluate(id=>document.querySelector(id).click(),id);
 const mark=async w=>{await click(w,'.modes [data-h=mes]');await click(w,'[data-day="2027-01-08"]');await click(w,'[data-freepick]');await click(w,'[data-freeset="libre"]')};
 const imp=async w=>w.evaluate(()=>{document.querySelector('#tCopy').value=JSON.stringify({jor:[],free:{},fin:[]});document.querySelector('#bPaste').click()});
 const delay=()=>p.waitForTimeout(200);
 const bridges=()=>T(p,'puentes',2027);
 let P=await bridges();
 ok(!P.some(x=>x.a<='2027-03-26'&&x.b>='2027-03-26'),'excluye festivo trabajado');
 ok(P.some(x=>x.a==='2027-10-10'&&x.b==='2027-10-12'&&!x.pide.length),'martes a sábado, domingo a martes');
 await p.evaluate(J=>{const x=structuredClone(ADS360_core.getReal());x.jor.push(J);ADS360_core.setReal(x)},jor('n','2027-10-09','22:00','2027-10-10','03:00',['2027-10-09','23:45']));
 ok(!(await bridges()).some(x=>x.a<='2027-10-10'&&x.b>='2027-10-10'),'excluye domingo con turno nocturno');
 await delay();await mark(p);await delay();await act(q,'otro');await delay();await click(p,'#tUndo');await delay();
 ok((await disco(p)).fin.some(x=>x.id==='otro'),'deshacer marca respeta gasto ajeno');
 ok(!(await disco(p)).free['2027-01-08'],'deshacer también elimina la marca propia');
 await imp(p);await act(q,'durante');await delay();await click(p,'#cOk');await delay();
 ok((await disco(p)).fin.some(x=>x.id==='durante'),'importación interrumpida si hay cambios');
 await imp(p);await click(p,'#cOk');await delay();ok(!(await disco(p)).fin.length,'importación confirmada sustituye historial');
 await act(q,'obsoleto');await delay();ok(!(await disco(p)).fin.length,'ventana anterior a la importación no escribe');
 const d=await movil(),u=await d.abre(),v=await d.abre();
 await u.evaluate(()=>addEventListener('storage',e=>e.stopImmediatePropagation(),true));
 await v.evaluate(()=>ADS360_core.reset());await delay();await act(u,'cuentaAnterior');await delay();
 ok(!(await disco(v)).fin.length,'tras reset de cuenta no entra gasto de la otra ventana');
 const f=await movil(),a=await f.abre();await act(a,'borrar');await delay();await f.addInitScript(()=>addEventListener('storage',e=>e.stopImmediatePropagation(),true));const b2=await f.abre();
 ok((await real(b2)).fin.length===2,'la ventana antigua conoce ambos gastos');
 await a.evaluate(()=>{let x=structuredClone(ADS360_core.getReal());x.fin=[];delete x.free['2027-03-15'];ADS360_core.setReal(x)});
 await delay();
 await b2.evaluate(()=>{let x=structuredClone(ADS360_core.getReal());x.fin[0].amt=999;x.free['2027-03-15']='vacaciones';ADS360_core.setReal(x)});
 await delay();const deleted=await disco(a);
 ok(!deleted.fin.length&&!deleted.free['2027-03-15'],'editar desde una vista antigua no resucita un gasto ni una marca borrados');
 const g=await movil({t:null,datos:null}),w=await g.abre();
 async function login(mail){
   await w.evaluate(()=>ADS360_core.go('cuenta'));
   await w.fill('#acEmail',mail);await w.fill('#acPw','secreto123');await w.click('#acGo');
 }
 await login('a@test.es');await w.waitForFunction(()=>ADS360_sync.status().init);
 const z=await g.abre();await z.evaluate(()=>addEventListener('storage',e=>e.stopImmediatePropagation(),true));
 await click(w,'#acOut');await click(w,'#cOk');await login('calendario@test.invalid');
 await w.waitForSelector('#sC.on');await click(w,'#cOk');await delay();
 await w.waitForFunction(()=>{const s=ADS360_sync.status();return s.email==='calendario@test.invalid'&&s.init&&s.k==='ok'});
 await act(z,'viejo');await delay();
 ok(!(await disco(w)).fin.some(x=>x.id==='viejo'),'cambio real de cuenta simulada A a C, ventana suspendida');
 const race=async(w,id)=>w.evaluate(([id,key])=>{
 const set=Storage.prototype.setItem;
 let once=true;
 Storage.prototype.setItem=function(k,v){
 if(k===key&&once){once=false;let stop=performance.now()+180;while(performance.now()<stop){}}
 return set.call(this,k,v)};
 const x=structuredClone(ADS360_core.getReal());x.fin.push({id,d:'2027-03-10',kind:'out',cat:'cafe',amt:100,note:''});ADS360_core.setReal(x)
 },[id,KEY]);

 const h=await movil({datos:null}),h1=await h.abre(),h2=await h.abre();
 await Promise.all([race(h1,'uno'),race(h2,'dos')]);await h1.waitForTimeout(1000);
 ok((await disco(h1)).fin.map(x=>x.id).sort().join()==='dos,uno','dos escrituras simultáneas con 180 ms de pausa antes de escribir');
 await Promise.all([h1.reload(),h2.reload()]);
 await Promise.all([h1,h2].map(page=>page.waitForFunction(()=>window.ADS360_core)));
 for(const page of [h1,h2])ok((await real(page)).fin.map(x=>x.id).sort().join()==='dos,uno','ambos gastos tras recargar');
 const fallback=await movil({datos:null});
 await fallback.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined}));
 const l=await fallback.abre(),r=await fallback.abre();
 await Promise.all([race(l,'uno'),race(r,'dos')]);await l.waitForTimeout(1000);
 ok((await disco(l)).fin.map(x=>x.id).sort().join()==='dos,uno','IndexedDB sin Web Locks conserva las dos altas');
 await fallback.close();
 const impCtx=await movil(),first=await impCtx.abre();await imp(first);await click(first,'#cOk');await delay();
 const after=await impCtx.abre();await act(after,'posterior');await delay();await click(first,'#tUndo');await delay();
 ok((await disco(first)).fin.some(x=>x.id==='posterior'),'una acción posterior impide restaurar una copia obsoleta');
 const solo=await movil(),s1=await solo.abre();await imp(s1);await click(s1,'#cOk');await delay();
 await click(s1,'#tUndo');await delay();
 ok((await disco(s1)).fin.some(x=>x.id==='f1'),'sin cambios posteriores se puede deshacer la importación');
 await Promise.all([c,d,f,g,h,impCtx,solo].map(ctx=>ctx.close()));
 {
 const c=await movil({t:'2027-01-01T10:00:00Z'}),p=await c.abre();
 const out=await p.evaluate(()=>{
 const T=ADS360_test;let rows=[];
 for(let mask=1;mask<128;mask++){
 const sem=[0,1,2,3,4,5,6].filter(k=>mask&(1<<k));T.cfg.lab={sem,modo:'lab'};rows.push([sem,T.puentes(2027)])
 }
 return rows
 });
 let total=0,bad=[];
 for(const [days,ps] of out)for(const x of ps){
 const L=rango(x.a,x.b),req=L.filter(d=>days.includes(sem(d))&&!FEST[d]&&!DATOS.free[d]);
 if(x.n!==L.length||L.some(d=>DATOS.jor.some(j=>j.sd<=d&&d<=j.ed))||x.pide.join()!=req.join()||req.length>4||!x.F.length||x.F.some(d=>!days.includes(sem(d))||!FEST[d]))bad.push([days,x]);total++
 }
 ok(out.length===127&&total>0&&bad.length===0,'127 horarios, '+total+' propuestas comprobadas',bad.slice(0,1));
 if(bad.length||errs.length)process.exitCode=1

 }
 for(const theme of ['dark','auto']){const c=await movil({fr:true,cfg:{theme}}),p=await c.abre();await p.emulateMedia({colorScheme:'dark'});await p.click('.modes [data-h=semana]');await p.waitForTimeout(200);const L=await p.locator('.wrow b').allInnerTexts();
 ok(L.length===7&&L[2].startsWith('M ')&&L[0].startsWith('L '),theme+', francés: miércoles es M también en la semana',L);await p.click('.modes [data-h=mes]');
 const K=await p.evaluate(()=>['.calleg u.tr','.cal button.trab'].map(q=>getComputedStyle(document.querySelector(q)).backgroundColor));ok(K[0]===K[1]&&K[0]==='rgb(58, 90, 140)',theme+' oscuro: «Trabajado» se ve igual en la leyenda y en la celda',K);await c.close()}
 console.log('errores',errs);if(errs.length||fails)process.exitCode=1
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
