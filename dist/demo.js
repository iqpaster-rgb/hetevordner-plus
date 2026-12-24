const states={pending:'Սպասում է վճարման',checking:'Ստուգվում է',verified:'Փորձնական վճարումը հաստատված է',wrong_amount:'Սխալ գումար',wrong_address:'Սխալ հասցե',working:'Ընթացքի մեջ է',done:'Կատարված է',cancelled:'Չեղարկված է'};
const randomHex=()=>crypto.randomUUID().replaceAll('-','');
async function request(action,data={}){
 const headers={'Content-Type':'application/json'};
 if(!['admin','change'].includes(action)){
  let key=localStorage.getItem('demo-device');
  if(!key){key=randomHex()+randomHex();localStorage.setItem('demo-device',key)}
  headers['X-Demo-Device']=key
 }
 const res=await fetch('/api/'+action,{method:'POST',headers,body:JSON.stringify(data),signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw Object.assign(new Error(),{status:res.status});
 return res.json()
}
function errorText(e){
 return ({400:'Ստուգիր հղումն ու քանակը։',403:'Այս բաժինը հասանելի է միայն կայքի սեփականատիրոջը։',404:'Պատվերը չի գտնվել այս սարքում կամ ժամկետը լրացել է։',409:'Տվյալները փոխվել են։ Թարմացրու էջը։',429:'Փորձարկումների սահմանաչափը լրացել է։ Փորձիր մեկ ժամից։'})[e.status]||'Կապը չհաջողվեց։ Ստուգիր ինտերնետն ու դիտարկիչի հիշողության թույլտվությունը և կրկին փորձիր։'
}
function node(parent,tag,txt='',cls=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el
}
function anchor(parent,txt,href,cls=''){let el=node(parent,'a',txt,cls);el.href=href;return el}
function badge(parent,o){node(parent,'span',states[o.state],'status '+o.state)}
function orderInfo(parent,o){
 const row=node(parent,'div','','orderHead');row.insertAdjacentHTML('beforeend',logo(o.i));
 node(row,'b',names[o.i]+' · '+title(o.i,o.j));node(parent,'small',o.link);
 node(parent,'p','Քանակ՝ '+o.n.toLocaleString('ru-RU')+'  ·  '+money(o.price));
 node(parent,'small',o.id+' · '+new Date(o.created).toLocaleString('hy-AM'));
}
function checkoutAction(a){
 const id='D-'+randomHex().slice(0,20).toUpperCase();
 const b=button('Փորձարկել վճարումը',async()=>{
  b.disabled=true;
  try{await request('create',{...a,id});location.assign('/payment.html?id='+id)}
  catch(e){b.disabled=false;body.querySelector('.warning')?.remove();node(body,'p',errorText(e),'warning')}
 },body,'primary');
}
async function loadOrders(parent){
 try{
  const list=await request('list');
  parent.replaceChildren();
  for(const o of list){
   const a=anchor(parent,'','/payment.html?id='+o.id,'orderCard');badge(a,o);orderInfo(a,o)
  }
  if(!list.length)node(parent,'p','Այս սարքում դեռ փորձնական պատվերներ չկան։')
 }catch(e){parent.textContent=errorText(e)}
}
function qr(parent,o){
 const code=new QRCode(0,1);
 code.addData('DEMO ONLY | NO TRANSFER | TEST-'+o.id+' | '+o.price+' TEST-AMD');code.make();
 const c=node(parent,'canvas');const size=code.getModuleCount();
 c.width=c.height=(size+8)*8;c.setAttribute('aria-label','Փորձնական տվյալների QR կոդ');
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#18172b';
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(code.isDark(i,j))ctx.fillRect((j+4)*8,(i+4)*8,8,8)
}
const root=document.querySelector('#demo');
function renderPayment(o){
 root.replaceChildren();
 const left=node(root,'section','','panel invoice');
 node(left,'h2','Պատվերի տվյալներ');orderInfo(left,o);
 node(left,'hr');node(left,'small','Փորձնական գումար');node(left,'strong',money(o.price),'amount');
 node(left,'small','Ստացողի փորձնական հասցե');node(left,'code','TEST-'+o.id);
 if(o.tx){
  node(left,'small','Վերջին փորձի համարը');node(left,'code',o.tx);
  node(left,'small','Ստացված փորձնական գումար՝ '+money(o.amount));
  node(left,'small','Նշված հասցե՝ '+o.recipient)
 }
 const right=node(root,'section','','panel payment');
 badge(right,o);
 const retry=['pending','wrong_amount','wrong_address'].includes(o.state);
 if(retry){
  if(o.state!=='pending')node(right,'p',o.state==='wrong_amount'?'Գումարը չի համընկնում պատվերի արժեքին։ Կրկնիր փորձը ճիշտ գումարով։':'Ստացողի հասցեն չի համընկնում։ Կրկնիր փորձը ճիշտ հասցեով։','warning');
  qr(right,o);node(right,'small','QR կոդը պարունակում է միայն փորձնական տվյալներ։');
  const select=node(right,'select');select.setAttribute('aria-label','Փորձարկման տարբերակ');
  for(const [k,t] of [['success','Ճիշտ գումար և հասցե'],['amount','Սխալ գումար'],['address','Սխալ հասցե']])select.add(new Option(t,k));
  button('Փորձարկել փոխանցումը',()=>refresh('simulate',select.value),right,'primary');
  button('Չեղարկել պատվերը',()=>refresh('cancel'),right);
 }else{
  node(right,'div',({checking:'···',verified:'✓',working:'◷',done:'✓',cancelled:'×'})[o.state],'seal');
  node(right,'h2',({checking:'Ստուգում ենք գումարն ու հասցեն',verified:'Սպասում է ընդունման',working:'Պատվերն ընդունված է',done:'Փորձարկումն ավարտված է',cancelled:'Պատվերը չեղարկված է'})[o.state]);
  node(right,'p','Գումար չի գանձվել։ Իրական ծառայություն չի մատուցվում։');
  if(['verified','working'].includes(o.state))node(right,'small','Կարգավիճակը կթարմացվի ավտոմատ։');
  if(o.state!=='checking')anchor(right,'Իմ պատվերները','/#history','primary')
 }
}
let timer,current,busy=false;
async function refresh(action='status',scenario){
 if(busy)return;
 busy=true;clearTimeout(timer);root.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
  const o=await request(action,{id:new URLSearchParams(location.search).get('id'),scenario});
  if(!current||current.updated!==o.updated||current.state!==o.state)renderPayment(o);
  current=o;
  if(['checking','verified','working'].includes(o.state))timer=setTimeout(()=>refresh(),o.state==='checking'?950:8000);
 }catch(e){current=null;root.replaceChildren();node(root,'p',errorText(e));button('Կրկին ստուգել',()=>refresh(),root,'primary')}
 finally{busy=false;root.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
let records=[],offset=0,filter='',term='',more=false;
async function dashboard(){
 clearTimeout(timer);
 try{
  const list=await request('admin',{offset});
  more=list.length>100;records=list.slice(0,100);
  if(!document.querySelector('#board')){
   root.replaceChildren();const toolbar=node(root,'div','','toolbar');
   const search=node(toolbar,'input');search.type='search';search.placeholder='Համար, հղում կամ սոցցանց';search.setAttribute('aria-label','Որոնում');
   search.oninput=()=>{term=search.value.trim().toLowerCase();draw()};
   const sel=node(toolbar,'select');sel.setAttribute('aria-label','Կարգավիճակ');sel.add(new Option('Բոլոր կարգավիճակները',''));
   for(const [k,v] of Object.entries(states))sel.add(new Option(v,k));
   sel.onchange=()=>{filter=sel.value;draw()};button('Թարմացնել',dashboard,toolbar,'dark');
   node(root,'div').id='board'
  }
  draw();timer=setTimeout(dashboard,15000)
 }catch(e){
  root.replaceChildren();node(root,'p',e.status===401?'Վահանակը բացելու համար մուտք գործիր կայքի սեփականատիրոջ հաշվով։':errorText(e));
  if(e.status===401)anchor(root,'Մուտք գործել ChatGPT-ով','/signin-with-chatgpt?return_to=%2Fadmin.html','primary').target='_top';
  else button('Թարմացնել',dashboard,root,'dark')
 }
}
function draw(){
 const board=document.querySelector('#board');board.replaceChildren();
 const items=records.filter(o=>(!filter||o.state===filter)&&[o.id,o.link,names[o.i],o.tx].join(' ').toLowerCase().includes(term));
 node(board,'p','Ցուցադրվում է՝ '+items.length+' · Էջ '+(1+offset/100)+' · Թարմացում՝ '+new Date().toLocaleTimeString('hy-AM'));
 if(!items.length)node(board,'p','Այս էջում համապատասխան պատվերներ չկան։');
 for(const o of items){
  const card=node(board,'article','','adminCard');const a=node(card,'div');orderInfo(a,o);if(o.tx)node(a,'small',o.tx);
  const b=node(card,'div');badge(b,o);
  const choices={verified:['working','cancelled'],working:['done','cancelled']};
  for(const to of choices[o.state]||[])button(({working:'Ընդունել',done:'Նշել որպես կատարված',cancelled:'Չեղարկել'})[to],async()=>{
   if(to==='cancelled'&&!confirm('Չեղարկե՞լ այս փորձնական պատվերը։'))return;
   clearTimeout(timer);b.querySelectorAll('button').forEach(x=>x.disabled=true);
   try{await request('change',{id:o.id,from:o.state,to});await dashboard()}catch(e){node(b,'small',errorText(e));timer=setTimeout(dashboard,4000)}
  },b,to==='cancelled'?'':'primary')
 }
 const nav=node(board,'div','','row');
 if(offset)button('Նախորդ էջ',()=>{offset-=100;dashboard()},nav);
 if(more)button('Հաջորդ էջ',()=>{offset+=100;dashboard()},nav)
}
if(root){if(root.dataset.page==='admin')dashboard();else refresh()}
else if(location.hash==='#history')historyView();

