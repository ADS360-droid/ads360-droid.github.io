/* Historial largo INVENTADO para medir rendimiento (4 años). No contiene datos reales de nadie. */
function rng(seed){let s=seed>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}
function pad(n){return String(n).padStart(2,'0')}
function key(d){return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
module.exports=function(opts){opts=opts||{};const r=rng(opts.seed||7),from=new Date(Date.UTC(2023,0,2)),to=new Date(Date.UTC(2026,11,18));
 const D={jor:[],free:{},fin:[],fuel:[],trips:[],nights:[],veh:[{id:'v1',plate:'0000TST',kind:'tractora',num:'1',model:'Camión ficticio',notes:''}],comp:{}};
 const towns=['Origen A','Origen B','Destino C','Destino D','Pueblo E','Ciudad F'];let km=100000,n=0;
 for(let d=new Date(from);d<=to;d.setUTCDate(d.getUTCDate()+1)){const k=key(d),wd=d.getUTCDay();
  if(wd===0||wd===6){D.free[k]='desc';continue}
  n++;const h0=5+Math.floor(r()*3),dist=300+Math.floor(r()*400),f=towns[Math.floor(r()*6)],t=towns[Math.floor(r()*6)];
  const seg=[{id:'s'+n+'a',type:'cond',sd:k,st:pad(h0)+':10',ed:k,et:pad(h0+4)+':10'},{id:'s'+n+'b',type:'pausa',sd:k,st:pad(h0+4)+':10',ed:k,et:pad(h0+4)+':55'},{id:'s'+n+'c',type:'otros',sd:k,st:pad(h0+4)+':55',ed:k,et:pad(h0+5)+':40'},{id:'s'+n+'d',type:'cond',sd:k,st:pad(h0+5)+':40',ed:k,et:pad(h0+9)+':30'}];
  D.jor.push({id:'j'+n,sd:k,st:pad(h0)+':00',ed:k,et:pad(h0+9)+':45',km0:km,km1:km+dist,plate:'0000TST',from:f,to:t,seg,prev:'si',note:''});
  D.trips.push({id:'t'+n,d:k,driver:'Conductor ficticio',tractor:'0000TST',tr1:'R0000TST',tr2:'',vc:'C',km0:km,km1:km+dist,ld:k+'T'+pad(h0)+':30',ud:k+'T'+pad(h0+8)+':30',from:f,to:t,goods:'Mercancía',obs:''});
  km+=dist;
  for(let i=0;i<3;i++)D.fin.push({id:'f'+n+'_'+i,d:k,kind:'out',cat:['cafe','alimentacion','aparcamiento'][i],amt:100+Math.floor(r()*1500),note:''});
  if(wd===3)D.fuel.push({id:'u'+n,d:k,t:'12:00',driver:'Conductor ficticio',truckNo:'1',plate:'0000TST',km:km,gas:300+Math.floor(r()*200),ad:20,full:true,base:'',card:'',place:'Gasolinera ficticia',photo:false,obs:''});
  if(wd===2)D.nights.push({id:'n'+n,d:k,plate:'0000TST',town:'Pueblo E',prov:'',country:'España',spot:'Área',kind:'camion',status:'conf',obs:''});
  if(d.getUTCDate()<=5&&wd===1)D.fin.push({id:'i'+n,d:k,kind:'in',cat:'salario',amt:180000,note:''});
 }
 return D};
