const $=s=>document.querySelector(s), names=Object.keys(rates), icons=[
'<defs><radialGradient id="ig" cx=".18" cy="1" r="1.19"><stop stop-color="#ffda55"/><stop offset=".45" stop-color="#ff3645"/><stop offset=".75" stop-color="#d919a5"/><stop offset="1" stop-color="#6241e6"/></radialGradient></defs><rect width="32" height="32" rx="9" fill="url(#ig)"/><g fill="none" stroke="white" stroke-width="2.4"><rect x="6" y="6" width="20" height="20" rx="6"/><circle cx="16" cy="16" r="5"/></g><circle cx="22" cy="10" r="1.5" fill="white"/>',
'<rect width="32" height="32" rx="8" fill="#10101a"/>'+['#00f6ef','#ff2156','white'].map((c,i)=>'<path transform="translate('+[-1,1,0][i]+',0)" fill="'+c+'" d="M17 5h4q0 5 6 6v4q-4 0-6-2v7a7.5 7.5 0 1 1-9-7v4a3.5 3.5 0 1 0 5 3z"/>').join(''),
'<circle cx="16" cy="16" r="16" fill="#29a9eb"/><path fill="white" d="M5 15 25 7 22 25 14 19 22 11 11 17Z"/>',
'<rect y="5" width="32" height="22" rx="6" fill="red"/><path fill="white" d="M13 11 22 16 13 21Z"/>',
'<circle cx="16" cy="16" r="16" fill="#1877f2"/><path fill="white" d="M14 32V20h-4v-5h4v-4q0-7 10-5v4q-5-1-5 3v2h5l-1 5h-4v12Z"/>'];
const logo=i=>'<svg class="brand" viewBox="0 0 32 32" aria-hidden="true">'+icons[i].replaceAll('ig"', 'ig'+i+'"') .replaceAll('#ig)', '#ig'+i+')')+'</svg>';
const domains=[['instagram.com'],['tiktok.com'],['t.me','telegram.me'],['youtube.com','youtu.be'],['facebook.com','fb.watch']];
const titles=['Հետևորդներ','Լայքեր','Դիտումներ','Մեկնաբանություններ','Կիսումներ','Պահպանումներ'];
const title=(i,j)=>j===0&&[2,3].includes(i)?'Բաժանորդներ':i===2&&j===1?'Արձագանքներ':titles[j];
const money=n=>n.toLocaleString('ru-RU')+' ֏', q=$('#qty'), u=$('#url'), s=$('#service'), modal=$('dialog'), body=$('#body');
let net=0, edit=null, drafts=[];
try{drafts=JSON.parse(localStorage.getItem('hp1')||'[]')}catch{}
function button(text,fn,parent,cls=''){let el=document.createElement('button');el.type='button';el.textContent=text;el.onclick=fn;el.className=cls;parent.append(el);return el}
const cost=()=>Math.ceil(+q.value*rates[names[net]][+s.value]/1000);
function update(){
 $('#error').textContent='';
 $('#price').textContent=q.value&&q.validity.valid?money(cost()):'—';
 $('#target').textContent=+s.value?'Հրապարակման հղում':'Էջի հղում';
 u.placeholder='https://'+domains[net][0]+'/'+(+s.value?['p/…','@user/video/…','channel/123','watch?v=…','page/posts/…'][net]:['username','@username','channel','@channel','page'][net])
}
function choose(i,j=0){
 if(i!==net)u.value='';
 net=i;
 Array.from($('#tabs').children).forEach((t,k)=>t.setAttribute('aria-pressed',k===i));
 s.replaceChildren();rates[names[i]].forEach((v,k)=>{if(v)s.add(new Option(title(i,k),k))});s.value=j;update()
}
if($("#tabs")){
names.forEach((name,i)=>{
 let t=button(name,()=>choose(i),$('#tabs'));t.insertAdjacentHTML('afterbegin',logo(i));
 let line=document.createElement('div');line.className='line';line.innerHTML='<b>'+logo(i).replaceAll('ig0','ig2')+name+'</b>';$('#list').append(line);
 rates[name].forEach((v,j)=>{if(v)button('',()=>{choose(i,j);q.value=1000;update();location.hash='order';$('#order').scrollIntoView()},line).innerHTML='<small>'+title(i,j)+'</small>'+money(v)})
});
choose(names[+new URLSearchParams(location.search).get('network')] ? +new URLSearchParams(location.search).get('network') : 0);
q.oninput=s.onchange=u.oninput=update;
for(const [key,d] of [['minus',-100],['plus',100]])$('#'+key).onclick=()=>{q.value=Math.max(10,Math.min(100000,+q.value+d));update()};
}
function show(t){$('#title').textContent=t;body.replaceChildren();if(!modal.open)modal.showModal()}
function info(text,parent=body,tag='p'){let el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
function summary(a){
 let el=info('',body,'article');info(names[a.i]+' · '+title(a.i,a.j),el,'b');info(a.link,el,'small');info('Քանակ՝ '+a.n.toLocaleString('ru-RU')+'  ·  '+money(a.price),el,'small');return el
}
function persist(next){try{localStorage.setItem('hp1',JSON.stringify(next));drafts=next;return true}catch{info('Պահպանումը չհաջողվեց։ Թույլատրիր տվյալների պահպանումը դիտարկիչում։');return false}}
function historyView(){
 show('Իմ պատվերները');const list=info('Բեռնվում է…',body,'div');loadOrders(list);info(drafts.length?'Այս սարքում պահպանված սևագրեր':'Դեռ պահպանված սևագրեր չունես։');
 drafts.forEach(a=>{let el=summary(a),actions=info('',el,'div');actions.className='actions';
 button('Խմբագրել',()=>{edit=a.id;choose(a.i,a.j);q.value=a.n;u.value=a.link;update();modal.close();$('#order').scrollIntoView()},actions);
 button('Ջնջել',()=>{if(persist(drafts.filter(b=>b.id!==a.id))){if(edit===a.id)edit=null;historyView()}},actions)});
 button('Նոր պատվեր',()=>{edit=null;u.value='';q.value=1000;update();modal.close();$('#order').scrollIntoView()},body,'primary')
}
if($('#saved')){
$('#saved').onclick=historyView;$('.close').onclick=()=>modal.close();
$('form').onsubmit=e=>{
 e.preventDefault();let fail=t=>$('#error').textContent=t;
 if(!q.value||!q.validity.valid)return fail('Նշիր ամբողջ թիվ՝ 10-ից մինչև 100 000։');
 let link;
 try{link=new URL(u.value.trim().replace(/^(?!https?:\/\/)/i,'https://'));
 if(link.protocol!=='https:'||link.port||link.username||link.password||!domains[net].some(x=>link.hostname===x||link.hostname.endsWith('.'+x))||!link.pathname.slice(1).replaceAll('/',''))throw Error()
 }catch{return fail('Մուտքագրիր '+names[net]+'-ի վավեր հանրային հղում։')}
 if(net===0&&Boolean(+s.value)!==/^\/(p|reels?|tv|stories)\/.+/.test(link.pathname))return fail(+s.value?'Տեղադրիր հրապարակման հղումը։':'Տեղադրիր էջի հղումը։');
 let a={id:edit||Date.now(),i:net,j:+s.value,n:+q.value,price:cost(),link:link.href};
 show('Պատվերի ամփոփում');summary(a);info('Փորձարկման դեպքում հղումն ու պատվերի տվյալները կուղարկվեն կայքի կառավարչին։ Օգտագործիր հանրային փորձնական հղում։ Գումար չի գանձվի։');checkoutAction(a);
 button('Պահպանել սևագիրը',()=>{if(persist([a,...drafts.filter(b=>b.id!==a.id)])){edit=null;u.value='';historyView()}},body);button('Խմբագրել',()=>modal.close(),body)
};
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{if($('nav').classList.contains('open'))$('#menu').click()};
$('footer a').onclick=()=>$('#privacy').open=true;
}
