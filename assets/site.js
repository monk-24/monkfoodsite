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

if($('hd')){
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
if(document.body.dataset.page!=='demo'&&$('hd')){
  const b=document.createElement('div');b.className='mbar2';
  b.innerHTML='<a class="btn o" href="tel:07767935049">Call us</a><a class="btn k" href="'+base+'contact">Book a demo</a>';
  document.body.append(b);
}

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
const AI=["<svg viewBox=\"0 0 320 240\" role=\"img\" aria-label=\"Till, card machine and receipt printer on a counter\"><rect x=\"12\" y=\"214\" width=\"296\" height=\"4\" rx=\"2\" fill=\"#e3e5e9\" /><rect x=\"20\" y=\"150\" width=\"280\" height=\"10\" rx=\"4\" fill=\"#2b2d33\" /><rect x=\"30\" y=\"160\" width=\"260\" height=\"54\" rx=\"0\" fill=\"#ffb91a\" /><rect x=\"30\" y=\"160\" width=\"260\" height=\"7\" rx=\"0\" fill=\"#eda300\" /><g transform=\"translate(150 111) scale(1.02)\"><path d=\"M-17 0L-24 34H24L17 0Z\" fill=\"#2b2d33\" /><rect x=\"-36\" y=\"32\" width=\"72\" height=\"8\" rx=\"4\" fill=\"#131313\" /><rect x=\"-62\" y=\"-78\" width=\"124\" height=\"82\" rx=\"9\" fill=\"#131313\" /><rect x=\"-56\" y=\"-72\" width=\"112\" height=\"70\" rx=\"4\" fill=\"#ffffff\" /><rect x=\"-51\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-29\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-7\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-51\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-29\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-7\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-51\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"-29\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"-7\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"17\" y=\"-66\" width=\"34\" height=\"4\" rx=\"2\" fill=\"#131313\" /><rect x=\"17\" y=\"-57\" width=\"26\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-50\" width=\"30\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-43\" width=\"22\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-22\" width=\"34\" height=\"15\" rx=\"4\" fill=\"#131313\" /><path fill=\"#ffb91a\" transform=\"translate(25 -19.5) scale(0.0257)\" d=\"M13 143V19H38L81 82 124 19H149V143H121V70L91 112H71L41 70V143ZM210.5 81a65.5 65.5 0 1 0 131.0 0a65.5 65.5 0 1 0 -131.0 0zM238.5 81a37.5 37.5 0 1 1 75.0 0a37.5 37.5 0 1 1 -75.0 0zM402 143V19H427L481 92V19H509V143H485L430 69V143ZM577 143V19H605V67H618C634 67 639 53 650 19H681L668 57C664 70 660 77 653 82L685 143H653L626 93H605V143ZM83 365V258H150V280H108V307H146V329H108V365ZM195.5 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM220.0 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM355 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM379.5 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM519 258H567C600 258 618 281 618 311.5C618 342 600 365 567 365H519ZM543 280V343H566C584 343 593 331 593 311.5C593 292 584 280 566 280Z\"/></g><g transform=\"translate(250 150) scale(0.86)\"><rect x=\"-20\" y=\"-66\" width=\"40\" height=\"40\" rx=\"2\" fill=\"#ffffff\" stroke=\"#e3e5e9\" stroke-width=\"2\"/><path fill=\"#131313\" transform=\"translate(-10 -60) scale(0.0286)\" d=\"M13 143V19H38L81 82 124 19H149V143H121V70L91 112H71L41 70V143ZM210.5 81a65.5 65.5 0 1 0 131.0 0a65.5 65.5 0 1 0 -131.0 0zM238.5 81a37.5 37.5 0 1 1 75.0 0a37.5 37.5 0 1 1 -75.0 0zM402 143V19H427L481 92V19H509V143H485L430 69V143ZM577 143V19H605V67H618C634 67 639 53 650 19H681L668 57C664 70 660 77 653 82L685 143H653L626 93H605V143ZM83 365V258H150V280H108V307H146V329H108V365ZM195.5 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM220.0 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM355 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM379.5 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM519 258H567C600 258 618 281 618 311.5C618 342 600 365 567 365H519ZM543 280V343H566C584 343 593 331 593 311.5C593 292 584 280 566 280Z\"/><rect x=\"-14\" y=\"-44\" width=\"28\" height=\"3\" rx=\"0\" fill=\"#9a9ea6\" /><rect x=\"-14\" y=\"-38\" width=\"20\" height=\"3\" rx=\"0\" fill=\"#9a9ea6\" /><rect x=\"-34\" y=\"-32\" width=\"68\" height=\"32\" rx=\"7\" fill=\"#2b2d33\" /><rect x=\"-26\" y=\"-32\" width=\"52\" height=\"6\" rx=\"3\" fill=\"#131313\" /><circle cx=\"24\" cy=\"-10\" r=\"3\" fill=\"#57b981\" /></g><g transform=\"translate(72 150) scale(0.72)\"><rect x=\"-20\" y=\"-58\" width=\"40\" height=\"58\" rx=\"8\" fill=\"#2b2d33\" /><rect x=\"-14\" y=\"-52\" width=\"28\" height=\"20\" rx=\"3\" fill=\"#ffffff\" /><path d=\"M-6 -42l4 4 8 -8\" fill=\"none\" stroke=\"#1b7f47\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><rect x=\"-13\" y=\"-26\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-3\" y=\"-26\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"7\" y=\"-26\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-13\" y=\"-18\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-3\" y=\"-18\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"7\" y=\"-18\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-13\" y=\"-10\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-3\" y=\"-10\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"7\" y=\"-10\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /></g></svg>", "<svg viewBox=\"0 0 320 240\" role=\"img\" aria-label=\"Till, card machine and receipt printer on a counter\"><rect x=\"12\" y=\"214\" width=\"296\" height=\"4\" rx=\"2\" fill=\"#e3e5e9\" /><rect x=\"20\" y=\"150\" width=\"280\" height=\"10\" rx=\"4\" fill=\"#2b2d33\" /><rect x=\"30\" y=\"160\" width=\"260\" height=\"54\" rx=\"0\" fill=\"#ffb91a\" /><rect x=\"30\" y=\"160\" width=\"260\" height=\"7\" rx=\"0\" fill=\"#eda300\" /><g transform=\"translate(150 111) scale(1.02)\"><path d=\"M-17 0L-24 34H24L17 0Z\" fill=\"#2b2d33\" /><rect x=\"-36\" y=\"32\" width=\"72\" height=\"8\" rx=\"4\" fill=\"#131313\" /><rect x=\"-62\" y=\"-78\" width=\"124\" height=\"82\" rx=\"9\" fill=\"#131313\" /><rect x=\"-56\" y=\"-72\" width=\"112\" height=\"70\" rx=\"4\" fill=\"#ffffff\" /><rect x=\"-51\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-29\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-7\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-51\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-29\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-7\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-51\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"-29\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"-7\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"17\" y=\"-66\" width=\"34\" height=\"4\" rx=\"2\" fill=\"#131313\" /><rect x=\"17\" y=\"-57\" width=\"26\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-50\" width=\"30\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-43\" width=\"22\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-22\" width=\"34\" height=\"15\" rx=\"4\" fill=\"#131313\" /><path fill=\"#ffb91a\" transform=\"translate(25 -19.5) scale(0.0257)\" d=\"M13 143V19H38L81 82 124 19H149V143H121V70L91 112H71L41 70V143ZM210.5 81a65.5 65.5 0 1 0 131.0 0a65.5 65.5 0 1 0 -131.0 0zM238.5 81a37.5 37.5 0 1 1 75.0 0a37.5 37.5 0 1 1 -75.0 0zM402 143V19H427L481 92V19H509V143H485L430 69V143ZM577 143V19H605V67H618C634 67 639 53 650 19H681L668 57C664 70 660 77 653 82L685 143H653L626 93H605V143ZM83 365V258H150V280H108V307H146V329H108V365ZM195.5 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM220.0 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM355 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM379.5 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM519 258H567C600 258 618 281 618 311.5C618 342 600 365 567 365H519ZM543 280V343H566C584 343 593 331 593 311.5C593 292 584 280 566 280Z\"/></g><g transform=\"translate(250 150) scale(0.86)\"><rect x=\"-20\" y=\"-66\" width=\"40\" height=\"40\" rx=\"2\" fill=\"#ffffff\" stroke=\"#e3e5e9\" stroke-width=\"2\"/><path fill=\"#131313\" transform=\"translate(-10 -60) scale(0.0286)\" d=\"M13 143V19H38L81 82 124 19H149V143H121V70L91 112H71L41 70V143ZM210.5 81a65.5 65.5 0 1 0 131.0 0a65.5 65.5 0 1 0 -131.0 0zM238.5 81a37.5 37.5 0 1 1 75.0 0a37.5 37.5 0 1 1 -75.0 0zM402 143V19H427L481 92V19H509V143H485L430 69V143ZM577 143V19H605V67H618C634 67 639 53 650 19H681L668 57C664 70 660 77 653 82L685 143H653L626 93H605V143ZM83 365V258H150V280H108V307H146V329H108V365ZM195.5 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM220.0 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM355 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM379.5 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM519 258H567C600 258 618 281 618 311.5C618 342 600 365 567 365H519ZM543 280V343H566C584 343 593 331 593 311.5C593 292 584 280 566 280Z\"/><rect x=\"-14\" y=\"-44\" width=\"28\" height=\"3\" rx=\"0\" fill=\"#9a9ea6\" /><rect x=\"-14\" y=\"-38\" width=\"20\" height=\"3\" rx=\"0\" fill=\"#9a9ea6\" /><rect x=\"-34\" y=\"-32\" width=\"68\" height=\"32\" rx=\"7\" fill=\"#2b2d33\" /><rect x=\"-26\" y=\"-32\" width=\"52\" height=\"6\" rx=\"3\" fill=\"#131313\" /><circle cx=\"24\" cy=\"-10\" r=\"3\" fill=\"#57b981\" /></g><g transform=\"translate(72 150) scale(0.72)\"><rect x=\"-20\" y=\"-58\" width=\"40\" height=\"58\" rx=\"8\" fill=\"#2b2d33\" /><rect x=\"-14\" y=\"-52\" width=\"28\" height=\"20\" rx=\"3\" fill=\"#ffffff\" /><path d=\"M-6 -42l4 4 8 -8\" fill=\"none\" stroke=\"#1b7f47\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><rect x=\"-13\" y=\"-26\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-3\" y=\"-26\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"7\" y=\"-26\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-13\" y=\"-18\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-3\" y=\"-18\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"7\" y=\"-18\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-13\" y=\"-10\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"-3\" y=\"-10\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /><rect x=\"7\" y=\"-10\" width=\"6\" height=\"5\" rx=\"1.5\" fill=\"#9a9ea6\" /></g></svg>", "<svg viewBox=\"0 0 320 240\" role=\"img\" aria-label=\"Monk Food visiting a restaurant with a clipboard\"><rect x=\"12\" y=\"218\" width=\"296\" height=\"4\" rx=\"2\" fill=\"#e3e5e9\" /><g transform=\"translate(206 218) scale(0.94)\"><rect x=\"-94\" y=\"-120\" width=\"188\" height=\"120\" rx=\"0\" fill=\"#ffffff\" /><rect x=\"-94\" y=\"-120\" width=\"188\" height=\"120\" rx=\"0\" fill=\"none\" stroke=\"#131313\" stroke-width=\"5\"/><rect x=\"-104\" y=\"-156\" width=\"208\" height=\"38\" rx=\"5\" fill=\"#131313\" /><path fill=\"#ffb91a\" transform=\"translate(-26 -152) scale(0.0743)\" d=\"M13 143V19H38L81 82 124 19H149V143H121V70L91 112H71L41 70V143ZM210.5 81a65.5 65.5 0 1 0 131.0 0a65.5 65.5 0 1 0 -131.0 0zM238.5 81a37.5 37.5 0 1 1 75.0 0a37.5 37.5 0 1 1 -75.0 0zM402 143V19H427L481 92V19H509V143H485L430 69V143ZM577 143V19H605V67H618C634 67 639 53 650 19H681L668 57C664 70 660 77 653 82L685 143H653L626 93H605V143ZM83 365V258H150V280H108V307H146V329H108V365ZM195.5 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM220.0 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM355 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM379.5 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM519 258H567C600 258 618 281 618 311.5C618 342 600 365 567 365H519ZM543 280V343H566C584 343 593 331 593 311.5C593 292 584 280 566 280Z\"/><path d=\"M-104 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffb91a\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M-78 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M-52 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffb91a\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M-26 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M0 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffb91a\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M26 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M52 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffb91a\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M78 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><rect x=\"-78\" y=\"-74\" width=\"92\" height=\"54\" rx=\"4\" fill=\"#ffe9b8\" stroke=\"#131313\" stroke-width=\"4\"/><rect x=\"34\" y=\"-80\" width=\"42\" height=\"80\" rx=\"4\" fill=\"#131313\" /><rect x=\"40\" y=\"-73\" width=\"30\" height=\"42\" rx=\"3\" fill=\"#ffe9b8\" /><circle cx=\"66\" cy=\"-24\" r=\"2.6\" fill=\"#ffb91a\" /><g transform=\"translate(-32 -37) scale(0.36)\"><path d=\"M-17 0L-24 34H24L17 0Z\" fill=\"#2b2d33\" /><rect x=\"-36\" y=\"32\" width=\"72\" height=\"8\" rx=\"4\" fill=\"#131313\" /><rect x=\"-62\" y=\"-78\" width=\"124\" height=\"82\" rx=\"9\" fill=\"#131313\" /><rect x=\"-56\" y=\"-72\" width=\"112\" height=\"70\" rx=\"4\" fill=\"#ffffff\" /><rect x=\"-51\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-29\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-7\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-51\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-29\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-7\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-51\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"-29\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"-7\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"17\" y=\"-66\" width=\"34\" height=\"4\" rx=\"2\" fill=\"#131313\" /><rect x=\"17\" y=\"-57\" width=\"26\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-50\" width=\"30\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-43\" width=\"22\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-22\" width=\"34\" height=\"15\" rx=\"4\" fill=\"#131313\" /><path fill=\"#ffb91a\" transform=\"translate(25 -19.5) scale(0.0257)\" d=\"M13 143V19H38L81 82 124 19H149V143H121V70L91 112H71L41 70V143ZM210.5 81a65.5 65.5 0 1 0 131.0 0a65.5 65.5 0 1 0 -131.0 0zM238.5 81a37.5 37.5 0 1 1 75.0 0a37.5 37.5 0 1 1 -75.0 0zM402 143V19H427L481 92V19H509V143H485L430 69V143ZM577 143V19H605V67H618C634 67 639 53 650 19H681L668 57C664 70 660 77 653 82L685 143H653L626 93H605V143ZM83 365V258H150V280H108V307H146V329H108V365ZM195.5 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM220.0 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM355 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM379.5 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM519 258H567C600 258 618 281 618 311.5C618 342 600 365 567 365H519ZM543 280V343H566C584 343 593 331 593 311.5C593 292 584 280 566 280Z\"/></g></g><g transform=\"translate(68 218) scale(0.92)\"><path d=\"M-11 -78L-12 -7\" fill=\"none\" stroke=\"#2b2d33\" stroke-width=\"19\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M11 -78L12 -7\" fill=\"none\" stroke=\"#2b2d33\" stroke-width=\"19\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-13 -4h-8\" fill=\"none\" stroke=\"#131313\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M13 -4h8\" fill=\"none\" stroke=\"#131313\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M-24 -128L-36 -100 -14 -94\" fill=\"none\" stroke=\"#ffb91a\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><circle cx=\"-14.0\" cy=\"-94.0\" r=\"7.5\" fill=\"#8d5a3b\" /><path d=\"M-27 -70V-122C-27 -137 -17 -144 0 -144S27 -137 27 -122V-70Q27 -66 22 -66H-22Q-27 -66 -27 -70Z\" fill=\"#ffb91a\" /><rect x=\"-7\" y=\"-156\" width=\"14\" height=\"18\" rx=\"6\" fill=\"#8d5a3b\" /><circle cx=\"0\" cy=\"-170\" r=\"18.5\" fill=\"#8d5a3b\" /><path d=\"M-19 -170C-23 -197 20 -199 19 -172C13 -174 9 -179 6 -182C-2 -176 -12 -176 -19 -170Z\" fill=\"#131313\" /><circle cx=\"-3\" cy=\"-169\" r=\"2\" fill=\"#131313\" /><circle cx=\"8\" cy=\"-169\" r=\"2\" fill=\"#131313\" /><path d=\"M-2 -161q5 5 9 0\" fill=\"none\" stroke=\"#131313\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M24 -128L34 -104 10 -92\" fill=\"none\" stroke=\"#ffb91a\" stroke-width=\"14\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><circle cx=\"10.0\" cy=\"-92.0\" r=\"7.5\" fill=\"#8d5a3b\" /></g><rect x=\"50\" y=\"118\" width=\"34\" height=\"42\" rx=\"4\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><rect x=\"56\" y=\"127\" width=\"22\" height=\"3.5\" rx=\"0\" fill=\"#131313\" /><rect x=\"56\" y=\"135\" width=\"16\" height=\"3.5\" rx=\"0\" fill=\"#9a9ea6\" /><rect x=\"56\" y=\"143\" width=\"20\" height=\"3.5\" rx=\"0\" fill=\"#9a9ea6\" /></svg>", "<svg viewBox=\"0 0 320 240\" role=\"img\" aria-label=\"Restaurant shopfront\"><rect x=\"12\" y=\"218\" width=\"296\" height=\"4\" rx=\"2\" fill=\"#e3e5e9\" /><g transform=\"translate(160 218) scale(1.12)\"><rect x=\"-94\" y=\"-120\" width=\"188\" height=\"120\" rx=\"0\" fill=\"#ffffff\" /><rect x=\"-94\" y=\"-120\" width=\"188\" height=\"120\" rx=\"0\" fill=\"none\" stroke=\"#131313\" stroke-width=\"5\"/><rect x=\"-104\" y=\"-156\" width=\"208\" height=\"38\" rx=\"5\" fill=\"#131313\" /><path fill=\"#ffb91a\" transform=\"translate(-26 -152) scale(0.0743)\" d=\"M13 143V19H38L81 82 124 19H149V143H121V70L91 112H71L41 70V143ZM210.5 81a65.5 65.5 0 1 0 131.0 0a65.5 65.5 0 1 0 -131.0 0zM238.5 81a37.5 37.5 0 1 1 75.0 0a37.5 37.5 0 1 1 -75.0 0zM402 143V19H427L481 92V19H509V143H485L430 69V143ZM577 143V19H605V67H618C634 67 639 53 650 19H681L668 57C664 70 660 77 653 82L685 143H653L626 93H605V143ZM83 365V258H150V280H108V307H146V329H108V365ZM195.5 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM220.0 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM355 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM379.5 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM519 258H567C600 258 618 281 618 311.5C618 342 600 365 567 365H519ZM543 280V343H566C584 343 593 331 593 311.5C593 292 584 280 566 280Z\"/><path d=\"M-104 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffb91a\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M-78 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M-52 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffb91a\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M-26 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M0 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffb91a\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M26 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M52 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffb91a\" stroke=\"#131313\" stroke-width=\"3\"/><path d=\"M78 -118h26v18a13 13 0 0 1 -26 0z\" fill=\"#ffffff\" stroke=\"#131313\" stroke-width=\"3\"/><rect x=\"-78\" y=\"-74\" width=\"92\" height=\"54\" rx=\"4\" fill=\"#ffe9b8\" stroke=\"#131313\" stroke-width=\"4\"/><rect x=\"34\" y=\"-80\" width=\"42\" height=\"80\" rx=\"4\" fill=\"#131313\" /><rect x=\"40\" y=\"-73\" width=\"30\" height=\"42\" rx=\"3\" fill=\"#ffe9b8\" /><circle cx=\"66\" cy=\"-24\" r=\"2.6\" fill=\"#ffb91a\" /><g transform=\"translate(-32 -37) scale(0.36)\"><path d=\"M-17 0L-24 34H24L17 0Z\" fill=\"#2b2d33\" /><rect x=\"-36\" y=\"32\" width=\"72\" height=\"8\" rx=\"4\" fill=\"#131313\" /><rect x=\"-62\" y=\"-78\" width=\"124\" height=\"82\" rx=\"9\" fill=\"#131313\" /><rect x=\"-56\" y=\"-72\" width=\"112\" height=\"70\" rx=\"4\" fill=\"#ffffff\" /><rect x=\"-51\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-29\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-7\" y=\"-66\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#ffb91a\" /><rect x=\"-51\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-29\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-7\" y=\"-46\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#57b981\" /><rect x=\"-51\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"-29\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"-7\" y=\"-26\" width=\"18\" height=\"16\" rx=\"3\" fill=\"#e3e5e9\" /><rect x=\"17\" y=\"-66\" width=\"34\" height=\"4\" rx=\"2\" fill=\"#131313\" /><rect x=\"17\" y=\"-57\" width=\"26\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-50\" width=\"30\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-43\" width=\"22\" height=\"3.5\" rx=\"2\" fill=\"#9a9ea6\" /><rect x=\"17\" y=\"-22\" width=\"34\" height=\"15\" rx=\"4\" fill=\"#131313\" /><path fill=\"#ffb91a\" transform=\"translate(25 -19.5) scale(0.0257)\" d=\"M13 143V19H38L81 82 124 19H149V143H121V70L91 112H71L41 70V143ZM210.5 81a65.5 65.5 0 1 0 131.0 0a65.5 65.5 0 1 0 -131.0 0zM238.5 81a37.5 37.5 0 1 1 75.0 0a37.5 37.5 0 1 1 -75.0 0zM402 143V19H427L481 92V19H509V143H485L430 69V143ZM577 143V19H605V67H618C634 67 639 53 650 19H681L668 57C664 70 660 77 653 82L685 143H653L626 93H605V143ZM83 365V258H150V280H108V307H146V329H108V365ZM195.5 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM220.0 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM355 311.5a56 56 0 1 0 112 0a56 56 0 1 0 -112 0zM379.5 311.5a31.5 31.5 0 1 1 63.0 0a31.5 31.5 0 1 1 -63.0 0zM519 258H567C600 258 618 281 618 311.5C618 342 600 365 567 365H519ZM543 280V343H566C584 343 593 331 593 311.5C593 292 584 280 566 280Z\"/></g></g></svg>"];
/* ===== integrations picker ===== */
const A=[['SambaPOS','Keep it, and add to it','We work with SambaPOS. Tell us which version you’re on and what you’d like to add, and we’ll confirm what connects.','Ask about SambaPOS'],['Yabi POS','Keep it, and add to it','We work with Yabi POS. Tell us how you use it today and we’ll confirm what connects.','Ask about Yabi POS'],['Another till','Let’s have a look','We’ll check whether it can connect. If it can’t, we’ll say so, and show you what moving to our EPOS would involve.','Ask about your till'],['No till yet','Start with our EPOS','Choose cloud on a subscription, or on your premises for a single payment. Add a kiosk, kitchen screen or website when you’re ready.','See our EPOS','epos-solutions']];
const ans=a=>$('ans').innerHTML=`<div><h3>${a[1]}</h3><p>${a[2]}</p><a class="btn k" href="${a[4]||'contact'}">${a[3]}</a></div>`+AI[A.indexOf(a)];
A.forEach((a,i)=>{const b=document.createElement('button');b.textContent=a[0];b.setAttribute('aria-pressed',!i);b.onclick=()=>{press($('opts'),b);ans(a)};$('opts').append(b)});
ans(A[0]);
}

