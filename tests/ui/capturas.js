/* Capturas de Inicio y Jornada con DATOS FICTICIOS a 360, 390 y 412 px, en tres estados.
   Uso: node tests/ui/capturas.js URL CARPETA_SALIDA [etiqueta]
   Además comprueba que la cabecera fija y la barra inferior no tapan información ni botones. */
const {chromium}=require('playwright');const fs=require('fs');
const LANG=process.env.IDIOMA||'es';const APP=process.argv[2]||'http://localhost:8090/',OUT=process.argv[3]||'/tmp/capturas',TAG=process.argv[4]||'';fs.mkdirSync(OUT,{recursive:true});
const NOW='2026-12-21T10:40:00+01:00';
function datos(estado){const jor=[];
 // jornada de ayer, terminada (para que haya historial y descanso previo)
 jor.push({id:'jY',sd:'2026-12-20',st:'06:30',ed:'2026-12-20',et:'16:00',km0:400000,km1:400612,plate:'0000TST',from:'Ciudad A',to:'Ciudad B',prev:'si',
  seg:[{id:'y1',type:'cond',sd:'2026-12-20',st:'06:45',ed:'2026-12-20',et:'11:00'},{id:'y2',type:'pausa',sd:'2026-12-20',st:'11:00',ed:'2026-12-20',et:'11:45'},{id:'y3',type:'cond',sd:'2026-12-20',st:'11:45',ed:'2026-12-20',et:'15:30'},{id:'y4',type:'otros',sd:'2026-12-20',st:'15:30',ed:'2026-12-20',et:'16:00',note:'Descarga'}]});
 if(estado==='activa')jor.push({id:'jA',sd:'2026-12-21',st:'06:00',ed:'',et:'',km0:400612,plate:'0000TST',from:'Ciudad B',to:'Ciudad C',prev:'si',active:true,
  seg:[{id:'a1',type:'otros',sd:'2026-12-21',st:'06:00',ed:'2026-12-21',et:'06:20',note:'Carga'},{id:'a2',type:'cond',sd:'2026-12-21',st:'06:20',ed:'2026-12-21',et:'08:30'},{id:'a3',type:'pausa',sd:'2026-12-21',st:'08:30',ed:'2026-12-21',et:'08:45'}],
  live:{type:'cond',sd:'2026-12-21',st:'08:45'},tray:[{id:'t1',from:'Ciudad B',to:'Ciudad C',sal:'2026-12-21T06:20',lle:'',km0:400612}]});
 if(estado==='finalizada')jor.push({id:'jF',sd:'2026-12-21',st:'05:30',ed:'2026-12-21',et:'10:10',km0:400612,km1:400881,plate:'0000TST',from:'Ciudad B',to:'Ciudad C',prev:'si',
  seg:[{id:'f1',type:'otros',sd:'2026-12-21',st:'05:30',ed:'2026-12-21',et:'05:50',note:'Carga'},{id:'f2',type:'cond',sd:'2026-12-21',st:'05:50',ed:'2026-12-21',et:'08:00'},{id:'f3',type:'pausa',sd:'2026-12-21',st:'08:00',ed:'2026-12-21',et:'08:45'},{id:'f4',type:'cond',sd:'2026-12-21',st:'08:45',ed:'2026-12-21',et:'09:50'}]});
 if(estado==='sinkm')jor.push({id:'jK',sd:'2026-12-21',st:'06:00',ed:'',et:'',km0:400612,plate:'0000TST',from:'Ciudad B',to:'',prev:'pend',active:true,seg:[],live:{type:'cond',sd:'2026-12-21',st:'06:00'}});
 return jor}
