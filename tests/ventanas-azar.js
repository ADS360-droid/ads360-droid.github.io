/* Partidas al azar con el código REAL de guardado (bloque <almacen> de index.html) y datos ficticios.
   Hasta tres ventanas guardan en el mismo móvil simulado; el turno entre ventanas se ejecuta en momentos al azar, con cierres de ventana
   (también a mitad de un turno), anotaciones que llegan al disco una a una, formularios abiertos, importaciones y muerte del navegador (localStorage vuelve atrás, IndexedDB no).
   Un modelo aparte, escrito solo aquí, dice qué debe quedar. Uso: node tests/ventanas-azar.js [partidas] [semilla] */
const fs=require('fs'),vm=require('vm'),h=fs.readFileSync(__dirname+'/../index.html','utf8');
const a=h.indexOf('/*<almacen>*/'),z=h.indexOf('/*</almacen>*/');if(a<0||z<0){console.log('✘ no se encuentra el código');process.exit(1)}
const code=new vm.Script(h.slice(a,z)),N=+process.argv[2]||20000;let s=(+process.argv[3]||1)*7919+13;const az=n=>{s=(Math.imul(s,1103515245)+12345)&0x7fffffff;return(s>>8)%n};
const cp=x=>JSON.parse(JSON.stringify(x)),J=JSON.stringify,vacio=()=>({jor:[],free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{},debts:[],cards:[],cardLinks:{}});
const LS=['jor','fin','debts'],MP=['free','cardLinks'];let mal=0,ops=0,cierres=0,muertes=0,imports=0,prontos=0,rescates=0,llenos=0,nid=0,reloj=1e6;
function ventana(D){let LSo={get length(){return Object.keys(D.ls).length},key:i=>Object.keys(D.ls)[i],getItem:k=>k in D.ls?D.ls[k]:null,setItem:(k,v)=>{if(D.lleno&&String(v).length>(D.ls[k]||'').length)throw Error('lleno');D.ls[k]=String(v)},removeItem:k=>{delete D.ls[k]}};
 const w={cola:[],form:false};
 const c={localStorage:LSo,KEY:'K',SIMKEY:'S',CFGKEY:'C',CFG:{},MODE:'real',canStore:true,undoFn:null,cFn:null,LOADFAIL:false,navigator:{},Date:{now:()=>reloj+=az(3)-(az(40)?0:az(500000))},muestra(){},addEventListener(){},performance:{now:()=>0},saveCfg(){},saveAc(){},uid:()=>typeof c.UIDF==='function'?c.UIDF():'u'+nid++,
  emptyData:vacio,clean:o=>{if(!o||!Array.isArray(o.jor))return null;const x=Object.assign(vacio(),cp(o));delete x._;return x},cleanJ:x=>x,cleanDebt:x=>x,snap:()=>'',render(){},toast(){},buildAll(){},
  setTimeout:f=>w.cola.push(f),clearTimeout(){},location:{},document:{querySelector:()=>w.form?{}:null,createElement:()=>({appendChild(){},setAttribute(){}}),body:{appendChild(){}}}};
 vm.createContext(c);code.runInContext(c);c.VENTANAS=10;/* se olvidan antes para probarlo más */
 c.conTurno=(k,fn,fin)=>({then(f){D.turnos.push({w,k,fn,fin,f})}});
 c.apunta=e=>{if(!e.nul)D.jq.push({i:D.idx(),nt:D.nt||0,e:Object.assign(cp(e),{q:e.q,own:''})})};
 c.REAL=c.carga('K');c.SIM=c.carga('S');c.S=c.REAL;c.turno('K');w.c=c;return w}
