/* Cierre de jornada sin repetir datos (2027.3.4) · DATOS FICTICIOS (matrículas, lugares y km inventados).
   Comprueba: resumen de lo que falta, sugerencia de km de la última llegada del MISMO camión (solo si se toca «Usar»),
   «Sigo mañana» deja el trayecto abierto, «He llegado al cerrar» solo con destino, y que no se sobrescribe nada. */
const {chromium}=require('playwright');const APP=process.argv[2]||'http://localhost:8090/';let fails=0;
function ok(c,m){console.log((c?'  ✔ ':'  ✘ ')+m);if(!c)fails++}
const T=s=>String(s||'').replace(/\s+/g,' ');
const PL='1234 FIC';
// Otro camión con una llegada hoy: su km NUNCA debe sugerirse
const OTRO={id:'jO',sd:'2026-12-21',st:'05:00',ed:'2026-12-21',et:'13:30',plate:'9999 ZZZ',km0:900000,km1:900300,prev:'si',seg:[{id:'o1',type:'cond',sd:'2026-12-21',st:'05:00',ed:'2026-12-21',et:'13:00'}],
  tray:[{id:'ot',from:'Lugar X',to:'Lugar Y',sal:'2026-12-21T05:00',lle:'2026-12-21T13:00',km0:900000,km1:999999}]};
function base(o){o=o||{};return{id:'jA',sd:'2026-12-21',st:'06:00',ed:'',et:'',plate:PL,km0:400612,km1:o.km1,from:'Sevilla',to:'',prev:o.prev,active:true,
  tray:[{id:'t1',from:'Sevilla',to:'Madrid',sal:'2026-12-21T06:00',lle:'2026-12-21T11:10',km0:400612,km1:401142},
        {id:'t2',from:'Madrid',to:'Burgos',sal:'2026-12-21T12:00',lle:'2026-12-21T14:20',km0:401142,km1:401400}].concat(o.t3?[o.t3]:[]),
  seg:[{id:'a1',type:'cond',sd:'2026-12-21',st:'06:00',ed:'2026-12-21',et:'10:20'},{id:'a2',type:'pausa',sd:'2026-12-21',st:'10:20',ed:'2026-12-21',et:o.full?'12:00':'11:05'},
       {id:'a3',type:'cond',sd:'2026-12-21',st:'12:00',ed:'2026-12-21',et:'14:20'}].concat(o.t3?[{id:'a4',type:'otros',sd:'2026-12-21',st:'14:20',ed:'2026-12-21',et:'14:25'}]:[]),
  live:o.t3?{type:'cond',sd:'2026-12-21',st:'14:25'}:{type:'otros',sd:'2026-12-21',st:'14:20'}}}
async function abrir(b,jor,lang){const ctx=await b.newContext({viewport:{width:360,height:740},serviceWorkers:'block'});await ctx.route(/supabase\.co/,r=>r.abort());
  await ctx.addInitScript(([j,l])=>{localStorage.setItem('ads360-pwa-welcome','1');if(l)localStorage.setItem('ads360-config-v3',JSON.stringify({lang:l}));
    if(!localStorage.getItem('ads360-tacografo-v1'))localStorage.setItem('ads360-tacografo-v1',JSON.stringify({jor:j,free:{},fin:[],fuel:[],trips:[],nights:[],veh:[],comp:{}}))},[jor,lang||'']);
  await ctx.clock.install({time:new Date('2026-12-21T14:30:00+01:00')});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));
  await pg.goto(APP);await pg.waitForTimeout(1200);return{ctx,pg}}
