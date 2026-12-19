/* Cobertura del francés: recorre todas las pantallas en ES y FR y mide lo que queda sin traducir. Falla si <90 % o si hay errores JS. */
const {chromium}=require('playwright');const fs=require('fs');let fails=0;(async()=>{const b=await chromium.launch();
async function collect(lang,seed){const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:412,height:900},locale:lang==='fr'?'fr-FR':'es-ES'});
 await ctx.addInitScript(([l])=>{localStorage.setItem('ads360-pwa-welcome','1');localStorage.setItem('ads360-config-v3',JSON.stringify({lang:l}))},[lang]);
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto('http://localhost:8090/');await pg.waitForTimeout(1200);
 if(seed){await pg.evaluate(()=>{const c=ADS360_core,R=JSON.parse(JSON.stringify(c.getReal()));R.jor.push({id:'j1',sd:'2026-12-18',st:'06:00',ed:'2026-12-18',et:'16:30',km0:1000,km1:1600,plate:'1234ABC',from:'Sevilla',to:'Madrid',seg:[{id:'g1',type:'cond',sd:'2026-12-18',st:'06:00',ed:'2026-12-18',et:'10:30'},{id:'g2',type:'pausa',sd:'2026-12-18',st:'10:30',ed:'2026-12-18',et:'11:15'},{id:'g3',type:'cond',sd:'2026-12-18',st:'11:15',ed:'2026-12-18',et:'16:30'}],prev:'si'});
   R.jor.push({id:'j2',sd:'2026-12-19',st:'06:00',ed:'',et:'',active:true,seg:[],live:{type:'cond',sd:'2026-12-19',st:'06:00'}});R.fin.push({id:'f1',d:'2026-12-18',kind:'out',cat:'cafe',amt:250,note:''});c.setReal(R)});await pg.waitForTimeout(300)}
 const S=new Set();async function grab(){(await pg.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('script,style,svg,#printArea,[data-noi18n]'))continue;const t=n.nodeValue.trim();if(t&&/[a-záéíóúñ]{2}/i.test(t))out.push(t)}
  document.querySelectorAll('[placeholder],[aria-label]').forEach(e=>{['placeholder','aria-label'].forEach(k=>{const v=e.getAttribute(k);if(v&&/[a-z]{2}/i.test(v))out.push(v)})});return out})).forEach(x=>S.add(x))}
 for(const t of ['inicio','jornada','partes','finanzas','mas','calendario','historial','ia','academia','infracciones','estadisticas','vehiculos','descargas','copias','ajustes','perfil','cuenta']){await pg.evaluate(t=>ADS360_core.go(t),t);await pg.waitForTimeout(200);await grab()}
 if(lang==='fr')await pg.evaluate(()=>ADS360_core.go('inicio')),await pg.screenshot({path:''+(process.env.OUT||require('os').tmpdir())+'/fr_'+(seed?'data':'empty')+'.png'});
 await ctx.close();return {S,errs}}
for(const seed of [false,true]){const es=await collect('es',seed),fr=await collect('fr',seed);
 const left=[...fr.S].filter(x=>es.S.has(x)&&!/^(ADS 360|Excel|CSV|WhatsApp|PIN|Km|Base|Normal|Disponible|Error|Personal|Café|Transport|Total|Madrid|Sevilla|AdBlue|PDF)/.test(x));
 const cov=Math.round(100*(1-left.length/es.S.size));if(cov<90||fr.errs.length||es.errs.length)fails++;
 console.log((seed?'CON DATOS':'VACÍA')+': ES '+es.S.size+' cadenas · FR quedan en español '+left.length+' → cobertura '+Math.round(100*(1-left.length/es.S.size))+'%  errores JS: '+fr.errs.length+' '+fr.errs.join('|'));
 fs.writeFileSync(''+(process.env.OUT||require('os').tmpdir())+'/left_'+(seed?1:0)+'.txt',left.join('\n'))}
await b.close();console.log(fails?'FALLOS '+fails:'TODO CORRECTO');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
