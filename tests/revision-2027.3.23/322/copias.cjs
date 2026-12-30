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
 for (const kind of ['misma','ajena','control','metadatos','anotacion-ajena','anotacion-propia']){
 const c=await movil(),s=await c.newPage();await s.goto('http://localhost:8290/version.json');
 await s.evaluate(async ([k,kind])=>{
  const owner=kind==='misma'?'B':'A', f=id=>({id,d:'2026-12-29',kind:'out',cat:'cafe',amt:100,note:id});
  localStorage[k+'-revision']='B.inicio';
  localStorage['ads360-sync-state']=JSON.stringify({uid:'B',init:false});
  const data={jor:[],free:{},fin:[f('respaldo-'+owner)],_:{n:5,ap:{u:20}}};
  if(kind==='metadatos'||kind==='control'){
   localStorage[k]=JSON.stringify({jor:[],free:{},fin:[]});
   localStorage[k+'~20~u']=JSON.stringify({w:'u',t:20,ops:[['fin','local-B','',JSON.stringify(f('local-B'))]]})
  }
  await new Promise((ok,fail)=>{
   const r=indexedDB.open('ads360-respaldo',1);
   r.onupgradeneeded=()=>{r.result.createObjectStore('d');r.result.createObjectStore('j')};
   r.onsuccess=()=>{
    const db=r.result,tx=db.transaction(['d','j'],'readwrite');
    tx.oncomplete=()=>{db.close();ok()};tx.onabort=fail;
    tx.objectStore('d').put({n:5,own:owner,ap:kind==='control'?{}:{u:20},txt:JSON.stringify(data)},k);
    if(kind.startsWith('anotacion')){
     const q=k+'~30~z',own=kind==='anotacion-ajena'?'A':'B';
     tx.objectStore('j').put({w:'z',t:30,q,own,ops:[['fin','diario-'+own,'',JSON.stringify(f('diario-'+own))]]},q)
    }
   }
  })
 },[KEY,kind]);
 const p=await c.abre();await p.waitForTimeout(600);
 const ids=w=>w.evaluate(()=>ADS360_core.getReal().fin.map(x=>x.id));
 const antes=await ids(p);await p.close();const despues=await ids(await c.abre());
 console.log(kind,{antes,despues,ls:await s.evaluate(k=>Object.keys(localStorage).filter(q=>q.startsWith(k+'~')),KEY)});
 await c.close()
 }
 console.log(errs)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
