/* node tests/e2e-gastos-horas.js [url] · solo datos de prueba en un contexto desechable */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

function seed(lang){
  sessionStorage.setItem('ads360-splash','1');
  localStorage.setItem('ads360-pwa-welcome','1');
  localStorage.setItem('ads360-config-v3',JSON.stringify({lang,theme:'dark',budget:15000,mplan:{
    '2027-03':{inc:18000,items:{alquiler:5500,comida:1800,moto:900,luz:320,agua:130,telefono:400,otros:250}}
  }}));
  function shift(day,short){
    const periods=[['cond','07:00','10:00'],['pausa','10:00','10:30'],['otros','10:30','11:30'],['disp','11:30','12:00']];
    if(!short)periods.push(['otros','12:00','17:00']);
    const seg=periods.map(([type,st,et],i)=>({id:day+i,sd:day,ed:day,type,st,et}));
    return {id:day,sd:day,st:'07:00',ed:day,et:seg[seg.length-1].et,seg,prev:'si'};
  }
  const fin=[
    ['out','alquiler',5500],['out','alimentacion',700],['out','cafe',200],
    ['out','transporte',400],['out','moto',200],['out','combpers',300],
    ['out','luz',320],['out','agua',130],['in','dietas',800],['in','extras',3100],
    ['in','salario',8000,'2027-04-01'],['out','otrosout',2000,'2027-04-01']
  ].map(([kind,cat,amt,d],i)=>({id:'m'+i,d:d||'2027-03-31',kind,cat,amt,note:'prueba'}));
  localStorage.setItem('ads360-tacografo-v1',JSON.stringify({
    jor:[shift('2027-03-01'),shift('2027-03-02'),shift('2027-04-01',true)],free:{},fin,
    debts:[{id:'prueba',name:'Ejemplo',total:10000,n:4,start:'2027-03',day:16,mode:'aparte',paid:{},note:''}]
  }));
}