/* the order moves along each journey while it is on screen */
document.querySelectorAll('[data-journey]').forEach(j=>{
  const li=[...j.children];let i=-1,t;
  const txt=()=>j.style.setProperty('--txt',Math.max(...li.map(l=>l.offsetHeight-l.firstElementChild.offsetHeight))+'px');
  const set=n=>{i=n;li.forEach((l,k)=>{l.classList.toggle('at',k===i);l.classList.toggle('done',k<i)})};
  txt();addEventListener('resize',txt);
  if(calm||!('IntersectionObserver' in window)){li.forEach(l=>l.classList.add('done'));return}
  new IntersectionObserver(e=>{clearInterval(t);if(e[0].isIntersecting){if(i<0)set(0);t=setInterval(()=>set((i+1)%li.length),1900)}},{threshold:.25}).observe(j);
});

/* QR menu, on the QR page and on the demo table */
if($('qr')){
  const Q=[['burger','House burger',9.5],['curry','Butter chicken',11.5],['pizza','Margherita',10],['sushi','Salmon maki',8.5]];
  let n=[0,0,0,0],tab=0,step=0,msg='Welcome. Tap a dish to add it.';
  const sum=()=>n.reduce((a,q,i)=>a+q*Q[i][2],0);
  $('qr').innerHTML='<div class="qtop"><svg class="lg"><use href="#mf"/></svg><span>Table 12</span></div><div class="qst"><i></i><i></i><i></i><i></i></div><p class="qmsg" role="status"></p><div class="qlist">'+Q.map((m,i)=>`<button class="pi" data-q="${i}"><span class="photo p-${m[0]}"></span><span>${m[1]}<em>${gbp(m[2])}</em></span><i></i></button>`).join('')+'</div><button class="qb"></button>';
  const box=$('qr'),b=box.querySelector('.qb');let timers=[];
  const draw=()=>{
    const s=sum();
    box.querySelector('.qmsg').textContent=msg;
    box.querySelectorAll('.qst i').forEach((x,i)=>x.classList.toggle('on',i<step));
    box.querySelectorAll('.pi i').forEach((x,i)=>x.textContent=n[i]||'+');
    b.disabled=!s&&!tab;
    b.innerHTML=s?`<span>Send to kitchen</span><span>${gbp(s)}</span>`:tab?`<span>Pay the bill</span><span>${gbp(tab)}</span>`:'Nothing added yet';
  };
  box.onclick=e=>{
    const t=e.target.closest('button');if(!t||t.disabled)return;
    if(t.dataset.q){if(step===4)step=0;n[t.dataset.q]++;if(!tab)step=Math.max(step,1);msg='Add more, or send it to the kitchen.'}
    else if(sum()){
      tab+=sum();n=[0,0,0,0];step=2;msg='Sent. The kitchen has it, for table 12.';
      timers.forEach(clearTimeout);timers=[setTimeout(()=>{step=3;msg='Your food is on its way over.';draw()},3200)];
    }else{timers.forEach(clearTimeout);tab=0;step=4;msg='Paid. Thanks for coming in!'}
    draw();
  };
  draw();
}

