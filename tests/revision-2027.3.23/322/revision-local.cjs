/* Partidas al azar con el código REAL de guardado (bloque <almacen> de index.html) y datos ficticios.
   Hasta tres ventanas guardan en el mismo móvil simulado; el turno entre ventanas se ejecuta en momentos al azar, con cierres de ventana
   (también a mitad de un turno), anotaciones que llegan al disco una a una, formularios abiertos, importaciones y muerte del navegador (localStorage vuelve atrás, IndexedDB no).
   Un modelo aparte, escrito solo aquí, dice qué debe quedar. Uso: node tests/ventanas-azar.js [partidas] [semilla] */
const fs=require('fs'),vm=require('vm'),h=fs.readFileSync(__dirname+'/../../../index.html','utf8');
const a=h.indexOf('/*<almacen>*/'),z=h.indexOf('/*</almacen>*/');if(a<0||z<0){console.log('✘ no se encuentra el código');process.exit(1)}
const code=new vm.Script(h.slice(a,z)),N=+process.argv[2]||20000;let s=(+process.argv[3]||1)*7919+13;const az=n=>{s=(Math.imul(s,1103515245)+12345)&0x7fffffff;return(s>>8)%n};
const cp=x=>JSON.parse(JSON.stringify(x)),J=JSON.stringify,vacio=()=>({jor:[],free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{},debts:[],cards:[],cardLinks:{}});
const LS=['jor','fin','debts'],MP=['free','cardLinks'];let mal=0,ops=0,cierres=0,muertes=0,imports=0,nid=0,reloj=1e6;
function ventana(D){let LSo={get length(){return Object.keys(D.ls).length},key:i=>Object.keys(D.ls)[i],getItem:k=>k in D.ls?D.ls[k]:null,setItem:(k,v)=>{D.ls[k]=String(v)},removeItem:k=>{delete D.ls[k]}};
 const w={cola:[],form:false};
 const c={addEventListener(){},localStorage:LSo,KEY:'K',SIMKEY:'S',CFGKEY:'C',CFG:{},MODE:'real',canStore:true,undoFn:null,cFn:null,LOADFAIL:false,navigator:{},Date:{now:()=>reloj+=az(3)},uid:()=>typeof c.UIDF==='function'?c.UIDF():'u'+nid++,
  emptyData:vacio,clean:o=>{if(!o||!Array.isArray(o.jor))return null;const x=Object.assign(vacio(),cp(o));delete x._;return x},cleanJ:x=>x,cleanDebt:x=>x,snap:()=>'',render(){},toast(){},buildAll(){},
  setTimeout:f=>w.cola.push(f),clearTimeout(){},location:{},document:{querySelector:()=>w.form?{}:null,createElement:()=>({appendChild(){},setAttribute(){}}),body:{appendChild(){}}}};
 vm.createContext(c);code.runInContext(c);
 c.conTurno=(k,fn,fin)=>({then(f){D.turnos.push({w,k,fn,fin,f})}});
 c.apunta=e=>{if(!e.nul)D.jq.push({i:D.idx(),e:Object.assign(cp(e),{q:e.q,own:''})})};
 c.REAL=c.carga('K');c.SIM=c.carga('S');c.S=c.REAL;c.turno('K');w.c=c;return w}
{
function caso(){
 let D={ls:{'K-revision':'B.inicio','ads360-sync-state':J({uid:'B'})},idx:()=>0,jq:[],turnos:[]},w=ventana(D);return {c:w.c,D}
}
function nota(own,t,w,id){return {own,t,w,q:'K~'+t+'~'+w,ops:[['fin',id,'',J({id})]]}}
function rec(own,ap={}){return {n:5,own,ap,txt:J({...vacio(),fin:[{id:'AJENO'}],_:{n:5,ap}})}}
let {c,D}=caso()
const a=nota('B',20,'u','primero'),b=nota('B',21,'u','segundo')
let ids=x=>x.fin.map(f=>f.id).sort()
for(let L of [[a,b],[b,a],[b,a,b,a]])console.log('orden',L.map(x=>x.t),ids(c.suma(c.interpreta(null),L).o),ids(JSON.parse(c.consolida('K',null,L).txt)))
for(let own of ['A','B']){
 const r=c.consolida('K',rec(own),[nota('A',1,'a','otroA'),nota('B',3,'b','propioB')]);
 console.log(own,ids(JSON.parse(r.txt)));
}
D.ls.K=J(vacio());D.ls[a.q]=J(a)
for(let x of [{}, {u:20}]){let r=c.consolida('K',rec('A',x),[]);console.log('ap ajena',x,'resultado',r.txt?ids(JSON.parse(r.txt)):r,'anotaciones a retirar',r.qs)}
D.ls.K=J({...vacio(),_:{n:7,g:'B'}});delete D.ls[a.q];
let r=c.consolida('K',null,[{q:'K~9~aa',all:{...vacio(),fin:[{id:'anterior'}]},own:'B',g:'antigua',w:'aa',t:9}]);console.log('importación atrasada',ids(JSON.parse(r.txt)),r.rec.g)
}
