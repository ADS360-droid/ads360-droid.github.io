/* Revisión independiente de 9796ed6: prueba determinista de la cola de sincronización.
   Ejecuta detect(), rowsFor() y push() EXTRAÍDAS de index.html, sin red ni credenciales.
   El servidor es un transporte en memoria. Todos los registros son ficticios.
   Desde la raíz: node tests/revision-2027.3.23-segunda/lotes.cjs */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const h=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8').split('/* ---------- Estado de sincronización ---------- */')[1];
function extrae(inicio,fin){const a=h.indexOf(inicio),b=h.indexOf(fin,a);assert(a>=0&&b>a,'No se encontró el código: '+inicio);return h.slice(a,b)}
const code=extrae('function fnv(s)','function pick(o,keys)')+extrae('function detect(){','function applyRemote(rows)')+extrae('function push(){','/* El móvil se va a vaciar.');
async function prueba(borrar){
 const local={fin:{}},remoto={},ST={uid:'ficticia',init:true,shadow:{fin:{}},out:{},maxTs:0};
 for(let i=0;i<205;i++)local.fin['lote-'+i]={id:'lote-'+i,kind:'out',d:'2026-12-29',cat:'cafe',amt:1,note:'Ficticio'};
 let tiempo=1000,envios=0,modificada=false,enviado=null;
 const c={ST,A:{user:{id:'ficticia'}},applying:false,core:{alDia:()=>true},adopta(){},KINDS:['fin'],BATCH:200,TABLE:'ads360_records',DEV:'simulador',now:()=>++tiempo,
  sh:k=>ST.shadow[k]||(ST.shadow[k]={}),snapshot:()=>structuredClone(local),seen:t=>{ST.maxTs=Math.max(ST.maxTs,t)},saveST(){},applyRemote(){throw Error('respuesta inesperada')},
  async authed(url,o){envios++;const lote=structuredClone(o.body);
   if(envios===1){assert.equal(lote.length,200);if(borrar)delete local.fin['lote-204'];else local.fin['lote-204'].amt=999;
    assert.equal(c.detect(),1,'la modificación durante el primer envío debe anotarse');modificada=true;}
   for(const r of lote){remoto[r.rid]=r;if(r.rid==='lote-204')enviado={amt:r.data?.amt??null,deleted:r.deleted,ts:r.client_ts};}
   return lote;
  }};
 vm.createContext(c);vm.runInContext(code,c);assert.equal(c.detect(),205);await c.push();const segundoDetect=c.detect();await c.push();
 const r={caso:borrar?'borrar':'editar',modificada,envios,enviado,local:local.fin['lote-204']?.amt??null,remoto:remoto['lote-204'].data?.amt??null,borradoRemoto:remoto['lote-204'].deleted,pendientes:Object.keys(ST.out).length,segundoDetect};
 console.log(JSON.stringify(r));assert(modificada);assert.equal(r.local,borrar?null:999);
 assert.equal(r.borradoRemoto,borrar,'el siguiente lote debe enviar el borrado más reciente');
 assert.equal(r.remoto,borrar?null:999,'el siguiente lote debe enviar el cambio más reciente, no una captura vieja con sello nuevo');assert.equal(r.pendientes,0);
}
(async()=>{let mal=0;for(const borrar of [false,true])try{await prueba(borrar);console.log('OK '+(borrar?'borrado':'edición'))}catch(e){mal++;console.error('FALLO '+(borrar?'borrado':'edición')+'\n'+e.stack)}process.exitCode=mal?1:0;})().catch(e=>{console.error(e);process.exitCode=1});