/* floor plan */
if($('fl')){
  const S={free:['Free','#8a8e96'],menu:['Looking at the menu','#2f6fde'],cook:['In the kitchen','#ffb91a','#131313'],eat:['Eating','#1b7f47'],pay:['Ready to pay','#d23b28']};
  const F=[[1,'eat','2 House burger, 2 Cola','£24.00'],[2,'free'],[3,'cook','1 Margherita, 1 Salmon maki','£18.50'],[4,'menu'],[5,'eat','3 Butter chicken','£34.50'],[6,'pay','1 House burger, 1 Lager','£14.70'],[7,'free'],[8,'cook','4 Margherita','£40.00'],[9,'menu'],[10,'eat','2 Salmon maki','£17.00'],[11,'free'],[12,'cook','1 House burger, 1 Butter chicken','£21.00']];
  const short={free:'Free',menu:'Menu',cook:'Cooking',eat:'Eating',pay:'Pay'};
  const show=f=>{const s=S[f[1]];$('tinfo').innerHTML=`<h3>Table ${f[0]}</h3><span class="st" style="background:${s[1]};color:${s[2]||'#fff'}">${s[0]}</span><p>${f[2]||(f[1]==='free'?'Nobody here yet. The code is ready when they sit down.':'They scanned the code a moment ago.')}</p>${f[3]?`<strong>Bill so far ${f[3]}</strong>`:''}`};
  F.forEach((f,i)=>{const s=S[f[1]],b=document.createElement('button');b.className=i%3?'':'sq';b.style.setProperty('--c',s[1]);if(s[2])b.style.setProperty('--t',s[2]);b.innerHTML=`${f[0]}<small>${short[f[1]]}</small>`;b.setAttribute('aria-pressed',i===11);b.onclick=()=>{press($('fl'),b);show(f)};$('fl').append(b)});
  show(F[11]);
}

/* black or white ordering site */
if($('th')){
  ['Black','White'].forEach((k,i)=>{const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-pressed',!i);b.onclick=()=>{press($('th'),b);document.querySelector('#brand .ps').classList.toggle('blk',!i)};$('th').append(b)});
}

if($('rth')){
  ['Black','White'].forEach((k,i)=>{const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-pressed',!i);b.onclick=()=>{press($('rth'),b);$('shop1').classList.toggle('wh',!!i)};$('rth').append(b)});
}
})();
