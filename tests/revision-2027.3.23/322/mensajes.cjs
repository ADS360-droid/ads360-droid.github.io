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
 const c=await movil();await c.clock.setFixedTime(new Date());
 const w=await c.abre();await w.evaluate(()=>ADS360_core.go('cuenta'));
 await w.fill('#acEmail','a@test.es');await w.fill('#acPw','secreto123');await w.click('#acGo');
 await w.waitForSelector('#acNameSave',{timeout:5000});await w.waitForTimeout(600);
 await c.setOffline(true);
 console.log('Nombre',await w.evaluate(()=>{
  let original=Storage.prototype.setItem;let k='ads360-config-v3';
  Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('Prueba','QuotaExceededError');return original.call(this,key,value)};
  document.querySelector('#acName').value='Ficticio22';document.querySelector('#acNameSave').click();
  return {msg:document.querySelector('#acMsg').innerText,saved:JSON.parse(localStorage[k]||'{}').name||null}
 }));
 await w.waitForTimeout(200);console.log('aviso posterior',await w.innerText('#tMsg'));
 await c.close();
 const d=await movil(),p=await d.abre();
 console.log('Sin espacio',await p.evaluate(k=>{
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){if(key===k||key.startsWith(k+'~'))throw new DOMException('Prueba','QuotaExceededError');return original.call(this,key,value)};
  const click=sel=>document.querySelector(sel).click();
  click('.modes [data-h=mes]');click('.cal [data-day="2026-12-29"]');click('[data-freepick]');click('[data-freeset="libre"]');
  return [document.querySelector('#tMsg').textContent,localStorage.getItem(k),Object.keys(localStorage).filter(q=>q.startsWith(k+'~'))]
 },KEY));
 await p.waitForTimeout(100);console.log('aviso posterior',await p.innerText('#tMsg'));console.log(errs);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
