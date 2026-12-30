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
 for(const delta of [60000,-60000,-3600000]){
  const c=await movil(),s=await c.newPage();await s.goto('http://localhost:8290/version.json');
  await s.evaluate(key=>new Promise(ok=>{navigator.locks.request('ads360:'+key,()=>new Promise(r=>{window.soltar=r;ok(true)}))}),KEY);
  async function marca(tipo){
   const p=await c.abre();await p.evaluate(m=>{
    const copia={jor:[],free:{},fin:[{id:m,d:'2026-12-29',kind:'out',cat:'cafe',amt:100,note:m}]};
    document.querySelector('#tCopy').value=JSON.stringify(copia);
    document.querySelector('#bPaste').click();document.querySelector('#cOk').click()
   },tipo);
   await p.waitForFunction(()=>document.querySelector('#tMsg').textContent.includes('Copia importada'),null,{timeout:3500});
   console.log(await p.evaluate(k=>[document.querySelector('#tMsg').textContent,Object.keys(localStorage).filter(q=>q.startsWith(k+'~')).map(q=>JSON.parse(localStorage[q]).t)],KEY));
   return p
  }
  const a=await marca('copia1');await a.close();
  // Simular que solo el diario de IndexedDB sobrevivió al cierre.
  await s.evaluate(k=>Object.keys(localStorage).filter(q=>q.startsWith(k+'~')).forEach(q=>localStorage.removeItem(q)),KEY);
  await c.clock.setFixedTime(new Date(Date.parse('2026-12-29T12:00Z')+delta));
  const w=await marca('copia2');
  await s.evaluate(()=>window.soltar());await s.waitForTimeout(900);
  const v=await c.abre();console.log('reloj',delta,'tras recarga',await v.evaluate(()=>ADS360_core.getReal().fin.map(x=>x.id)));
  await c.close()
 }
 console.log(errs)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
