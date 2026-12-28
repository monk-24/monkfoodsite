/* Monk Food website */
(()=>{
const $=s=>document.getElementById(s),gbp=(n,d=2)=>'£'+n.toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=()=>innerWidth<=720;
const press=(box,b)=>[...box.children].forEach(x=>x.setAttribute('aria-pressed',x===b));
const M=[['burger','House burger',9.5],['pizza','Margherita',10],['curry','Butter chicken',11.5],['sushi','Salmon maki',8.5]];

const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const segs=(id,keys,cur,cb)=>keys.forEach(k=>{
  const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-pressed',k===cur);
  b.onclick=()=>{press($(id),b);cb(k)};$(id).append(b);
});

const base=document.documentElement.dataset.base||'';

/* header */
const home=document.body.dataset.page==='home';
if(home)addEventListener('scroll',()=>$('hd').classList.toggle('off',scrollY>60),{passive:true});
const menu=o=>{$('nav').classList.toggle('open',o);$('bg').setAttribute('aria-expanded',o)};
const dd=o=>{$('dd').classList.toggle('open',o);$('ddb').setAttribute('aria-expanded',o)};
$('bg').onclick=()=>menu(!$('nav').classList.contains('open'));
$('ddb').onclick=()=>dd(!$('dd').classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'){dd(false);menu(false)}});
document.addEventListener('click',e=>{if(!e.target.closest('#dd'))dd(false);if(!e.target.closest('#hd'))menu(false)});

/* phones: call and demo buttons */
if(document.body.dataset.page!=='demo'){
  const b=document.createElement('div');b.className='mbar2';
  b.innerHTML='<a class="btn o" href="tel:07767935049">Call us</a><a class="btn k" href="'+base+'contact">Book a demo</a>';
  document.body.append(b);
}

/* storage notice */
let seen;try{seen=localStorage.getItem('mf_consent')==='1'}catch(_){}
if(!seen){
  const c=document.createElement('div');c.className='consent';c.setAttribute('role','region');c.setAttribute('aria-label','Cookies');
  c.innerHTML='<p>We only use essential storage. No advertising or tracking cookies. <a href="'+base+'privacy">Privacy policy</a></p><button class="btn k">OK</button>';
  c.lastChild.onclick=()=>{try{localStorage.setItem('mf_consent','1')}catch(_){}c.remove()};
  document.body.append(c);
}

/* contact form, saved to Google Sheets */
if($('contactForm')){
  const f=$('contactForm'),btn=$('send');
  f.onsubmit=async e=>{
    e.preventDefault();
    $('good').classList.remove('on');$('bad').classList.remove('on');
    const d=new FormData(f),want=d.getAll('interest');
    d.set('interest',want.join(', ')||'Not sure yet');
    d.append('submittedAt',new Date().toISOString());d.append('source','monkfood-website');
    btn.disabled=true;btn.textContent='Sending…';
    try{
      const r=await fetch("https://script.google.com/macros/s/AKfycbzb_svMuDVd-1z-L2hgqQTHvqf2vNF8wgXbwtbJraWYA07Tg4UAWKO-_Nh0jETDcW-NqQ/exec",{method:'POST',body:d});
      const o=await r.json().catch(()=>({result:r.ok?'success':'error'}));
      if(o.result!=='success')throw 0;
      f.reset();$('good').classList.add('on');
    }catch(_){$('bad').classList.add('on')}
    btn.disabled=false;btn.textContent='Request a demo';
  };
}

if($('kitems')){
/* hero: kiosk, kitchen, sales */
let cart=[0,0,0,0],num=48,sales=1284.5,orders=74,touched=false,busy=false;
const hours=[18,30,52,74,61,40,28,35];
let tix=[{n:46,src:'Table 7',it:['2 Margherita','1 Salmon maki'],t:412},{n:47,src:'Online',it:['1 Butter chicken'],t:138}];
const view=v=>{
  press($('tabs'),[...$('tabs').children].find(b=>b.dataset.v===v));
  $('kiosk').classList.toggle('act',v==='kiosk');
  $('screens').classList.toggle('act',v!=='kiosk');
  if(v!=='kiosk')$('screens').dataset.v=v;
};
$('tabs').onclick=e=>{if(e.target.dataset.v)view(e.target.dataset.v)};
M.forEach((m,i)=>{
  const b=document.createElement('button');b.className='dish';
  b.innerHTML=`<span class="photo p-${m[0]}"></span><b>${m[1]}</b><em>${gbp(m[2])}</em><span class="q"></span>`;
  b.onclick=()=>{touched=true;add(i)};$('kitems').append(b);
});
const total=()=>cart.reduce((s,q,i)=>s+q*M[i][2],0);
function add(i){if(busy)return;cart[i]++;drawK()}
function drawK(){
  [...$('kitems').children].forEach((b,i)=>{b.classList.toggle('on',cart[i]>0);if(cart[i])b.lastChild.textContent=cart[i]});
  const t=total(),p=$('kpay');p.disabled=!t;
  p.innerHTML=t?`<span>Pay</span><span>${gbp(t)}</span>`:'Your order is empty';
}

const cls=t=>t.t>600?'late':t.fresh?'new':'';
function drawT(){
  const b=$('tix');b.innerHTML='';
  $('kcount').textContent=tix.length+(tix.length===1?' order':' orders');
  if(!tix.length){b.innerHTML='<div class="empty">All clear. Send one from the kiosk.</div>';return}
  tix.forEach(t=>{
    const d=document.createElement('div');d.className='tk '+cls(t);
    if(!t.fresh||t.seen)d.style.animation='none';
    t.seen=1;
    d.innerHTML=`<div class="tkh"><span>${t.n}</span><span class="c">${clock(t.t)}</span></div><small>${t.src}</small><ul>${t.it.map(x=>`<li>${x}</li>`).join('')}</ul><button aria-label="Mark order ${t.n} ready">Ready</button>`;
    d.lastChild.onclick=()=>{
      touched=true;d.classList.add('bye');
      setTimeout(()=>{tix=tix.filter(x=>x!==t);drawT();$('feed').textContent=`Order ${t.n} ready after ${clock(t.t)}`},calm?0:280);
    };
    b.append(d);
  });
}
setInterval(()=>{
  if(document.hidden)return;
  tix.forEach(t=>t.t++);
  [...document.querySelectorAll('#tix .tk')].forEach((d,i)=>{if(tix[i]){d.querySelector('.c').textContent=clock(tix[i].t);d.classList.toggle('late',tix[i].t>600)}});
},1000);
const mb=$('mbars');hours.forEach(()=>mb.append(document.createElement('i')));
function drawM(){
  const mx=Math.max(...hours);
  [...mb.children].forEach((b,i)=>b.style.height=hours[i]/mx*100+'%');
  $('msale').textContent=gbp(sales);$('mord').textContent=orders+' orders';
}
function pay(){
  if(busy||!total())return;busy=true;
  const t=total(),n=num++,it=cart.map((q,i)=>q?q+' '+M[i][1]:0).filter(Boolean);
  $('knum').textContent=n;$('kdone').classList.add('show');
  const land=()=>{
    tix.forEach(x=>x.fresh=0);tix.unshift({n,src:'Kiosk',it,t:0,fresh:1});
    if(tix.length>3)tix.pop();
    drawT();
    setTimeout(()=>{sales+=t;orders++;hours[hours.length-1]+=t*.7;drawM();$('feed').textContent=`Kiosk order ${n}, ${gbp(t)}`},450);
  };
  if(small())setTimeout(()=>{land();if($('kiosk').classList.contains('act'))view('kitchen')},1300);
  else if(calm)land();
  else setTimeout(()=>{
    const a=$('kpay').getBoundingClientRect(),z=$('tix').getBoundingClientRect(),f=document.createElement('div');
    f.className='fly';f.textContent='Order '+n;f.style.left=a.left+60+'px';f.style.top=a.top-60+'px';document.body.append(f);
    const dx=z.left-a.left-50;
    f.animate([{transform:'none'},{transform:`translate(${dx/2}px,${z.top-a.top-10}px) rotate(-7deg)`,offset:.55},{transform:`translate(${dx}px,${z.top-a.top+75}px)`}],{duration:720,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=()=>{f.remove();land()};
  },420);
  setTimeout(()=>{cart=[0,0,0,0];drawK();$('kdone').classList.remove('show');busy=false},2600);
}
$('kpay').onclick=()=>{touched=true;pay()};
drawK();drawT();drawM();
if(!calm&&!small()){setTimeout(()=>touched||add(0),1500);setTimeout(()=>touched||add(2),2200);setTimeout(()=>touched||pay(),3100)}
}
if($('chart')){
/* dashboard */
const sites=['All sites','City centre','West End'],shape=[.8,1.3,1.2,1,.9,.8,1,1.1];
const R={
  Today:{l:['12','1','2','3','4','5','6','7'],v:[180,310,265,120,140,330,520,610],sfx:' o’clock'},
  Week:{l:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],v:[1620,1540,1890,2310,3980,4420,2760]},
  Month:{l:['Wk 1','Wk 2','Wk 3','Wk 4'],v:[16800,18250,17600,19940]}
};
const C={'All sites':[['Till',41],['Online',27],['Kiosk',21],['QR table',11]],'City centre':[['Till',34],['Kiosk',31],['Online',22],['QR table',13]],'West End':[['Till',49],['Online',35],['QR table',9],['Kiosk',7]]};
let site='All sites',rg='Week';
segs('sites',sites,site,k=>{site=k;drawD()});
segs('rng',Object.keys(R),rg,k=>{rg=k;drawD()});
function drawD(){
  const r=R[rg],cc=r.v.map((v,i)=>Math.round(v*Math.min(.8,.56*shape[i])));
  const v=site==='All sites'?r.v:site==='City centre'?cc:r.v.map((x,i)=>x-cc[i]);
  const sum=v.reduce((a,b)=>a+b,0),av={'All sites':17.4,'City centre':16.2,'West End':19.1}[site],mx=Math.max(...v);
  $('kp').innerHTML=`<div><strong>${gbp(sum,0)}</strong>Sales</div><div><strong>${Math.round(sum/av).toLocaleString('en-GB')}</strong>Orders</div><div><strong>${gbp(av)}</strong>Average order</div>`;
  const c=$('chart');
  if(c.children.length!==v.length)c.innerHTML=v.map(()=>'<div class="col" tabindex="0" role="img"><b></b><i style="height:0"></i><span></span></div>').join('');
  c.offsetHeight;
  [...c.children].forEach((d,i)=>{
    const h=v[i]/mx*76;
    d.children[0].textContent=gbp(v[i],0);d.children[0].style.bottom=`calc(${h}% + 32px)`;
    d.children[1].style.height=h+'%';d.children[2].textContent=r.l[i];
    d.setAttribute('aria-label',r.l[i]+(r.sfx||'')+': '+gbp(v[i],0));
  });
  const ch=$('ch');
  if(!ch.children.length)ch.innerHTML=C[site].map(()=>'<div><p><span></span><span></span></p><u></u></div>').join('');
  [...ch.children].forEach((d,i)=>{
    const [x,p]=C[site][i],s=d.querySelectorAll('span');
    s[0].textContent=x;s[1].textContent=p+'%';d.style.setProperty('--w',p+'%');
  });
}
drawD();

/* ===== best sellers and dashboard questions ===== */
const share={'All sites':[.17,.15,.13,.08],'City centre':[.21,.13,.1,.09],'West End':[.12,.17,.18,.06]};
$('best').innerHTML=M.map(m=>`<div><span class="photo p-${m[0]}"></span><span>${m[1]}<em></em></span></div>`).join('');
function drawBest(){
  const n=+$('kp').children[1].firstChild.textContent.replace(/,/g,'');
  [...$('best').querySelectorAll('em')].forEach((e,i)=>e.textContent=Math.round(n*share[site][i]*1.3).toLocaleString('en-GB')+' sold');
}
drawBest();
$('sites').addEventListener('click',drawBest);$('rng').addEventListener('click',drawBest);
[['When were we busiest today?','All sites','Today'],['How did the City centre site do this week?','City centre','Week'],['Is West End selling more online?','West End','Month']].forEach(q=>{
  const b=document.createElement('button');b.textContent=q[0];
  b.onclick=()=>{
    [...$('sites').children].find(x=>x.textContent===q[1]).click();
    [...$('rng').children].find(x=>x.textContent===q[2]).click();
    document.querySelector('.dash').scrollIntoView({behavior:calm?'auto':'smooth',block:'center'});
  };
  $('qs').append(b);
});
}
if($('tgrid')){
/* till */
const T=[['House burger',9.5,'#ffb91a'],['Margherita',10,'#ffb91a'],['Butter chicken',11.5,'#ffb91a'],['Fries',3.5,'#1b7f47'],['Garlic naan',3,'#1b7f47'],['Side salad',4,'#1b7f47'],['Cola',2.5,'#2f6fde'],['Lager',5.2,'#2f6fde'],['Flat white',3.2,'#2f6fde']];
let bill={0:2,3:1,7:2},split=2;
T.forEach((t,i)=>{
  const b=document.createElement('button');b.style.setProperty('--c',t[2]);
  b.innerHTML=`${t[0]}<em>${gbp(t[1])}</em>`;
  b.onclick=()=>{bill[i]=(bill[i]||0)+1;drawB()};$('tgrid').append(b);
});
[1,2,3,4].forEach(n=>{
  const b=document.createElement('button');b.textContent=n===1?'Full':'÷'+n;
  b.setAttribute('aria-label',n===1?'Full bill':'Split '+n+' ways');b.setAttribute('aria-pressed',n===split);
  b.onclick=()=>{split=n;press($('spl'),b);drawB()};$('spl').append(b);
});
$('clr').onclick=()=>{bill={};drawB()};
function drawB(){
  const k=Object.keys(bill),p=k.reduce((s,i)=>s+Math.round(bill[i]*T[i][1]*100),0);
  $('bl').innerHTML=k.length?k.map(i=>`<li><span>${bill[i]} ${T[i][0]}</span><span>${gbp(bill[i]*T[i][1])}</span></li>`).join(''):'<li class="mute">Tap an item to start</li>';
  $('bt').textContent=gbp(p/100);
  const lo=Math.floor(p/split),x=p%split;
  $('each').textContent=!p?'Nothing to pay yet':split===1?'Take '+gbp(p/100):x?`${x} × ${gbp((lo+1)/100)}, ${split-x} × ${gbp(lo/100)}`:`${split} × ${gbp(lo/100)}`;
}
drawB();
}
if($('brand')){
/* online ordering branding */
$('rn').oninput=e=>$('pname').textContent=e.target.value.trim()||'Your Restaurant';
const paint=c=>{$('brand').style.setProperty('--b',c[1]);$('brand').style.setProperty('--bt',c[2])};
const cols=[['Chilli','#d23b28','#fff'],['Forest','#1b6b45','#fff'],['Navy','#1f3c88','#fff'],['Plum','#74305f','#fff'],['Saffron','#ffb91a','#131313']];
cols.forEach((c,i)=>{
  const b=document.createElement('button');b.style.setProperty('--s',c[1]);
  b.setAttribute('aria-label',c[0]);b.setAttribute('aria-pressed',!i);
  b.onclick=()=>{press($('sw'),b);paint(c)};$('sw').append(b);
});
paint(cols[0]);
const F={Curry:['curry',['Butter chicken',11.5],['Lamb rogan josh',12.5]],Pizza:['pizza',['Margherita',10],['Four cheese',11.5]],Burgers:['burger',['House burger',9.5],['Double cheese',11.5]],Sushi:['sushi',['Salmon maki',8.5],['Tuna roll',9]]};
const food=k=>{
  const f=F[k];$('pbig').className='photo big p-'+f[0];
  $('plist').innerHTML=f.slice(1).map(x=>`<div class="pi"><span class="photo p-${f[0]}"></span><span>${x[0]}<em>${gbp(x[1])}</em></span><i>+</i></div>`).join('');
};
Object.keys(F).forEach((k,i)=>{
  const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-pressed',!i);
  b.onclick=()=>{press($('fd'),b);food(k)};$('fd').append(b);
});
food('Curry');
}
if($('kf')){
/* ===== kiosk flow ===== */
let K={s:0,how:'',i:0,x:[]},kn=52;
const X=[['Fries',3.5],['Cola',2.5],['Side salad',4]];
const kt=()=>M[K.i][2]+K.x.reduce((s,j)=>s+X[j][1],0);
function kf(){
  const e=$('kf');
  if(K.s===0)e.innerHTML='<div class="kf"><div class="photo hero-ph p-burger"></div><h3>Hungry? Start here.</h3><div class="kopt"><button data-h="Eat in">Eat in</button><button data-h="Take away">Take away</button></div></div>';
  if(K.s===1)e.innerHTML=`<div class="kf"><button class="kback">Back</button><h3>Pick your main</h3><div class="kopt pics">${M.map((m,i)=>`<button data-i="${i}"><span class="photo p-${m[0]}"></span><span>${m[1]}<br>${gbp(m[2])}</span></button>`).join('')}</div></div>`;
  if(K.s===2)e.innerHTML=`<div class="kf"><button class="kback">Back</button><h3>Anything with your ${M[K.i][1].toLowerCase()}?</h3>${X.map((x,j)=>`<button class="krow" data-x="${j}" aria-pressed="${K.x.includes(j)}"><span>${x[0]}</span><span>+${gbp(x[1])}</span></button>`).join('')}<button class="go"><span>Review order</span><span>${gbp(kt())}</span></button></div>`;
  if(K.s===3)e.innerHTML=`<div class="kf"><button class="kback">Back</button><h3>Your order</h3><p class="mute">${K.how}</p><div class="krow"><span>${M[K.i][1]}</span><span>${gbp(M[K.i][2])}</span></div>${K.x.map(j=>`<div class="krow"><span>${X[j][0]}</span><span>${gbp(X[j][1])}</span></div>`).join('')}<button class="go"><span>Pay by card</span><span>${gbp(kt())}</span></button></div>`;
  if(K.s===4)e.innerHTML=`<div class="kf end2"><span>Order number</span><strong>${kn}</strong><p>Thanks. The kitchen has it.</p><button class="go c" style="margin-top:26px">Start again</button></div>`;
}
$('kf').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.h){K.how=b.dataset.h;K.s=1}
  else if(b.dataset.i){K.i=+b.dataset.i;K.x=[];K.s=2}
  else if(b.dataset.x){const j=+b.dataset.x;K.x=K.x.includes(j)?K.x.filter(v=>v!==j):[...K.x,j]}
  else if(b.className==='kback')K.s--;
  else if(K.s===4){K={s:0,how:'',i:0,x:[]};kn++}
  else K.s++;
  kf();
};
kf();
}
if($('btix')){
/* ===== kitchen board ===== */
const ST=['All','Grill','Curry','Cold'];
let st='All',bn=65,bi=0;
const mk=(n,src,t,it)=>({n,src,t,it:it.map(x=>({q:x[0],s:x[1],d:false}))});
let bd=[mk(61,'Table 4',548,[['2 House burger','Grill'],['1 Side salad','Cold']]),mk(62,'Online, delivery',311,[['1 Butter chicken','Curry'],['1 Lamb rogan josh','Curry']]),mk(63,'Kiosk, take away',142,[['1 House burger','Grill'],['1 Salmon maki','Cold']]),mk(64,'QR, table 9',36,[['2 Butter chicken','Curry'],['1 Salmon maki','Cold']])];
const pool=[['Kiosk, eat in',[['1 House burger','Grill'],['1 Side salad','Cold']]],['Online, collection',[['2 Butter chicken','Curry']]],['Table 11',[['1 Salmon maki','Cold'],['2 House burger','Grill']]]];
const bc=t=>t.t<180?'g':t.t<480?'y':'r';
function drawBoard(newest){
  const list=bd.filter(t=>st==='All'||t.it.some(i=>i.s===st)).slice(0,8);
  $('btix').innerHTML=list.map(t=>`<div class="bt ${bc(t)} ${t.n===newest?'in':''}" data-n="${t.n}"><div class="tkh"><span>${t.n}</span><span class="c">${clock(t.t)}</span></div><small>${t.src}</small>${t.it.map((i,k)=>st==='All'||i.s===st?`<button class="it" data-k="${k}" aria-pressed="${i.d}">${i.q}</button>`:'').join('')}<button class="rd" ${t.it.every(i=>i.d)?'':'disabled'}>${t.it.every(i=>i.d)?'Send order':t.it.filter(i=>!i.d).length+' to cook'}</button></div>`).join('')||'<div class="empty">Nothing waiting here.</div>';
}
$('btix').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const t=bd.find(x=>x.n===+b.closest('.bt').dataset.n);
  if(b.dataset.k)t.it[b.dataset.k].d=!t.it[b.dataset.k].d;else bd=bd.filter(x=>x!==t);
  drawBoard();
};
segs('stn',ST,st,k=>{st=k;drawBoard()});
$('newt').onclick=()=>{const p=pool[bi++%3];if(bd.length>7)bd.shift();bd.push(mk(bn,p[0],0,p[1]));drawBoard(bn++)};
setInterval(()=>{if(document.hidden)return;bd.forEach(t=>t.t++);document.querySelectorAll('#btix .bt').forEach(d=>{const t=bd.find(x=>x.n===+d.dataset.n);d.querySelector('.c').textContent=clock(t.t);d.classList.remove('g','y','r');d.classList.add(bc(t))})},1000);
drawBoard();
}
if($('qr')){
/* ===== QR phone ===== */
let qc=[0,0,0],qt=0,qp=0;
const Q=[['curry','Butter chicken',11.5],['sushi','Salmon maki',8.5],['burger','House burger',9.5]];
function drawQ(){
  const s=qc.reduce((a,q,i)=>a+q*Q[i][2],0);
  $('qr').innerHTML=`<div class="qh">Table 12<small>Tap a dish to add it</small></div>${Q.map((m,i)=>`<button class="pi" data-q="${i}"><span class="photo p-${m[0]}"></span><span>${m[1]}<em>${gbp(m[2])}</em></span><i>${qc[i]||'+'}</i></button>`).join('')}<p class="tab" role="status">${qp?'Paid. Thanks for coming.':qt?`Sent to the kitchen. Tab so far: ${gbp(qt)}`:''}</p>${s?`<button class="qb" data-a="o"><span>Order</span><span>${gbp(s)}</span></button>`:qt?`<button class="qb" data-a="p"><span>Pay the tab</span><span>${gbp(qt)}</span></button>`:'<button class="qb" disabled>Nothing added yet</button>'}`;
}
$('qr').onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.q){qc[b.dataset.q]++;qp=0}
  else if(b.dataset.a==='o'){qt+=qc.reduce((a,q,i)=>a+q*Q[i][2],0);qc=[0,0,0]}
  else{qt=0;qp=1}
  drawQ();
};
drawQ();
}
if($('sl')){
/* ===== ordering cost calculator (example figures) ===== */
const V={o:30,a:20,c:10,f:150};
[['o','Online orders a week',10,500,10,v=>v],['a','Average order',8,50,1,v=>'£'+v],['c','Commission rate',1,30,1,v=>v+'%'],['f','Fixed monthly fee',20,500,10,v=>'£'+v]].forEach(([k,l,mn,mx,sp,f])=>{
  const d=document.createElement('label');
  d.innerHTML=`<span>${l}<output>${f(V[k])}</output></span><input type="range" min="${mn}" max="${mx}" step="${sp}" value="${V[k]}">`;
  d.lastChild.oninput=e=>{V[k]=+e.target.value;d.querySelector('output').textContent=f(V[k]);drawC()};
  $('sl').append(d);
});
function drawC(){
  const com=V.o*52/12*V.a*V.c/100,fix=V.f,m=Math.max(com,fix),even=Math.ceil(fix/(52/12*V.a*V.c/100)),d=Math.round(Math.abs(com-fix));
  $('c1').textContent=gbp(fix,0)+' a month';$('c2').textContent=gbp(com,0)+' a month';
  $('b1').style.width=fix/m*100+'%';$('b2').style.width=com/m*100+'%';
  $('cv').textContent=(d<1?'They cost about the same here.':com>fix?`Commission-free costs ${gbp(d,0)} less a month here.`:`Commission costs ${gbp(d,0)} less a month here.`)+` The switch-over point is about ${even} orders a week.`;
}
drawC();
}
if($('opts')){
/* ===== integrations picker ===== */
const A=[['SambaPOS','Keep it, and add to it','We work with SambaPOS. Tell us which version you’re on and what you’d like to add, and we’ll confirm what connects.','Ask about SambaPOS'],['Yabi POS','Keep it, and add to it','We work with Yabi POS. Tell us how you use it today and we’ll confirm what connects.','Ask about Yabi POS'],['Another till','Let’s have a look','We’ll check whether it can connect. If it can’t, we’ll say so, and show you what moving to our EPOS would involve.','Ask about your till'],['No till yet','Start with our EPOS','Choose cloud on a subscription, or on your premises for a single payment. Add a kiosk, kitchen screen or website when you’re ready.','See our EPOS','epos-solutions']];
const ans=a=>$('ans').innerHTML=`<h3>${a[1]}</h3><p>${a[2]}</p><a class="btn k" href="${a[4]||'contact'}">${a[3]}</a>`;
A.forEach((a,i)=>{const b=document.createElement('button');b.textContent=a[0];b.setAttribute('aria-pressed',!i);b.onclick=()=>{press($('opts'),b);ans(a)};$('opts').append(b)});
ans(A[0]);
}
})();
