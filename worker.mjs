// Sandbox only. No real wallet, exchange, payment credentials or blockchain transport.
const networks=[['instagram.com'],['tiktok.com'],['t.me','telegram.me'],['youtube.com','youtu.be'],['facebook.com','fb.watch']];
const fields='id,i,j,n,price,link,state,created,updated,tx,amount,recipient';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const deny=(status=400)=>reply({error:status},status);
const address=id=>'TEST-'+id;
async function api(req,env,url){
 const {DB}=env,h=req.headers;
 if(req.method!=='POST'||h.get('content-type')!=='application/json'||(h.get('origin')&&h.get('origin')!==url.origin)||Number(h.get('content-length'))>3000)return deny(403);
 const admin=!!(env.DEMO_ADMIN_EMAIL&&h.get('oai-authenticated-user-id')&&h.get('oai-authenticated-user-email')?.toLowerCase()===env.DEMO_ADMIN_EMAIL.toLowerCase());
 const action=url.pathname.slice(5);
 let body;
 try{body=await req.json()}catch{return deny()}
 if(!body||typeof body!=='object')return deny();
 const {id}=body,now=Date.now();
 const sql=(s,...args)=>DB.prepare(s).bind(...args);
 if(action==='list'||(admin&&action==='admin')){
  await sql("UPDATE demo_orders SET state=CASE WHEN recipient != 'TEST-' || id THEN 'wrong_address' WHEN amount != price THEN 'wrong_amount' ELSE 'verified' END,updated=? WHERE state='checking' AND updated<=?",now,now-2400).run();
 }
 if(action==='admin'||action==='change'){
  if(!admin)return deny(h.get('oai-authenticated-user-id')?403:401);
  if(action==='change'){
   const allowed={verified:['working','cancelled'],working:['done','cancelled']};
   if(typeof id!=='string'||!Object.hasOwn(allowed,body.from)||!allowed[body.from].includes(body.to))return deny();
   const updated=await sql('UPDATE demo_orders SET state=?,updated=? WHERE id=? AND state=? RETURNING id',body.to,now,id,body.from).first();
   return updated?reply(updated):deny(409)
  }
  const offset=Number.isSafeInteger(body.offset)&&body.offset>0?body.offset:0;
  const list=await sql('SELECT '+fields+' FROM demo_orders WHERE created>? ORDER BY created DESC,id LIMIT 101 OFFSET ?',now-7*86400000,offset).all();
  return reply(list.results)
 }
 const key=h.get('x-demo-device');
 if(!key||!/^[a-f0-9]{64}$/.test(key))return deny(403);
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
 const customer=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
 const cutoff=now-7*86400000;
 if(action==='list'){
  return reply((await sql('SELECT '+fields+' FROM demo_orders WHERE customer=? AND created>? ORDER BY created DESC LIMIT 100',customer,cutoff).all()).results)
 }
 if(typeof id!=='string'||!/^D-[A-F0-9]{20}$/.test(id))return deny();
 const read=()=>sql('SELECT '+fields+' FROM demo_orders WHERE id=? AND customer=? AND created>?',id,customer,cutoff).first();
 if(action==='create'){
  const {i,j,n,link}=body;
  if(![i,j,n].every(Number.isSafeInteger)||!networks[i]||n<10||n>100000||typeof link!=='string'||link.length>400)return deny();
  const rate=Object.values(rates)[i][j];
  if(!rate)return deny();
  let u;try{u=new URL(link)}catch{return deny()}
  if(u.protocol!=='https:'||u.username||u.password||u.port||!networks[i].some(x=>u.hostname===x||u.hostname.endsWith('.'+x))||!u.pathname.replaceAll('/','')||(!i&&!!j!==/^\/(p|reels?|tv|stories)\/.+/.test(u.pathname)))return deny();
  const safeLink=u.origin+u.pathname+(i===3&&u.pathname==='/watch'&&u.searchParams.has('v')?'?v='+encodeURIComponent(u.searchParams.get('v')):'');
  const price=Math.ceil(rate*n/1000);
  if(price!==body.price)return deny(409);
  const existing=await read();if(existing)return reply(existing);
  await sql('DELETE FROM demo_orders WHERE created<?',cutoff).run();
  const limit=await sql('SELECT count(*) AS total, sum(customer=?) AS own FROM demo_orders WHERE created>?',customer,now-3600000).first();
  if(limit.total>=500||limit.own>=30)return deny(429);
  await sql("INSERT INTO demo_orders(id,customer,i,j,n,price,link,state,created,updated) VALUES(?,?,?,?,?,?,?,'pending',?,?)",id,customer,i,j,n,price,safeLink,now,now).run();
  return reply(await read())
 }
 const order=await read();if(!order)return deny(404);
 if(action==='simulate'){
  if(!['success','amount','address'].includes(body.scenario))return deny();
  const amount=order.price-(body.scenario==='amount'?1:0);
  const target=body.scenario==='address'?'TEST-OTHER':address(id);
  await sql("UPDATE demo_orders SET state='checking',tx=?,amount=?,recipient=?,updated=? WHERE id=? AND customer=? AND state IN ('pending','wrong_amount','wrong_address')",'SIM-'+crypto.randomUUID(),amount,target,now,id,customer).run();
 }else if(action==='cancel'){
  await sql("UPDATE demo_orders SET state='cancelled',updated=? WHERE id=? AND customer=? AND state IN ('pending','wrong_amount','wrong_address')",now,id,customer).run()
 }else if(action!=='status')return deny(404);
 if(order.state==='checking'&&now-order.updated>=2400){
  const verdict=order.recipient!==address(id)?'wrong_address':order.amount!==order.price?'wrong_amount':'verified';
  await sql("UPDATE demo_orders SET state=?,updated=? WHERE id=? AND tx=? AND state='checking'",verdict,now,id,order.tx).run()
 }
 return reply(await read())
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname.startsWith('/api/')){
  try{return await api(req,env,url)}catch{return deny(500)}
 }
 const file=assets[url.pathname==='/'?'/index.html':url.pathname];
 if(!file)return new Response('404',{status:404});
 const [type,content]=file;
 return new Response(type==='image/webp'?Uint8Array.from(atob(content),c=>c.charCodeAt(0)):content,{headers:{'Content-Type':type+'; charset=utf-8','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'}})
}};
