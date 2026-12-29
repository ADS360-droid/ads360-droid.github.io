/* Registros anteriores: datos FICTICIOS guardados por la versión en uso (2027.2.0) se abren con la nueva
   en la misma dirección (mismo almacenamiento del móvil), como al actualizar.
   Uso: node tests/e2e-migracion.js http://localhost:PUERTO/   (sirviendo anterior/ y nueva/ en ese puerto) */
const {chromium,devices}=require('playwright');const BASE=process.argv[2]||'http://localhost:8096/';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
const D=require('./perf/datos-ficticios.js')();
D.jor.push({id:'jAct',sd:'2026-12-16',st:'06:00',ed:'',et:'',km0:900000,plate:'0000TST',from:'Origen A',to:'',seg:[{id:'z1',type:'cond',sd:'2026-12-16',st:'06:00',ed:'2026-12-16',et:'08:00'}],active:true,live:{type:'pausa',sd:'2026-12-16',st:'08:00'},prev:'si'});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Pixel 7'],serviceWorkers:'block'});await ctx.route(/supabase\.co/,r=>r.abort());
 await ctx.clock.install({time:new Date('2026-12-16T11:00:00+01:00')});await ctx.clock.pauseAt(new Date('2026-12-16T11:00:00+01:00'));
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 /* 2027.3.20: el resumen laboral (.labx) es nuevo; todo lo demás del calendario debe seguir igual */
 async function view(){await pg.evaluate(()=>{const c=document.createElement('style');c.textContent='.labx{display:none!important}';document.head.append(c)});const o={};for(const t of ['finanzas','partes','historial','estadisticas','calendario']){await pg.evaluate(t=>ADS360_core.go(t),t);o[t]=(await pg.evaluate(t=>{const el=document.getElementById('v-'+t);if(t==='finanzas'){el.querySelectorAll('details.fpd').forEach(d=>d.open=true);const b=el.querySelector('#fpAll');if(b&&!b.hidden)b.click()}if(t!=='finanzas')return el.innerText;return ['#fKpis','#fBudget','#fExtra','#fCats','#fList'].map(id=>el.querySelector(id)?.innerText||'').concat(['#fBud','#fGoal'].map(id=>el.querySelector(id)?.value||'')).join('\n')},t)).replace(/2027\.\d\.\d/g,'VER')}return o}
 await pg.goto(BASE+'anterior/');await pg.evaluate(d=>{localStorage.setItem('ads360-tacografo-v1',JSON.stringify(d));localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify({name:'Prueba'}))},D);
 await pg.reload();await pg.waitForTimeout(600);
 const verA=await pg.evaluate(()=>typeof VER!=='undefined'?VER:'');const datosA=await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal()));const vA=await view();
 console.log('Versión anterior: '+verA+' · '+JSON.parse(datosA).jor.length+' jornadas, '+JSON.parse(datosA).fin.length+' movimientos');
 await pg.goto(BASE+'nueva/');await pg.waitForTimeout(600);
 const verB=await pg.evaluate(()=>typeof VER!=='undefined'?VER:'');const datosB=await pg.evaluate(()=>JSON.stringify(ADS360_core.getReal()));const vB=await view();
 console.log('Versión nueva: '+verB);
 const a=JSON.parse(datosA),c=JSON.parse(datosB);
 for(const k of ['jor','fin','fuel','trips','nights','veh'])ok(JSON.stringify(a[k])===JSON.stringify(c[k]),k+': '+c[k].length+' registros, idénticos campo a campo');
 ok(JSON.stringify(a.free)===JSON.stringify(c.free),'días libres idénticos');
 ok((c.debts||[]).length===0&&await pg.evaluate(()=>Object.keys(ADS360_core.getCfg().mplan||{}).length===0),'Finanzas nuevas sin deudas ni presupuestos precargados tras migrar');
 ok(await pg.evaluate(()=>!!ADS360_core.activeJ()),'la jornada activa sigue en curso tras actualizar');
 for(const t of Object.keys(vA)){const same=vA[t]===vB[t];ok(same,t==='finanzas'?'totales, configuración y movimientos de Finanzas anteriores idénticos':'pantalla '+t+' idéntica a la versión anterior');if(!same){const x=vA[t].split('\n'),y=vB[t].split('\n');const i0=x.findIndex((l,i)=>l!==y[i]);console.log('     ANTES:\n'+x.slice(i0-4,i0+3).join('\n')+'\n     AHORA:\n'+y.slice(i0-4,i0+3).join('\n'))}}
 const raw=await pg.evaluate(()=>localStorage.getItem('ads360-tacografo-v1'));ok(!/"tray"/.test(raw),'los registros antiguos no reciben campos nuevos');
 ok(!errs.length,'sin errores JS '+errs.join('|'));await b.close();console.log(fails?'FALLOS '+fails:'TODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
