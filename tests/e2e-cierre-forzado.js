/* Cierre inesperado durante un guardado. Se mata el proceso del navegador (kill -9) y se vuelve a abrir el mismo perfil. Datos ficticios.
   Regla: si la aplicación dijo «Guardado», el registro tiene que estar al volver a abrir; ni perdido, ni repetido, ni resucitado.
   Uso: node tests/e2e-cierre-forzado.js   (APP=… y VECES=… opcionales; necesita tests/mock-supabase.js para el cambio de cuenta) */
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process');
const APP=process.env.APP||'http://localhost:8090/',VECES=+process.env.VECES||3,K='ads360-tacografo-v1',SW=process.env.SIN_CONEXION!=='0';
let fails=0;const ok=(c,m,x)=>{console.log((c?'  ✔ ':'  ✘ ')+m+(c||x===undefined?'':' → '+JSON.stringify(x)));if(!c)fails++},espera=ms=>new Promise(r=>setTimeout(r,ms));
const dir=()=>fs.mkdtempSync(path.join(os.tmpdir(),'ads360cierre-'));
async function abre(d,sw){const c=await chromium.launchPersistentContext(d,{serviceWorkers:sw?'allow':'block',viewport:{width:390,height:800},reducedMotion:'reduce'});
 await c.route(u=>!/^(localhost|127\.0\.0\.1)$/.test(u.hostname),r=>r.abort());
 await c.addInitScript(()=>{localStorage['ads360-pwa-welcome']='1';sessionStorage['ads360-splash']='1';if(!localStorage['ads360-sb-config'])localStorage['ads360-sb-config']=JSON.stringify({url:'http://localhost:8091',key:'sb_publishable_test'})});return c}
async function pag(c){const p=await c.newPage();await p.goto(APP);await p.waitForFunction(()=>window.ADS360_test&&window.ADS360_core);return p}
const mata=async(c,d)=>{spawnSync('pkill',['-9','-f',path.basename(d)]);await c.close().catch(()=>{})};
const fin=p=>p.evaluate(()=>ADS360_core.getReal().fin.map(x=>x.note||x.id).sort());
const mete=(p,id,f)=>p.evaluate(([id,f])=>{const x=JSON.parse(JSON.stringify(ADS360_core.getReal()));x.fin.push({id,d:'2027-03-10',kind:'out',cat:'cafe',amt:100,note:id});ADS360_core.setReal(x)},[id,f]);
/* rellena el formulario de gasto y resuelve cuando la pantalla dice «Guardado» */
async function prepara(p,nota){await p.evaluate(()=>ADS360_core.go('finanzas'));await p.evaluate(()=>document.querySelector('[data-addfin=out]').click());await p.fill('#mAmt','12,34');await p.click('#mCats [data-mc=cafe]').catch(()=>p.click('#mCats button'));await p.fill('#mNote',nota)}
const guarda=(p,limite=5000)=>p.evaluate(limite=>new Promise(r=>{const v=[],t=document.getElementById('tMsg'),t0=performance.now(),mira=()=>{const x=t.textContent;if(v[v.length-1]!==x)v.push(x);if(/^Guardado: /.test(x))r({v,ms:Math.round(performance.now()-t0)})};
  t.textContent='';new MutationObserver(mira).observe(t,{childList:true,characterData:true,subtree:true});setTimeout(()=>r({v,ms:null}),limite);document.querySelector('#fM [type=submit]').click();mira()}),limite);
