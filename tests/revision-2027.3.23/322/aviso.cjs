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
 try{
 const c=await movil(),p=await c.abre();
 console.log(await p.evaluate(k=>{
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){if(key===k||key.startsWith(k+'~'))throw new DOMException('Prueba','QuotaExceededError');return original.call(this,key,value)};
  const x=structuredClone(ADS360_core.getReal());
  x.jor.push({id:'sintetica',sd:'2026-12-29',st:'06:00',ed:'',et:'',active:true,prev:'si',seg:[]});
  const result=ADS360_core.setReal(x);
  document.getElementById('updDlgGo').click();
  return {result,active:ADS360_core.activeJ(),mensaje:document.getElementById('tMsg').textContent,disco:localStorage.getItem(k),diario:Object.keys(localStorage).filter(q=>q.startsWith(k+'~'))}
 },KEY));
 await p.waitForTimeout(100);console.log('aviso posterior',await p.innerText('#tMsg'));console.log(errs);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