for(let g=0;g<N&&mal<3;g++){
 let hist=[];const D={ls:{},idb:{},j:{},jq:[],idx:()=>hist.length,turnos:[],act:null},real={};let V=[0,1,2].map(()=>ventana(D)),commit=0;const pasos=[];
 const foto=()=>{hist.push({ls:Object.assign({},D.ls),real:cp(real)})};foto();
 const cierra=i=>{const w=V[i];D.turnos=D.turnos.filter(t=>t.w!==w);if(D.act&&D.act.w===w)D.act=null;V[i]=ventana(D)};
 const disco=()=>{const x=D.jq.shift();if(x){x.e.s=D.s=(D.s||0)+1;/* número que da IndexedDB al confirmar */D.j[x.e.q]=x.e;commit=Math.max(commit,x.i)}};
 const turno=()=>{if(D.act){const t=D.act;D.act=null;if(t.out)t.fin(t.out,true);t.f();return}
   if(!D.turnos.length)return;/* IndexedDB pone las transacciones en fila: una confirmación puede retrasarse un turno, no más */D.nt=(D.nt||0)+1;while(D.jq.length&&D.jq[0].nt<D.nt-1)disco();const t=D.turnos.splice(az(D.turnos.length),1)[0];t.out=t.fn(D.idb[t.k]?cp(D.idb[t.k]):null,Object.keys(D.j).filter(q=>q.startsWith(t.k+'~')).map(q=>cp(D.j[q])));if(t.out&&t.out.qs)t.out.qs.forEach(q=>{delete D.j[q]});if(t.out&&t.out.rec){D.idb[t.k]=cp(t.out.rec);commit=hist.length-1}D.act=t};
 const compara=(d,que)=>{const hay={};let dup=0;LS.forEach(k=>d[k].forEach(x=>{if(hay[k+x.id])dup++;hay[k+x.id]=x}));MP.forEach(k=>Object.keys(d[k]).forEach(q=>hay[k+q]=d[k][q]));
   const t=o=>J(Object.keys(o).sort().map(q=>[q,typeof o[q]==='object'?Object.keys(o[q]).sort().map(f=>[f,o[q][f]]):o[q]]));
   if(dup||t(hay)!==t(real)){mal++;console.log('✘ partida '+g+' '+que,'duplicados '+dup,'\n debe',t(real),'\n hay ',t(hay),'\n',pasos.slice(-14).join(' | '));return false}return true};
 let bien=true;
 for(let i=0;i<16&&bien;i++){const vi=az(3),w=V[vi],c=w.c,q=az(20);
  if(q>16){pasos.push('disco');disco();continue}
  if(q<3){pasos.push('turno');turno();foto();continue}
  if(q===5){cierres++;pasos.push('cierra '+vi);cierra(vi);foto();continue}
  if(q===6){w.form=!w.form;pasos.push('form '+vi);if(!w.form)c.alDia();continue}
  if(q===7&&az(3)===0){/* muere el navegador: localStorage vuelve a un momento anterior */
    muertes++;const de=Math.max(0,hist.length-1-az(5)),hasta=Math.max(de,commit);pasos.push('muere '+de+'/'+commit);D.ls=Object.assign({},hist[de].ls);D.turnos=[];D.act=null;D.jq=[];Object.keys(real).forEach(k=>delete real[k]);Object.assign(real,cp(hist[hasta].real));
    V=[0,1,2].map(()=>ventana(D));
    /* Hasta tres muertes seguidas sin que dé tiempo a recuperar nada; en cada una se anota y se confirma algo que solo queda en IndexedDB */
    for(let n=az(4);n>0;n--){prontos++;const c=V[az(3)].c,R=c.REAL,q='n'+nid++;R.fin.push({id:q,v:1,u:2});real['fin'+q]={id:q,v:1,u:2};const x=R.jor[0];if(x){x.v=5000+nid;/* si lo recuperado lo borraba, vale lo último: la edición */if(real['jor'+x.id])real['jor'+x.id].v=x.v;else real['jor'+x.id]=cp(x)}
     R.free.dia=real.freedia='m'+nid;const antes=Object.assign({},D.ls);c.guarda('K');pasos.push('guarda antes de recuperar');
     if(n>1){while(D.jq.length)disco();D.ls=antes;D.turnos=[];D.act=null;V=[0,1,2].map(()=>ventana(D));pasos.push('muere otra vez')}}
    /* a veces no cabe lo recuperado: se ve igual, consta como pendiente y al haber sitio se escribe */
    const llena=az(3)===0,vueltas=()=>{for(let k=0;k<60&&(D.act||D.turnos.length||V.some(w=>w.cola.length));k++){turno();V.forEach(w=>{const f=w.cola.shift();if(f)f()})}};
    if(llena){D.lleno=1;rescates++;pasos.push('recupera sin sitio');vueltas();V.forEach(w=>w.c.alDia());if(!(bien=V.every(w=>compara(w.c.REAL,'recuperado sin sitio'))))continue;
     const c0=V[0].c,cojo=c0.cambios(c0.suma(c0.lectura('K'),c0.diario('K')).p,c0.plano(c0.REAL)).length;if(cojo&&!V.some(w=>w.c.hayFalta())){mal++;console.log('✘ incompleto en disco y nadie lo sabe');continue}D.lleno=0;V.forEach(w=>{if(w.c.hayFalta())w.c.reintenta()})}
    vueltas();
    V.forEach(w=>w.c.alDia());hist=[];foto();commit=0;D.jq.forEach(x=>x.i=0);bien=compara(V[0].c.REAL,'tras morir');continue}
  if(q===8&&az(4)===0){/* importar: sustituye todo; las demás ventanas quedan bloqueadas y se recargan */
    imports++;const id='i'+nid++,n=vacio();n.fin.push({id,v:7,u:0});c.alDia();if(!c.nuevaRevision()){mal++;break}pasos.push('importa '+vi);c.REAL=n;c.S=n;c.guarda('K');Object.keys(real).forEach(k=>delete real[k]);real['fin'+id]={id,v:7,u:0};
    V.forEach((o,k)=>{if(o!==w){const antes=J(o.c.lectura('K').o)+Object.keys(D.ls).length;o.c.REAL.fin.push({id:'viejo'+k,v:1,u:1});o.c.guarda('K');if(J(o.c.lectura('K').o)+Object.keys(D.ls).length!==antes){mal++;console.log('✘ escribe una ventana anterior a la importación')}cierra(k)}});foto();continue}
  w.cola.splice(0).forEach(f=>f());
  if(!w.form&&az(2)){c.alDia()}
  const k=az(2)?LS[az(3)]:MP[az(2)],lista=LS.includes(k),R=c.REAL,ve={};ops++;
  (lista?R[k].map(x=>x.id):Object.keys(R[k])).forEach(q=>ve[q]=lista?R[k].find(x=>x.id===q):R[k][q]);const ids=Object.keys(ve),o=az(4);
  if(o<2||!ids.length){const q='n'+nid++,x=lista?{id:q,v:az(99),u:az(99)}:'v'+az(99);if(lista)R[k].push(x);else R[k][q]=x;real[k+q]=cp(x);pasos.push(vi+'+'+k+q)}
  else{const q=ids[az(ids.length)];
   if(o===2){const f=az(2)?'v':'u',n=1000+ops;pasos.push(vi+'~'+k+q+f);if(lista){ve[q][f]=n;if(real[k+q])real[k+q][f]=n}else{R[k][q]='v'+n;if(real[k+q]!==undefined)real[k+q]='v'+n}}
   else{pasos.push(vi+'-'+k+q);if(real[k+q]!==undefined&&J(real[k+q])===J(ve[q]))delete real[k+q];if(lista)R[k]=R[k].filter(x=>x.id!==q);else delete R[k][q]}}
  if(az(12)===0){/* sin sitio: tiene que decir que no, no tocar nada y conservarlo para el reintento */llenos++;pasos.push('lleno');const antes=J(D.ls);D.lleno=1;const r=c.guarda('K');D.lleno=0;if(r!==false&&J(D.ls)===antes&&c.cambios(c.BP.K,c.plano(c.REAL)).length){mal++;console.log('✘ dice que guarda sin guardar')}if(r===false&&(J(D.ls)!==antes||!c.hayFalta())){mal++;console.log('✘ sin sitio: estado a medias')}}
  if(c.guarda('K')!==true){mal++;console.log('✘ no guarda habiendo sitio')}foto();bien=compara(c.REAL,'paso '+i)}
 if(!bien)continue;
 V[0].c.turno('K');/* la siguiente apertura */for(let k=0;k<200&&(D.act||D.turnos.length||V.some(w=>w.cola.length));k++){turno();V.forEach(w=>{const f=w.cola.shift();if(f)f()})}V.forEach(w=>{w.form=false;w.c.alDia()});
 for(let k=0;k<200&&(D.act||D.turnos.length||V.some(w=>w.cola.length));k++){turno();V.forEach(w=>{const f=w.cola.shift();if(f)f()})}
 if(Object.keys(D.ls).some(q=>q.startsWith('K~'))){mal++;console.log('✘ quedan anotaciones sin consolidar',Object.keys(D.ls))}
 if(compara(JSON.parse(D.ls.K||J(vacio())),'al final en disco'))V.forEach((w,i)=>compara(w.c.REAL,'al final, ventana '+i))}
console.log(mal?'FALLOS: '+mal:'TODO CORRECTO: '+N+' partidas, '+ops+' guardados, '+cierres+' cierres de ventana, '+muertes+' muertes del navegador, '+imports+' importaciones, '+prontos+' guardados antes de recuperar, '+llenos+' veces sin sitio, '+rescates+' recuperaciones sin sitio, reloj atrasándose al azar; 0 pérdidas, 0 duplicados, 0 reaparecidos');process.exit(mal?1:0);
