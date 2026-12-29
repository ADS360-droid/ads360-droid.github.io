// Supabase simulado: Auth + PostgREST (ads360_records) con las mismas reglas que supabase/ads360_supabase.sql
const http=require('http'),fs=require('fs'),path=require('path'),url=require('url');
const ROOT=process.argv[2],PORT=+process.argv[3]||8090,SPORT=+process.argv[4]||8091;
const users={},tokens={},rows=[],hist=[];let seq=0;const log=[];
function b64(o){return Buffer.from(JSON.stringify(o)).toString('base64url')}
function mkUser(email,pw,confirmed,meta){const id='u'+(++seq)+'-0000-0000-0000-'+String(seq).padStart(12,'0');users[email]={id,email,pw,confirmed,meta:meta||{}};return users[email]}
mkUser('a@test.es','secreto123',true,{});mkUser('c@test.es','secreto123',true,{full_name:'Claire Martin'});mkUser('horas@test.es','secreto123',true,{});mkUser('vida@test.es','secreto123',true,{});
// Cuenta ficticia exclusiva de e2e-tarjetas; e2e-sync elimina la cuenta C.
mkUser('tarjetas@test.invalid','secreto123',true,{});
mkUser('calendario@test.invalid','secreto123',true,{});// exclusiva de e2e-calendario
function session(u){const exp=Math.floor(Date.now()/1000)+3600,at=[b64({alg:'HS256'}),b64({sub:u.id,email:u.email,exp,role:'authenticated',user_metadata:u.meta}),'sig'].join('.'),rt='r'+Math.random().toString(36).slice(2);tokens[at]=u;tokens[rt]=u;
  return{access_token:at,refresh_token:rt,expires_in:3600,expires_at:exp,user:{id:u.id,email:u.email,app_metadata:{provider:'email'},user_metadata:u.meta}}}
function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'});res.end(obj===undefined?'':JSON.stringify(obj))}
function guard(old,nw){const sms=Date.now();if(nw.client_ts>sms+600000)nw.client_ts=sms;
  if(!old){nw.updated_at=new Date(Date.now()+(seq++%1)).toISOString();return nw}
  if(nw.client_ts<old.client_ts||(nw.client_ts===old.client_ts&&(nw.device||'')<(old.device||'')))return old;
  if(JSON.stringify(nw.data)===JSON.stringify(old.data)&&nw.deleted===old.deleted&&nw.client_ts===old.client_ts)return old;
  hist.push({...old});Object.assign(old,nw,{updated_at:new Date().toISOString()});return old}
const sup=http.createServer((req,res)=>{let body='';req.on('data',c=>body+=c);req.on('end',()=>{
  if(req.method==='OPTIONS')return send(res,204);
  const u=url.parse(req.url,true),p=u.pathname,q=u.query;let j=null;try{j=body?JSON.parse(body):null}catch(e){}
  if(global.OFFLINE)return res.destroy();
  log.push(req.method+' '+req.url);
  const auth=(req.headers.authorization||'').replace('Bearer ',''),me=tokens[auth];
  if(p==='/__state')return send(res,200,{rows,hist,users:Object.values(users).map(x=>({email:x.email,meta:x.meta,confirmed:x.confirmed})),log});
  if(p==='/auth/v1/settings')return send(res,200,{external:{email:true,google:true,apple:false},disable_signup:false});
  if(p==='/auth/v1/signup'){if(users[j.email])return send(res,200,{user:{id:'x',email:j.email,identities:[]}});const nu=mkUser(j.email,j.password,false,j.data);nu.redirect=q.redirect_to;return send(res,200,{user:{id:nu.id,email:nu.email,identities:[{}]}})}
  if(p==='/auth/v1/token'&&q.grant_type==='password'){const x=users[j.email];if(!x||x.pw!==j.password)return send(res,400,{error_code:'invalid_credentials',msg:'Invalid login credentials'});if(!x.confirmed)return send(res,400,{error_code:'email_not_confirmed',msg:'Email not confirmed'});return send(res,200,session(x))}
  if(p==='/auth/v1/token'&&q.grant_type==='refresh_token'){const x=tokens[j.refresh_token];if(!x)return send(res,400,{error_code:'refresh_token_not_found'});return send(res,200,session(x))}
  if(p==='/auth/v1/recover')return send(res,200,{});
  if(p==='/auth/v1/logout')return send(res,204);
  if(p==='/auth/v1/user'&&req.method==='PUT'){if(!me)return send(res,401,{});if(j.data)me.meta=Object.assign(me.meta,j.data);return send(res,200,{id:me.id,email:me.email,user_metadata:me.meta})}
  if(p.startsWith('/rest/v1/')&&!me)return send(res,401,{code:'42501',message:'permission denied'});
  if(p==='/rest/v1/rpc/delete_my_account'){for(let i=rows.length-1;i>=0;i--)if(rows[i].user_id===me.id)rows.splice(i,1);delete users[me.email];return send(res,204)}
  if(p==='/rest/v1/ads360_records'){
    const mine=rows.filter(r=>r.user_id===me.id);
    if(req.method==='GET'){let out=mine;if(q.updated_at){const t=q.updated_at.replace('gt.','');out=out.filter(r=>r.updated_at>t)}
      out=out.slice().sort((a,b)=>a.updated_at<b.updated_at?-1:a.updated_at>b.updated_at?1:(a.kind+a.rid<b.kind+b.rid?-1:1));const off=+q.offset||0,lim=+q.limit||1000;return send(res,200,out.slice(off,off+lim))}
    if(req.method==='POST'){const back=[];for(const r of j){if(r.user_id!==me.id)return send(res,403,{code:'42501',message:'new row violates row-level security policy'});
        let old=rows.find(x=>x.user_id===me.id&&x.kind===r.kind&&x.rid===r.rid);const nw={...r,user_id:me.id};
        if(!old){const n=guard(null,nw);rows.push(n);back.push(n)}else back.push(guard(old,nw))}
      return send(res,201,back)}
    if(req.method==='DELETE'){for(let i=rows.length-1;i>=0;i--)if(rows[i].user_id===me.id)rows.splice(i,1);return send(res,204)}}
  send(res,404,{code:'PGRST205',message:'not found'})})});
sup.listen(SPORT);
global.VERSION_OVERRIDE=null;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.png':'image/png'};
http.createServer((req,res)=>{let p=url.parse(req.url).pathname;if(p==='/__offline'){global.OFFLINE=url.parse(req.url,true).query.v==='1';res.end('ok');return}
  if(p==='/__swbump'){global.SWBUMP=(global.SWBUMP||0)+1;res.end('ok');return}
  if(p==='/__version'){let b='';req.on('data',c=>b+=c);req.on('end',()=>{global.VERSION_OVERRIDE=b||null;res.end('ok')});return}
  if(p.endsWith('/'))p+='index.html';if(p==='/version.json'&&global.VERSION_OVERRIDE){res.writeHead(200,{'Content-Type':'application/json'});return res.end(global.VERSION_OVERRIDE)}
  const f=path.join(ROOT,path.normalize(p));fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end()}if(p==='/service-worker.js'&&global.SWBUMP)d=Buffer.from(String(d).replace(/const VERSION = '\d+\.\d+\.\d+'/,"const VERSION = '2027.4."+global.SWBUMP+"'"));res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(d)})}).listen(PORT);
console.log('listo',PORT,SPORT);
