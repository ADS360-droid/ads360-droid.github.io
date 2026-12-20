/* Compara el texto de todas las pantallas entre dos versiones con el mismo historial ficticio y el reloj congelado.
   Uso: node tests/perf/comparar-pantallas.js URL_A URL_B [pantallas separadas por comas] */
const {chromium}=require('playwright');const D=require('./datos-ficticios.js')();
const A=process.argv[2],B=process.argv[3],TABS=(process.argv[4]||'inicio,jornada,partes,finanzas,calendario,estadisticas,infracciones,vehiculos,historial,descargas').split(',');
async function snap(b,url){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:412,height:900}});await ctx.route(/supabase\.co/,r=>r.abort());
 await ctx.addInitScript(d=>{if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify({name:'Prueba',nameSet:true}))}},D);
 await ctx.clock.install({time:new Date('2026-12-16T11:00:00+01:00')});await ctx.clock.pauseAt(new Date('2026-12-16T11:00:00+01:00'));
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto(url);await pg.waitForTimeout(500);const out={};
 for(const t of TABS){await pg.evaluate(t=>ADS360_core.go(t),t);out[t]=(await pg.evaluate(t=>{const v=document.getElementById('v-'+t);return v?v.innerText:''},t)).replace(/ADS 360 PRO 2027\.\d\.\d|2027\.\d\.\d/g,'VER')}
 await ctx.close();return{out,errs}}
(async()=>{const b=await chromium.launch();const x=await snap(b,A),y=await snap(b,B);let diff=0;
 for(const t of TABS){const same=x.out[t]===y.out[t];if(!same){diff++;const a=x.out[t].split('\n'),c=y.out[t].split('\n');const i=a.findIndex((l,k)=>l!==c[k]);console.log('  ✘ '+t+' difiere en la línea '+i+':\n     A: '+a[i]+'\n     B: '+c[i])}else console.log('  ✔ '+t+' idéntica ('+x.out[t].length+' caracteres)')}
 console.log('errores JS:',x.errs.length,y.errs.length);await b.close();process.exit(diff?1:0)})();