(async()=>{let d,c,p,q,r,s;const T=[];
 console.log('== Muerte del navegador justo al decir «Guardado», con dos ventanas guardando a la vez');
 for(let i=0;i<VECES;i++){d=dir();c=await abre(d);p=await pag(c);q=await pag(c);await mete(p,'previo');await espera(300);await Promise.all([prepara(p,'uno'),prepara(q,'dos')]);
  r=await Promise.all([guarda(p),guarda(q)]);await mata(c,d);T.push(r[0].ms,r[1].ms);
  c=await abre(d);p=await pag(c);await espera(500);s=await fin(p);ok(r.every(x=>x.ms!==null)&&s.join()==='dos,previo,uno','intento '+(i+1)+': los dos confirmados y el anterior siguen ahí',{s,r});
  await p.reload();await espera(300);ok((await fin(p)).join()==='dos,previo,uno','intento '+(i+1)+': otra recarga no repite nada',await fin(p));await c.close()}
 console.log('  tiempo hasta la confirmación (ms): '+T.join(', '));

 console.log('== Una ventana parada retiene el turno entre ventanas');
 d=dir();c=await abre(d);p=await pag(c);q=await pag(c);await espera(400);await q.evaluate(K=>{[K,'ads360:'+K].forEach(n=>navigator.locks.request(n,()=>new Promise(()=>{})))},K);await espera(100);await prepara(p,'retenido');r=await guarda(p,3000);
 ok(r.ms!==null,'se confirma sin esperar a la otra ventana',r);await mata(c,d);c=await abre(d);p=await pag(c);await espera(500);ok((await fin(p)).join()==='retenido','y sobrevive a la muerte del navegador',await fin(p));await c.close();

 console.log('== El mensaje no se adelanta al disco');
 d=dir();c=await abre(d);await c.addInitScript(()=>{const put=IDBObjectStore.prototype.put;window.frena=0;const tr=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(n,m,o){const t=tr.call(this,n,m,o);if(window.frena){const fin=performance.now()+window.frena;const s=t.objectStore(Array.isArray(n)?n[0]:n);(function sigue(){if(performance.now()<fin)s.get('x').onsuccess=sigue})()}return t}});
 p=await pag(c);await espera(400);await prepara(p,'lento');await p.evaluate(()=>{window.frena=700});r=await guarda(p);ok(r.ms>=600&&r.v.includes('Guardando…'),'con el disco lento dice «Guardando…» y confirma después ('+r.ms+' ms)',r);await c.close();
 d=dir();c=await abre(d);await c.addInitScript(()=>{IDBFactory.prototype.open=function(){throw new Error('no disponible')}});p=await pag(c);await prepara(p,'sincopia');r=await guarda(p,1500);
 ok(r.ms===null&&r.v.some(x=>/sin confirmar en el disco/i.test(x)),'si el disco no lo confirma, no dice «Guardado»: avisa',r);await espera(300);await p.reload();ok((await fin(p)).join()==='sincopia','y aun así el registro está',await fin(p));await c.close();

 console.log('== Editar, borrar, deshacer e importar: muerte tras confirmarse');
 d=dir();c=await abre(d);p=await pag(c);for(const x of ['a','b','c'])await mete(p,x);await espera(6000);/* deja que localStorage llegue al disco con a, b y c */
 await p.evaluate(()=>{const x=JSON.parse(JSON.stringify(ADS360_core.getReal()));x.fin=x.fin.filter(y=>y.id!=='a');x.fin.find(y=>y.id==='b').amt=777;ADS360_core.setReal(x)});await espera(250);await mata(c,d);
 c=await abre(d);p=await pag(c);await espera(500);s=await p.evaluate(()=>ADS360_core.getReal().fin.map(x=>x.id+x.amt).sort().join());ok(s==='b777,c100','lo borrado no reaparece y lo editado queda',s);
 await p.evaluate(()=>{document.querySelector('#tCopy').value=JSON.stringify({jor:[],free:{},fin:[{id:'copia',d:'2027-02-01',kind:'out',cat:'cafe',amt:5,note:'copia'}]});document.querySelector('#bPaste').click();document.querySelector('#cOk').click()});await espera(250);await mata(c,d);
 c=await abre(d);p=await pag(c);await espera(1500);ok((await fin(p)).join()==='copia','la copia importada queda, sin mezcla con lo anterior',await fin(p));await c.close();

 if(SW){console.log('== Sin conexión');d=dir();c=await abre(d,true);p=await pag(c);await p.evaluate(()=>navigator.serviceWorker.ready);await espera(1500);await c.setOffline(true);await p.reload();await p.waitForFunction(()=>window.ADS360_test);q=await pag(c);
 await Promise.all([prepara(p,'off1'),prepara(q,'off2')]);r=await Promise.all([guarda(p),guarda(q)]);ok(r.every(x=>x.ms!==null),'sin conexión, las dos ventanas confirman',r);await mata(c,d);
 c=await abre(d,true);await c.setOffline(true);p=await pag(c);await espera(600);ok((await fin(p)).join()==='off1,off2','muere y se abre de nuevo sin conexión: están los dos',await fin(p));await c.close()}

 if(process.env.CUENTAS!=='0'){console.log('== Cambio de cuenta (servidor simulado)');
 const entra=async(p,m)=>{await p.evaluate(()=>ADS360_core.go('cuenta'));await p.fill('#acEmail',m);await p.fill('#acPw','secreto123');await p.click('#acGo')},listo=(p,m)=>p.waitForFunction(m=>{const s=ADS360_sync.status();return s.email===m&&s.init&&s.k==='ok'},m);
 const A='a@test.es',B='calendario@test.invalid';d=dir();c=await abre(d);p=await pag(c);await entra(p,A);await listo(p,A);const antes=(await fin(p)).length;await mete(p,'deA');await espera(6000);await p.evaluate(()=>ADS360_sync.sync&&ADS360_sync.sync(true));await espera(6000);
 const suyos=await fin(p);await p.click('#acOut');await p.click('#cOk');await entra(p,B);await p.waitForSelector('#sC.on');await p.click('#cOk');await espera(60);await mata(c,d);
 c=await abre(d);p=await pag(c);await espera(2500);let e=await p.evaluate(()=>({uid:(JSON.parse(localStorage['ads360-sync-state']||'{}')).email,ses:ADS360_sync.status().email,f:ADS360_core.getReal().fin.map(x=>x.id)}));
 ok(e.uid===A?e.f.includes('deA'):!e.f.includes('deA'),'muerte en pleno cambio de cuenta: registros y cuenta coinciden ('+(e.uid===A?'sigue la anterior':'ya es la nueva')+')',e);
 const srv=async m=>{const x=dir(),k=await abre(x),g=await pag(k);await entra(g,m);await listo(g,m);await espera(500);const f=await fin(g);await k.close();return f};await c.close();
 d=dir();c=await abre(d);p=await pag(c);await entra(p,A);await listo(p,A);await mete(p,'secretoA');await espera(400);const copia=()=>p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('ads360-respaldo');q.onsuccess=()=>{const t=q.result.transaction(['d','j']),L=[];['d','j'].forEach(n=>t.objectStore(n).getAll().onsuccess=e=>L.push(JSON.stringify(e.target.result)));t.oncomplete=()=>r(L.join())}}));
 const habia=(await copia()).includes('secretoA');await p.evaluate(()=>{ADS360_core.reset()});await espera(600);const L=await copia()+await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(x=>x[0].startsWith('ads360-tacografo'))));ok(habia&&!L.includes('secretoA'),'vaciar el móvil borra también la copia interna');await c.close();
 ok((await srv(A)).filter(x=>x==='deA').length===1,'en la nube de A sigue su registro');ok(!(await srv(B)).includes('deA'),'en la nube de B no hay nada de A')}
 console.log(fails?'FALLOS: '+fails:'TODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
