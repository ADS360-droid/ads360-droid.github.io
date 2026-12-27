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
  const text=el=>el.innerText.replace(/\s+/g,' '),rate=()=>text(g('lfBrief')),result=()=>text(g('tcResults'));
  const mode=k=>document.querySelector('[data-fm="'+k+'"]').click();
  const data=()=>JSON.parse(JSON.stringify(c.getReal()));
  let count=0;
  c.go('finanzas');g('timeCard').open=true;
  const before=JSON.stringify(data()),plan=JSON.stringify(c.getCfg().mplan);
  /* 2027.3.14 (petición del usuario): si el mes tiene gastos, se abre en Registrados; las cuotas entran en el total; combustible va aparte. */
  check(g('tcActual').getAttribute('aria-pressed')==='true','arranca en lo registrado');g('tcPlanned').click();
  /* Neto previsto 180 € y marzo de 31 días: 1 € = 4,1333 h. Las jornadas del ejemplo no intervienen. */
  /* se lee antes de que actúe la traducción; el francés se comprueba en e2e-valor-tiempo.js */
  check(rate()==='0,24 €/h','180 € ÷ 31 ÷ 24 = 0,24 €/h: '+rate());
  check(result().includes('118,00 €')&&result().includes('20 días 8 h'),'importe y tiempo del presupuesto: '+result());
  check(result().includes('62,00 €')&&result().includes('10 días 16 h'),'resto');
  check(document.querySelectorAll('#tcResults tbody tr').length===7,'luz y agua agrupadas, cuota en su fila');
  g('tcActual').click();
  const mar='13 días 8 h';
  check(result().includes('77,50 €')&&result().includes(mar),'registrados sin sumar presupuesto, cuota ni ingresos: '+result());
  check(document.querySelectorAll('#tcResults tbody tr').length===5,'cinco grupos reales');
  check(document.querySelectorAll('#fList .workCost').length===8,'etiquetas en todos los gastos');
  check(!document.querySelector('#fList [data-k=in] .workCost'),'sin etiqueta en ingresos');
  g('fpAll').click();
  check(!document.querySelector('#fList .fphide')&&document.querySelectorAll('#fList .workCost').length===8,'ver todos');
  check(JSON.stringify(data())===before&&JSON.stringify(c.getCfg().mplan)===plan,'consultar no modifica datos');
  mode('dia');check(result().includes(mar),'día');
  /* abril: 20 de 80 € en 30 días = 180 h. 320,33 + 180 = 500 h = 20 días 20 h */
  const dos='20 días 20 h';
  mode('semana');check(result().includes(dos),'semana de dos meses con salarios distintos: '+result());
  mode('ano');check(result().includes(dos),'año');
  const state=data();
  state.fin.push({id:'m12',kind:'out',cat:'moto',amt:2700,d:'2027-05-01',note:''});c.setReal(state);
  check(!g('timeBrief').textContent&&result().includes(dos)&&result().includes('—'),'periodo parcialmente calculable');
  mode('mes');
  state.fin.push({id:'m13',kind:'in',cat:'salario',amt:36000,d:'2027-03-02',note:''});c.setReal(state);
  check(rate()==='0,48 €/h','salario sustituye al previsto');
  g('tcPlanned').click();check(result().includes('10 días 4 h'),'plan independiente de lo pagado');
  g('tcActual').click();
  state.fin[0].amt=15500;c.setReal(state);check(result().includes('177,50 €'),'edición');
  state.fin.shift();c.setReal(state);check(result().includes('22,50 €'),'borrado');
  g('fNext').click();check(rate()==='0,11 €/h','abril: 80 € en 30 días');
  g('tcPlanned').click();check(result().includes('175,00 €')&&result().includes('2 meses 5 días 15 h'),'presupuesto general, más de dos meses: '+result());
  g('fNext').click();g('tcActual').click();
  check(rate()===''&&result().includes('—'),'mayo, sin salario');
  c.getCfg().tcPay={list:[{m:'',net:1500}]};c.go('finanzas');
  check(result().includes('180,00 %')&&result().includes('12,00 €')&&result().includes('1 mes 24 días 19 h'),'exceso del neto: '+result());
  g('timeCard').open=true;c.reset();check(!c.getCfg().tcPay&&rate()==='','cambio de cuenta');
  c.getCfg().tcPay={list:[{m:'',net:1500}]};c.getCfg().pinHash='solo-prueba';c.go('finanzas');
  check(g('timeCard').hidden&&g('lifeCard').hidden&&!g('lfPay').textContent&&!g('lfOut').textContent&&!g('tcResults').textContent&&!rate(),'protección con PIN');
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
      await page.waitForFunction(t=>document.querySelector('#tcResults thead').innerText.includes(t),lang==='es'?'Tiempo equivalente':'Temps équivalent');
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
