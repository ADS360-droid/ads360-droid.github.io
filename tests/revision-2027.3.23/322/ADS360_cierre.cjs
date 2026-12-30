/*
 ADS 360 PRO 2027.3.21 · Prueba de pérdida al cerrar una ventana
 Base 93b4ff97b2c4265337914a968f1e7ef93bc28337
 Ejecutar con bash tests/revision-2027.3.23/anteriores.sh desde la raíz.
 Solo usa localhost y perfiles temporales. No usa cuentas reales.
 Control con dos ventanas abiertas y tres repeticiones con cierre forzado de B.
 A guarda un gasto de 1 €. Se alarga 180 ms su escritura en el navegador.
 B confirma el día libre y se cierra sin esperar a que el navegador ejecute beforeunload.
 Al volver a abrir deben estar el gasto y la marca si se confirmó el guardado.
 La salida 1 indica pérdida, error o prueba inconclusa. La salida 0 exige los dos registros.
 Revisar también el mensaje. Solo se debe confirmar tras persistir el dato.
*/
const {chromium}=require('playwright');
const KEY='ads360-tacografo-v1';
(async()=>{
 const b=await chromium.launch(),errs=[];
 async function movil(){
   const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:800},locale:'es-ES'});
   await c.clock.setFixedTime(new Date('2026-12-29T12:00:00Z'));
   await c.addInitScript(()=>{
     localStorage.setItem('ads360-pwa-welcome','1');
     sessionStorage.setItem('ads360-splash','1');
     localStorage.setItem('ads360-sb-config',JSON.stringify({url:'http://localhost:8291',key:'sb_publishable_test'}));
   });
   await c.route('**/*',r=>new URL(r.request().url()).hostname==='localhost'?r.continue():r.abort());
   c.abre=async()=>{
     const p=await c.newPage();
     p.on('pageerror',e=>errs.push(e.message));
     await p.goto('http://localhost:8290/');
     await p.waitForFunction(()=>window.ADS360_core&&window.ADS360_test);
     await p.evaluate(()=>ADS360_core.go('calendario'));
     return p
   };
   return c
 }
 const real=p=>p.evaluate(()=>ADS360_core.getReal());
 try{
 for (const force of [false,true,true,true]){
 const ctx=await movil(),a=await ctx.abre(),w=await ctx.abre();
 await w.evaluate(()=>{document.querySelector('.modes [data-h=mes]').click();document.querySelector('.cal [data-day="2026-12-29"]').click();document.querySelector('[data-freepick]').click()});
 let ready;const gate=new Promise(r=>ready=r);await a.exposeFunction('startWrite',()=>ready());
 await a.evaluate(k=>{
 const orig=Storage.prototype.setItem;
 Storage.prototype.setItem=function(key,value){if(key===k){window.startWrite();let end=performance.now()+180;while(performance.now()<end){}}
 return orig.call(this,key,value)};
 const x=structuredClone(ADS360_core.getReal());x.fin.push({id:'cafe',d:'2026-12-29',kind:'out',cat:'cafe',amt:100,note:''});ADS360_core.setReal(x)
 },KEY);
 await Promise.race([gate,new Promise((_,reject)=>setTimeout(()=>reject(Error("No se observó escritura en A")),5000))]);
 const t=Date.now();
 const mark=await w.evaluate(()=>{document.querySelector('[data-freeset="libre"]').click();return [document.querySelector('#tMsg').textContent,ADS360_core.getReal().free]});
 if(force)await w.close({runBeforeUnload:false});
 const ms=Date.now()-t;await a.waitForTimeout(600);
 const n=await ctx.abre(),r=await real(n);console.log(JSON.stringify({force,ms,mark,persisted:r.free,expenses:r.fin.length,errs}));if(ms>=180||r.free['2026-12-29']!=='libre'||r.fin.length!==1||errs.length)process.exitCode=1;await ctx.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