(async()=>{const b=await chromium.launch();const res=[];
for(const estado of ['sin','activa','finalizada','sinkm'])for(const w of [360,390,412]){
 const ctx=await b.newContext({viewport:{width:w,height:800},deviceScaleFactor:1,serviceWorkers:'block',locale:LANG==='fr'?'fr-FR':'es-ES'});await ctx.route(/supabase\.co/,r=>r.abort());
 await ctx.addInitScript(([j,L])=>{if(!localStorage.getItem('ads360-tacografo-v1')){localStorage.setItem('ads360-tacografo-v1',JSON.stringify({jor:j,free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{}}));localStorage.setItem('ads360-config-v3',JSON.stringify({name:'Prueba',nameSet:true,lang:L}))}localStorage.setItem('ads360-pwa-welcome','1')},[datos(estado),LANG]);
 await ctx.clock.install({time:new Date(NOW)});
 const pg=await ctx.newPage();const errs=[];/* Margen: con ANCHA=1 las letras se ensanchan un 6 %, como con fuentes de otros sistemas */if(process.env.ANCHA)await pg.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='body{letter-spacing:.06em}';document.head.appendChild(st)})});pg.on('pageerror',e=>errs.push(e.message));await pg.goto(APP);await pg.waitForTimeout(1500);
 for(const scr of ['inicio','jornada','inicio+detalles']){if(estado==='sinkm'&&scr!=='jornada'&&w!==390)continue;if(scr==='inicio+detalles'&&estado!=='activa')continue;
  await pg.evaluate(s=>ADS360_core.go(s.split('+')[0]),scr);if(scr==='inicio+detalles')await pg.evaluate(()=>{document.getElementById('iMore').open=true});await pg.waitForTimeout(300);
  // Cabecera y barra inferior: ¿tapan algo al llegar al final o al principio?
  const cov=await pg.evaluate(async()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.closest('details:not([open])>:not(summary)')};
    const hb=document.querySelector('.appbar').getBoundingClientRect(),tb=document.querySelector('.tabbar'),tbTop=tb?tb.getBoundingClientRect().top:innerHeight;
    const v=document.querySelector('.view:not([hidden])');const items=[...v.querySelectorAll('button,b,h1,h2,h3,input,summary,p,small')].filter(vis);
    window.scrollTo(0,0);await new Promise(r=>setTimeout(r,50));const top0=Math.min(...items.map(e=>e.getBoundingClientRect().top));
    window.scrollTo(0,document.documentElement.scrollHeight);await new Promise(r=>setTimeout(r,50));const last=Math.max(...items.map(e=>e.getBoundingClientRect().bottom));window.scrollTo(0,0);
    const cut=[...v.querySelectorAll('b,small,span,button,h1,h2,h3,td')].filter(e=>vis(e)&&e.children.length===0&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible').map(e=>e.textContent.slice(0,40));
    const out=[...v.querySelectorAll('*')].filter(e=>{if(!vis(e))return false;const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1}).map(e=>e.tagName+'.'+e.className+' «'+(e.textContent||'').trim().slice(0,30)+'»').slice(0,3);
    return{lastBottomVsBar:Math.round(tbTop-last),firstTopVsHeader:Math.round(top0-hb.bottom),headerH:Math.round(hb.height),cut,out,h:document.documentElement.scrollHeight}});
  const f=`${OUT}/${TAG}${scr}-${estado}-${w}.png`;await pg.screenshot({path:f,fullPage:true});
  res.push({scr,estado,w,...cov,errs:errs.slice()});}
 await ctx.close()}
let bad=0;for(const r of res){if(r.lastBottomVsBar<0||r.firstTopVsHeader<0||r.cut.length||r.out.length||r.errs.length)bad++;console.log(`${r.scr.padEnd(8)} ${r.estado.padEnd(10)} ${r.w}px · alto ${r.h} · cabecera ${r.headerH}px · 1.º elemento a ${r.firstTopVsHeader}px bajo la cabecera · al final, último elemento ${r.lastBottomVsBar}px por encima de la barra inferior · cortes:${r.cut.length?JSON.stringify(r.cut.slice(0,3)):'0'} · fuera:${r.out.length?JSON.stringify(r.out):'0'}${r.errs.length?' · ERRORES '+r.errs.join('|'):''}`)}
console.log(bad?'FALLOS '+bad:'TODO CORRECTO');
await b.close();process.exit(bad?1:0)})();
