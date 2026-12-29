/* Tres ventanas que guardan sin haber visto lo de las otras: miles de partidas al azar con el código real de index.html (junta, absorbe y guarda).
   Uso: node tests/ventanas-azar.js [partidas] [semilla] */
const fs=require('fs'),path=require('path'),vm=require('vm');
const h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),a=h.indexOf('var CRUDO={},BASE={};'),z=h.indexOf('var LOADFAIL=false;function load',a);
if(a<0||z<0){console.log('✘ no se encuentra el código');process.exit(1)}
const src=h.slice(a,z),N=+process.argv[2]||20000;let s=+process.argv[3]||1;const az=n=>{s=(s*1103515245+12345)&0x7fffffff;return(s>>8)%n};
const vacio=()=>({jor:[],free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{},debts:[],cards:[],cardLinks:{}}),cp=x=>JSON.parse(JSON.stringify(x));
let mal=0,ops=0;const L=['jor','fin','debts'],P=['free','cardLinks'];
for(let g=0;g<N&&mal<3;g++){const disco={},V=[0,1,2].map(()=>{const c={vigente:()=>true,generation:'',pendientes:{},navigator:{},localStorage:{getItem:k=>disco[k]===undefined?null:disco[k],setItem:(k,v)=>{disco[k]=v}},clean:cp,KEY:'K',SIMKEY:'S',REAL:vacio(),SIM:vacio()};vm.createContext(c);vm.runInContext(src,c);c.BASE.K=JSON.stringify(vacio());return c});
 const real={},J=JSON.stringify;let id=0;
 for(let i=0;i<14;i++){const c=V[az(3)],k=az(2)?L[az(3)]:P[az(2)],lista=L.includes(k),R=c.REAL,ve={};ops++;
  (lista?R[k].map(x=>x.id):Object.keys(R[k])).forEach(q=>ve[q]=lista?R[k].find(x=>x.id===q):R[k][q]);const ids=Object.keys(ve),o=az(4);
  if(o<2||!ids.length){const q='n'+id++,x=lista?{id:q,sd:'2027-01-0'+(1+az(9)),st:'06:00',v:az(99)}:'v'+az(99);if(lista)R[k].push(x);else R[k][q]=x;real[k+q]=J(x)}
  else{const q=ids[az(ids.length)];if(o===2){const x=lista?Object.assign({},ve[q],{v:1000+ops}):'v'+(1000+ops);if(lista)R[k][R[k].findIndex(x=>x.id===q)]=x;else R[k][q]=x;/* editar una copia antigua no anula un borrado */if(real[k+q]!==undefined)real[k+q]=J(x)}
   else{/* borrar: solo si nadie lo ha cambiado sin que esta ventana lo viera */if(real[k+q]===J(ve[q]))delete real[k+q];if(lista)R[k]=R[k].filter(x=>x.id!==q);else delete R[k][q]}}
  c.guarda('K');const d=JSON.parse(disco.K),hay={};let dup=0;L.forEach(k=>d[k].forEach(x=>{if(hay[k+x.id])dup++;hay[k+x.id]=J(x)}));P.forEach(k=>Object.keys(d[k]).forEach(q=>hay[k+q]=J(d[k][q])));
  const t=o=>J(Object.keys(o).sort().map(q=>[q,o[q]]));if(dup||t(hay)!==t(real)){mal++;console.log('✘ partida '+g+' paso '+i,'duplicados '+dup,'\n debe',t(real),'\n hay ',t(hay));break}}}
console.log(mal?'FALLOS '+mal:'TODO CORRECTO: '+N+' partidas, '+ops+' guardados, 0 pérdidas, 0 duplicados, 0 reaparecidos');process.exit(mal?1:0);