const st=pg=>pg.evaluate(()=>JSON.parse(localStorage.getItem('ads360-tacografo-v1')));
const jA=d=>d.jor.find(x=>x.id==='jA');
async function fin(pg){await pg.click('#v-inicio [data-finish]');await pg.waitForTimeout(250)}
const chk=async pg=>T(await pg.innerText('#fChk'));
const kmc=async pg=>T(await pg.innerText('#fKmCard'))+' '+(await pg.getAttribute('#eK1','placeholder'));
const enviar=async pg=>{await pg.click('#fF button[type=submit]');await pg.waitForTimeout(400)};
(async()=>{const b=await chromium.launch();let ctx,pg,d,t;

 console.log('1. Antes de cerrar: qué falta y km sugerido del mismo camión');
 ({ctx,pg}=await abrir(b,[OTRO,base()]));await fin(pg);let c=await chk(pg);
 ok(/Revisa antes de cerrar/.test(await pg.innerText('#sF .fsub')),'el cierre dice «Revisa antes de cerrar»');
 ok(await pg.$eval('#fKmCard',e=>e.classList.contains('miss')),'la tarjeta del km final marca que falta (km sin anotar)');
 ok(/55 min sin clasificar 11:05–12:00/.test(c),'avisa de los 55 min sin clasificar (11:05–12:00)');
 ok(/Descanso previo sin confirmar/.test(c),'avisa del descanso previo sin confirmar');
 ok(!/sin llegada/.test(c),'sin trayecto abierto no se habla de llegadas');
 ok(await pg.inputValue('#eK1')==='','el km final NO se rellena solo');
 let sg=await kmc(pg);
 ok(/Burgos/.test(sg)&&/Sugerido: 401\.?400/.test(sg),'sugiere 401.400, la llegada a Burgos del mismo camión');
 ok(!/999/.test(sg),'no sugiere el km del otro camión (999.999)');
 ok(await pg.isHidden('#fKmW'),'sin conducción posterior a la llegada, no hay aviso');
 ok(await pg.evaluate(()=>{const b=document.querySelector('[data-fkm]');const r=b.getBoundingClientRect();return r.height>=44&&r.bottom<=innerHeight}),'«Usar» se ve sin bajar la pantalla (360×740) y mide 44 px o más');
 await pg.click('#fPrev [data-fprev="si"]');await pg.click('#sF [data-close]');await pg.waitForTimeout(250);
 d=await st(pg);ok(jA(d).active&&jA(d).prev==null,'«Cancelar» no cambia nada (ni el descanso elegido)');
 await fin(pg);await pg.click('[data-fkm]');await pg.waitForTimeout(150);
 ok(/401\.?400/.test(await pg.inputValue('#eK1')),'«Usar» pone 401.400 en el km final');
 ok(await pg.isHidden('#fKmUse')&&!(await pg.$eval('#fKmCard',e=>e.classList.contains('miss'))),'con el km confirmado desaparece «Usar» y el aviso de km');
 await pg.fill('#eK1','401.405');await pg.waitForTimeout(100);ok(await pg.inputValue('#eK1')==='401.405','se puede corregir: el número escrito se respeta');
 await pg.fill('#eK1','');await pg.waitForTimeout(100);ok(await pg.isVisible('#fKmUse'),'si se borra, «Usar» vuelve a aparecer');
 await pg.click('[data-fkm]');await pg.click('#fPrev [data-fprev="si"]');await enviar(pg);
 d=await st(pg);t=jA(d);
 ok(!t.active&&t.km1===401400,'cierra con km final 401.400');ok(t.prev==='si','guarda el descanso confirmado en el cierre');
 ok(t.tray[1].km1===401400&&t.tray[1].lle==='2026-12-21T14:20'&&t.tray.length===2,'los trayectos no cambian');
 ok(d.jor.find(x=>x.id==='jO').tray[0].km1===999999,'el otro camión no cambia');
 const jv=T(await pg.innerText('#jView'));ok(!/Falta el km final/.test(jv),'Jornada ya no dice «Falta el km final»');
 ok(/Km recorridos|788/.test(jv),'Jornada muestra los km recorridos (788)');
 ok(!pg.errs.length,'sin errores JS '+pg.errs.join('|'));await ctx.close();

 console.log('2. Trayecto abierto · «Sigo mañana» (por defecto)');
 const t3={id:'t3',from:'Burgos',to:'',sal:'2026-12-21T14:25',km0:401400};
 ({ctx,pg}=await abrir(b,[OTRO,base({t3:{...t3},prev:'si',full:true})]));await fin(pg);c=await chk(pg);
 ok(/1 trayecto sin llegada Burgos → ¿\?/.test(c),'muestra «1 trayecto sin llegada · Burgos → ¿?»');
 ok(await pg.getAttribute('#fArr [data-farr="sigo"]','aria-pressed')==='true','«Sigo mañana» viene marcado');
 ok(await pg.isVisible('#fKmW'),'avisa: has conducido después de la última llegada');
 await pg.fill('#eK1','401.450');await enviar(pg);d=await st(pg);t=jA(d);
 ok(!t.active&&t.km1===401450,'la jornada se cierra con 401.450');
 const y3=t.tray.find(x=>x.id==='t3');ok(!y3.lle&&y3.km1==null&&y3.to==='','el trayecto sigue abierto: sin llegada inventada, sin km de llegada, sin destino');
 ok(!pg.errs.length,'sin errores JS');await ctx.close();

 console.log('3. Trayecto abierto · «He llegado al cerrar»');
 ({ctx,pg}=await abrir(b,[OTRO,base({t3:{...t3},prev:'si',full:true})]));await fin(pg);
 await pg.click('#fArr [data-farr="lle"]');ok(await pg.isVisible('#fArrTo'),'pide el destino');
 await pg.fill('#eK1','401.480');await enviar(pg);
 ok(/Indica el destino del trayecto/.test(await pg.innerText('#eF')),'sin destino no se cierra y lo explica');
 d=await st(pg);ok(jA(d).active&&!jA(d).tray[2].lle,'no se ha guardado nada');
 await pg.fill('#fArrTo','Girona');await enviar(pg);d=await st(pg);t=jA(d);const z=t.tray[2];
 ok(!t.active&&t.km1===401480,'cierra con 401.480');
 ok(z.to==='Girona'&&z.lle==='2026-12-21T14:30'&&z.km1===401480,'llegada anotada: Girona, 14:30, 401.480');
 ok(!pg.errs.length,'sin errores JS');await ctx.close();

 console.log('4. No sobrescribe datos existentes');
 ({ctx,pg}=await abrir(b,[OTRO,base({t3:{...t3,to:'Girona',km1:401470},prev:'no',full:true,km1:401480})]));await fin(pg);
 ok(/401\.?480/.test(await pg.inputValue('#eK1')),'el km final ya guardado (401.480) se mantiene en el campo');
 ok(!(await pg.$('#fArrTo')),'con destino ya anotado no lo vuelve a pedir');
 await pg.click('#fArr [data-farr="lle"]');await enviar(pg);d=await st(pg);t=jA(d);
 ok(t.tray[2].km1===401470&&t.tray[2].to==='Girona','no cambia el km de llegada ni el destino ya anotados');
 ok(t.prev==='no','no cambia el descanso ya respondido');
 ok(!pg.errs.length,'sin errores JS');await ctx.close();

 console.log('5. Todo anotado');
 ({ctx,pg}=await abrir(b,[base({prev:'si',full:true,km1:401400})]));await fin(pg);
 ok(/Todo anotado\. Puedes cerrar la jornada\./.test(await chk(pg))&&await pg.isVisible('#fcOk'),'dice «Todo anotado» en verde');
 const sz=await pg.evaluate(()=>{const p=document.querySelector('#sF .pan');return{sw:p.scrollWidth,cw:p.clientWidth}});ok(sz.sw<=sz.cw+1,'nada se sale por la derecha a 360 px');
 await ctx.close();

 console.log('6. En francés');
 ({ctx,pg}=await abrir(b,[OTRO,base({t3:{...t3}})],'fr'));await fin(pg);await pg.waitForTimeout(300);c=await chk(pg);sg=await kmc(pg);
 ok(/Vérifiez avant de terminer/.test(await pg.innerText('#sF .fsub'))&&/1 trajet sans arrivée/.test(c)&&/Je continue demain/.test(c)&&/Repos précédent non confirmé/.test(c)&&/55 min non classés/.test(c),'el resumen sale en francés');
 ok(/Proposé d’après la dernière arrivée/.test(sg)&&/Utiliser/.test(sg)&&/Proposé : 401\.?400/.test(sg)&&/Vous avez conduit après cette arrivée/.test(sg),'la sugerencia de km sale en francés');
 ok(/Terminer la journée/.test(await pg.innerText('#sF .fbt'))&&/Retour/.test(await pg.innerText('#sF .fbt')),'botones «Terminer la journée» y «Retour»');
 ok(!/Revisa antes|Sigo mañana|sin llegada|Sugerido|Cerrar jornada|sin clasificar/.test(c+sg),'sin restos en español');
 const ov=await pg.evaluate(()=>{const p=document.querySelector('#sF .pan');return p.scrollWidth-p.clientWidth});ok(ov<=1,'nada se sale por la derecha a 360 px (francés)');
 await pg.screenshot({path:(process.env.TMPDIR||'/tmp')+'/ads360-cierre-fr.png'});
 await pg.click('#fChk [data-fgoj]');await pg.waitForTimeout(300);d=await st(pg);
 ok(await pg.isVisible('#v-jornada')&&!(await pg.isVisible('#fF button[type=submit]'))&&jA(d).active,'«Revisar en Jornada» cierra la ventana sin finalizar y abre Jornada');
 ok(!pg.errs.length,'sin errores JS');await ctx.close();

 await b.close();console.log(fails?'\n✘ '+fails+' fallo(s)':'\nTODO CORRECTO');process.exit(fails?1:0)})();