async function verify(){
  const c=window.ADS360_core,g=id=>document.getElementById(id);
  const check=(v,m)=>{if(!v)throw new Error(m);count++};
  const text=el=>el.innerText.replace(/\s+/g,' '),rate=()=>text(g('tcRate')),result=()=>text(g('tcResults'));
  const set=(id,v)=>{g(id).value=v;g(id).dispatchEvent(new Event('input',{bubbles:true}))};
  const mode=k=>document.querySelector('[data-fm="'+k+'"]').click();
  const data=()=>JSON.parse(JSON.stringify(c.getReal()));
  let count=0;
  c.go('finanzas');g('timeCard').open=true;
  const before=JSON.stringify(data()),plan=JSON.stringify(c.getCfg().mplan);
  /* 2027.3.14 (petición del usuario): si el mes tiene gastos, se abre en Registrados; las cuotas entran en el total; combustible va aparte. */
  check(g('tcActual').getAttribute('aria-pressed')==='true','arranca en lo registrado');g('tcPlanned').click();
  check(rate()==='10,00 €/h','horas efectivas y neto previsto sin extras: '+rate());
  check(result().includes('118,00 €')&&result().includes('11 h 48 min'),'importe y tiempo del presupuesto: '+result());
  check(result().includes('62,00 €')&&result().includes('6 h 12 min'),'resto');
  check(document.querySelectorAll('#tcResults tbody tr').length===7,'luz y agua agrupadas, cuota en su fila');
  g('tcActual').click();
  check(result().includes('77,50 €')&&result().includes('7 h 45 min'),'registrados sin sumar presupuesto, cuota ni ingresos: '+result());
  check(document.querySelectorAll('#tcResults tbody tr').length===5,'cinco grupos reales');
  check(document.querySelectorAll('#fList .workCost').length===8,'etiquetas en todos los gastos');
  check(!document.querySelector('#fList [data-k=in] .workCost'),'sin etiqueta en ingresos');
  g('fpAll').click();
  check(!document.querySelector('#fList .fphide')&&document.querySelectorAll('#fList .workCost').length===8,'ver todos');
  set('tcHours','9:00');check(rate()==='20,00 €/h','hora y minutos');
  set('tcHours','18,5');check(rate()==='9,73 €/h','horas decimales');
  set('tcNet','185');check(rate()==='10,00 €/h','neto temporal');
  for(const s of ['0','-1','745','1:78','abc']){set('tcHours',s);check(!g('tcResults').querySelector('table')&&g('tcHours').getAttribute('aria-invalid')==='true','rechazar horas '+s)}
  set('tcHours','18');set('tcNet','0');check(g('tcNet').getAttribute('aria-invalid')==='true','rechazar neto nulo');
  g('tcReset').click();check(rate()==='10,00 €/h','restablecer');
  check(JSON.stringify(data())===before&&JSON.stringify(c.getCfg().mplan)===plan,'consultar no modifica datos');
  mode('dia');check(result().includes('7 h 45 min'),'día');
  /* 2027.3.18: abril aún no ha empezado; sus horas se estiman con marzo (18 h) y no con una sola jornada de 4 h: 80 €/18 h, 20 € = 4 h 30 min */
  mode('semana');check(result().includes('12 h 15 min'),'semana de dos meses con tarifas distintas: '+result());
  mode('ano');check(result().includes('12 h 15 min'),'año');
  const state=data();
  state.fin.push({id:'m12',kind:'out',cat:'moto',amt:2700,d:'2027-05-01',note:''});c.setReal(state);
  check(!g('timeBrief').textContent&&result().includes('12 h 15 min')&&result().includes('—'),'periodo parcialmente calculable');
  mode('mes');
  state.fin.push({id:'m13',kind:'in',cat:'salario',amt:36000,d:'2027-03-02',note:''});c.setReal(state);
  check(rate()==='20,00 €/h','salario sustituye al previsto');
  g('tcPlanned').click();check(result().includes('5 h 54 min'),'plan independiente de lo pagado');
  g('tcActual').click();
  state.fin[0].amt=15500;c.setReal(state);
  check(result().includes('177,50 €'),'edición');
  state.fin.shift();c.setReal(state);check(result().includes('22,50 €'),'borrado');
  set('tcNet','360');set('tcHours','9');g('fNext').click();
  check(!g('tcHours').value&&!g('tcNet').value,'se borra al cambiar de mes');
  g('tcPlanned').click();check(result().includes('175,00 €')&&/39 h 2[23] min/.test(result()),'presupuesto general');
  g('fNext').click();g('tcActual').click();
  check(rate()==='—'&&result().includes('—'),'sin nómina ni horas');
  set('tcHours','1');set('tcNet','15');
  check(result().includes('180,00 %')&&result().includes('12,00 €'),'exceso del neto');
  c.go('inicio');c.go('finanzas');
  check(!g('tcHours').value&&!g('tcNet').value,'se borra al salir');
  g('timeCard').open=true;set('tcNet','42');set('tcHours','1');c.reset();
  check(!g('tcHours').value&&!g('tcNet').value,'cambio de cuenta');
  set('tcNet','99');set('tcHours','2');c.getCfg().pinHash='solo-prueba';c.go('finanzas');
  check(g('timeCard').hidden&&!g('tcNet').value&&!g('tcHours').value&&!g('tcResults').textContent&&!g('tcRate').textContent,'protección con PIN');
  return count;
}
(async()=>{
  const b=await chromium.launch();
  try{
    for(const lang of ['es','fr']){
      const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:800},reducedMotion:'reduce'});
      await ctx.route(/supabase\.co/,r=>r.abort());
      await ctx.clock.install({time:new Date('2027-03-31T12:00:00+02:00')});
      await ctx.addInitScript(seed,lang);
      const page=await ctx.newPage(),errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await page.goto(process.argv[2]||'http://localhost:8090/');
      await page.evaluate(()=>{ADS360_core.go('finanzas');document.getElementById('timeCard').open=true});
      await page.waitForFunction(t=>document.querySelector('#tcResults thead').innerText.includes(t),lang==='es'?'Trabajo equivalente':'Temps de travail');
      for(const width of [320,360,412]){
        await page.setViewportSize({width,height:800});
        assert(await page.locator('#timeCard').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'ancho de la tarjeta');
      }
      console.log(lang,await page.evaluate(verify),'comprobaciones de gastos en horas');
      assert.deepEqual(errors,[]);
      await ctx.close();
    }
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
