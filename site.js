{
const {$,$$,root,calm,bn,L,dig,taka,wait,clamp,num,small}=HP;

/* ---------- the live till */
const items=[
 {bn:'মিনিকেট চাল',en:'Miniket rice',p:72,c:66,q:5,u:{bn:'কেজি',en:'kg'},bulk:[25,68]},
 {bn:'সয়াবিন তেল ১ লিটার',en:'Soybean oil 1 L',p:178,c:168,q:2,u:{bn:'টি',en:'pc'}},
 {bn:'ডিম',en:'Eggs',p:11.5,c:10.3,q:12,u:{bn:'টি',en:'pc'}},
 {bn:'মসুর ডাল',en:'Red lentils',p:110,c:100,q:1,u:{bn:'কেজি',en:'kg'}}];
const start=items.map(i=>i.q);
const day={total:2576,bills:4,due:466,gain:273};
const cash={bn:'নগদ',en:'Cash'};
let bills=[[4,560,cash],[3,540,{bn:'বিকাশ',en:'bKash'}],[2,510,cash],[1,966,{bn:'নগদ, বাকিতে',en:'Cash, credit'}]];
let busy=false,touched=false,okay=false;
const price=i=>i.bulk&&i.q>=i.bulk[0]?i.bulk[1]:i.p,line=i=>price(i)*i.q,sum=()=>items.reduce((a,i)=>a+line(i),0);
const plain=n=>'৳'+(n%1?n.toFixed(2):n);

$('#cart').innerHTML=items.map((_,i)=>`<div class="glass row"><b></b><span class="amt"></span><small></small><div class="glass qty"><button type="button" data-i="${i}" data-d="-1">−</button><span></span><button type="button" data-i="${i}" data-d="1">+</button></div></div>`).join('');
const rows=$$('#cart .row');
function drawCart(hit=-1){
  items.forEach((it,i)=>{const r=rows[i],q=r.querySelector('.qty span');
    r.classList.toggle('zero',!it.q);
    r.children[0].textContent=L(it);r.children[1].textContent=dig(taka(line(it)));
    r.children[2].textContent=dig(plain(price(it)))+' × '+dig(it.q)+' '+L(it.u);
    if(it.bulk&&it.q>=it.bulk[0]){const e=document.createElement('em');e.textContent=bn()?'পাইকারি':'Wholesale';r.children[2].append(' ',e)}
    q.textContent=dig(it.q);
    const [m,p]=r.querySelectorAll('button');m.setAttribute('aria-label',(bn()?'কমান: ':'Less ')+L(it));p.setAttribute('aria-label',(bn()?'বাড়ান: ':'More ')+L(it));
    if(i===hit&&!calm)q.animate([{transform:'scale(1.45)'},{transform:'none'}],{duration:360,easing:'cubic-bezier(.22,1,.36,1)'})});
  const n=items.filter(i=>i.q).length,t=sum();
  $('#count').textContent=bn()?dig(n)+'টি পণ্য':n+' items';num($('#sum'),taka(t));
  const d=$('#done');d.disabled=!t&&!okay;d.classList.toggle('ok',okay);
  d.textContent=okay?(bn()?'✓ টাকা পেয়েছি':'✓ Paid'):t?(bn()?'বিল সম্পন্ন করুন':'Complete bill'):(bn()?'পণ্য যোগ করুন':'Add an item');
}
function drawDash(fresh){
  num($('#s-total'),taka(day.total));num($('#s-bills'),String(day.bills));num($('#s-due'),taka(day.due));num($('#s-gain'),taka(day.gain));
  $('#bills').innerHTML=bills.slice(0,6).map(([n,a,how],i)=>`<li${fresh&&!i?' class="new"':''}><span>${bn()?'বিল':'Bill'} ${dig(String(n).padStart(4,'0'))}</span><span>${L(how)}</span><b>${dig(taka(a))}</b></li>`).join('');
}
function change(i,d){if(busy)return;items[i].q=clamp(items[i].q+d,0,99);drawCart(i)}
async function scan(){
  if(busy)return;const i=items.indexOf([...items].sort((a,b)=>a.q-b.q)[0]);
  if(!calm)$('#beam').animate([{transform:'translateY(0)',opacity:1},{transform:`translateY(${$('.screen').clientHeight}px)`,opacity:1}],{duration:420,easing:'cubic-bezier(.4,0,.2,1)'});
  await wait(300);change(i,1);
}
async function pay(){
  if(busy||!sum())return;busy=true;okay=true;
  const t=sum(),gain=items.reduce((a,i)=>a+(price(i)-i.c)*i.q,0),no=day.bills+1,slip=$('#slip'),pr=$('#printer');
  slip.innerHTML=`<h5>${bn()?'মায়ের দোয়া স্টোর':'Mayer Doa Store'}</h5><p><span>${bn()?'বিল':'Bill'} ${dig(String(no).padStart(4,'0'))}</span><span>${dig(new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}</span></p>`+
    items.filter(i=>i.q).map(i=>`<p><span>${L(i)} × ${dig(i.q)}</span><span>${dig(taka(line(i)))}</span></p>`).join('')+`<p class="t"><span>${bn()?'মোট':'Total'}</span><span>${dig(taka(t))}</span></p><div class="code"></div>`;
  drawCart();$('#say').textContent=(bn()?'বিল হয়েছে ':'Paid ')+dig(taka(t));
  const h=slip.offsetHeight;
  if(!calm){
    await wait(260);pr.classList.add('busy');
    const n=Math.round(h/11);
    await slip.animate([{transform:'none'},{transform:`translateY(${-h}px)`}],{duration:n*52,easing:`steps(${n})`,fill:'forwards'}).finished;
    pr.classList.remove('busy');await wait(520);
    if(small.matches){
      await wait(500);await slip.animate([{transform:`translateY(${-h}px)`,opacity:1},{transform:`translateY(${-h-34}px) rotate(-3deg)`,opacity:1,offset:.45},{transform:`translateY(${-h-150}px) rotate(5deg)`,opacity:0}],{duration:620,easing:'ease-in'}).finished;slip.getAnimations().forEach(x=>x.cancel())
    }else{
      const a=slip.getBoundingClientRect(),b=$('.bills').getBoundingClientRect(),fly=slip.cloneNode(true),st=$('#stage').getBoundingClientRect();
      slip.getAnimations().forEach(x=>x.cancel());
      fly.removeAttribute('id');Object.assign(fly.style,{left:a.x-st.x+'px',top:a.y-st.y+'px',width:a.width+'px',right:'auto',zIndex:6});$('#stage').append(fly);
      const dx=b.x+b.width/2-a.x-a.width/2,dy=b.y+46-a.y-a.height/2;
      const f=fly.animate([{transform:'none'},{transform:'translateY(-26px) rotate(-5deg) scale(1.05)',offset:.36,easing:'cubic-bezier(.6,0,.4,1)'},{transform:`translate(${dx}px,${dy}px) rotate(2deg) scale(.5,.12)`,opacity:1,offset:.94},{transform:`translate(${dx}px,${dy}px) scale(.5,.06)`,opacity:0}],{duration:820,easing:'ease-out',fill:'forwards'});
      await f.finished;fly.remove()}
  }
  day.total+=t;day.bills++;day.gain+=gain;bills.unshift([no,t,cash]);drawDash(true);
  if(!calm)$$('.stats div').forEach((s,i)=>{if(i===2)return;s.animate([{transform:'scale(1)'},{transform:'scale(1.07)',background:'#BFE3D4',offset:.2},{transform:'none'}],{duration:650,delay:i*70,easing:'cubic-bezier(.22,1,.36,1)'})});
  await wait(900);items.forEach((it,i)=>it.q=start[i]);okay=false;busy=false;drawCart();
}
$('#phone').addEventListener('pointerdown',()=>touched=true);
$('#phone').addEventListener('click',e=>{const b=e.target.closest('button');touched=true;if(!b)return;if(b.dataset.d)change(+b.dataset.i,+b.dataset.d);else if(b.id==='scan')scan();else pay()});
/* one sale by itself, so the idea is seen without a tap */
const demo=new IntersectionObserver(async es=>{if(!es.some(e=>e.isIntersecting))return;demo.disconnect();await wait(2400);if(touched)return;change(0,1);await wait(420);if(touched)return;change(3,1);await wait(800);if(!touched)pay()},{threshold:1});
if(!calm)demo.observe($('.pay'));

/* ---------- story: one number drives everything. */
const story=$('#roll'),reel=$('#reel'),steps=$$('#reel li'),devs=$$('.dev'),chips=$$('.dev .chip'),touch=matchMedia('(pointer:coarse)').matches;
let ends=[],gap=0,want=-1,spot=-1,shown=-1,last=0,live=false,vel=0;
function measure(){
  if(small.matches){[reel,...devs,...chips].forEach(e=>e.removeAttribute('style'));steps.forEach(s=>s.classList.add('on'));shown=-1;return}
  ends=steps.map(s=>s.offsetTop+s.offsetHeight+16);gap=innerHeight*.9;aim();if(!live)paint()}
const flow=p=>p-Math.sin(p*2*Math.PI)/(2*Math.PI)*.68;
const soft=n=>{n=clamp(n);return n*n*(3-2*n)};
function paint(){
  const g=1+Math.min(0,spot),e=spot>0?flow(spot):0,i=Math.min(steps.length-2,Math.floor(e));
  const len=spot<0?ends[0]*g*(1.5-.5*g):ends[i]+(ends[i+1]-ends[i])*(e-i);
  reel.style.transform=`translate3d(0,${-len.toFixed(2)}px,0)`;
  const v=spot<0?spot*.4:e;
  devs.forEach((d,k)=>{const o=calm?0:k-v,near=Math.abs(k-v);
    d.style.visibility=near<(calm?.5:1.35)?'visible':'hidden';
    d.style.transform=`translate3d(0,${(o*gap).toFixed(2)}px,0) rotate(${(clamp(o,-1,1)*8).toFixed(3)}deg)`;
    const s=calm?1:soft(1.55-near*3.1);chips[k].style.transform=`scale(${(.6+.4*s).toFixed(3)})`;chips[k].style.opacity=s.toFixed(3)});
  const on=clamp(Math.round(v),0,steps.length-1);
  if(on!==shown){shown=on;steps.forEach((s,k)=>s.classList.toggle('on',k===on))}
}
function glide(t){
  const dt=last?Math.min(50,t-last):16;last=t;
  const w=touch?.052:.024,d=spot-want,k=(vel+w*d)*dt,x=Math.exp(-w*dt);vel=(vel-w*k)*x;spot=want+(d+k)*x;
  if(Math.abs(want-spot)<.0004&&Math.abs(vel)<1e-5){spot=want;vel=0;live=false}
  paint();if(live)requestAnimationFrame(glide)}
function aim(){
  if(small.matches)return;
  const r=story.getBoundingClientRect(),vh=innerHeight,away=r.top>vh||r.bottom<0;
  want=r.top>0?-clamp(r.top/vh):clamp(-r.top/(r.height-vh))*(steps.length-1);
  if(away||calm){vel=0;if(spot!==want){spot=want;paint()}return}
  if(!live&&spot!==want){live=true;last=0;requestAnimationFrame(glide)}}

/* ---------- offline switch */
let online=true,up=12,held=[],moving=false;
const net=$('#net'),pile=$('#pile');
function drawNet(){num($('#up'),String(up));num($('#kept'),String(held.length));$('#swt').textContent=online?(bn()?'ইন্টারনেট আছে':'Internet on'):(bn()?'ইন্টারনেট নেই':'Internet off');$('#sw').setAttribute('aria-checked',online);net.classList.toggle('off',!online)}
async function send(){
  if(moving)return;moving=true;
  while(online&&held.length){
    const b=held.pop();num($('#kept'),String(held.length));
    const y=-(pile.getBoundingClientRect().bottom-$('#cloud').getBoundingClientRect().top-120);
    const go=()=>{b.remove();up++;num($('#up'),String(up));if(!calm)$('#cloud').animate([{transform:'scale(1.07,.93)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'})};
    if(calm)go();else{b.animate([{transform:b.style.transform},{transform:`translateY(${y}px) scale(.25)`}],{duration:460,easing:'cubic-bezier(.5,-.25,.7,.6)',fill:'forwards'}).finished.then(go);await wait(130)}
  }
  moving=false;
}
async function sell(){
  const n=up+held.length+1,b=document.createElement('div'),k=held.length;b.className='bill';
  b.innerHTML=`<small>${bn()?'বিল':'Bill'} ${dig(n)}</small>${dig(taka(120+(n*137)%780))}`;
  b.style.transform=`translate(${(k*37)%46-23}px,${-Math.min(k,14)*9}px) rotate(${(k*53)%17-8}deg)`;
  pile.append(b);held.push(b);num($('#kept'),String(held.length));if(k>14)pile.firstElementChild!==b&&(pile.children[k-15].style.visibility='hidden');
  if(!calm)await b.animate([{transform:'translateY(96px) scale(.8)'},{transform:b.style.transform}],{duration:460,easing:'cubic-bezier(.22,1,.36,1)'}).finished;
  if(online)send();
}
$('#sell').addEventListener('click',sell);
$('#sw').addEventListener('click',()=>{online=!online;drawNet();if(online)setTimeout(send,calm?0:420)});

/* ---------- shutters (pre-rendered in HTML for SEO & zero layout shift) */
const fronts=$$('.shop'),row=$('#shops'),types=$('#types'),chipsOf=[...types.children];let lift;
const fit=()=>{if(!small.matches)fronts.forEach(f=>f.style.setProperty('--h',f.querySelector('.in').offsetHeight+80+'px'))};
const raise=(f,on)=>{f.classList.toggle('on',on);f.firstElementChild.setAttribute('aria-expanded',on);f.querySelector('.in').inert=!on};
const open=i=>fronts.forEach((f,k)=>raise(f,k===i));
fronts.forEach((f,i)=>{f.addEventListener('click',()=>{if(small.matches)raise(f,true);else open(i)});
  f.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&innerWidth>1100){clearTimeout(lift);lift=setTimeout(()=>open(i),220)}});f.addEventListener('pointerleave',()=>clearTimeout(lift))});
const mark=i=>chipsOf.forEach((b,k)=>{const on=k===i;if(on&&b.getAttribute('aria-pressed')!=='true')types.scrollTo({left:b.offsetLeft-(types.clientWidth-b.offsetWidth)/2,behavior:calm?'auto':'smooth'});b.setAttribute('aria-pressed',on)});
chipsOf.forEach((b,i)=>b.addEventListener('click',()=>row.scrollTo({left:fronts[i].offsetLeft-(row.clientWidth-fronts[i].offsetWidth)/2,behavior:calm?'auto':'smooth'})));
const near=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const i=fronts.indexOf(e.target);if(small.matches){raise(e.target,true);if(e.intersectionRatio>.7)mark(i)}}),{threshold:[.25,.75]});
fronts.forEach(f=>near.observe(f));
small.addEventListener('change',()=>{if(!small.matches)open(0);fit();measure()});

/* ---------- computer */
HP.desk();

/* ---------- download */
const tabs=$$('#seg button'),panes=$$('.pane');let at=0;
const pick=i=>{$('#seg').classList.toggle('back',i<at);at=i;$('#seg').style.setProperty('--a',i);tabs.forEach((t,n)=>{t.setAttribute('aria-selected',n===i);t.tabIndex=n===i?0:-1});panes.forEach((p,n)=>p.classList.toggle('on',n===i))};
tabs.forEach((t,i)=>{t.addEventListener('click',()=>pick(i));t.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=(i+d+3)%3;pick(n);tabs[n].focus()}})});
pick(/Android/i.test(navigator.userAgent)?0:/Windows/i.test(navigator.userAgent)?1:/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints<2?2:0);

/* ---------- header section indicator (IntersectionObserver: zero scroll-time layout queries) */
const links=$$('.nav>a,.nav>.has>a'),navEl=$('.nav'),dotEl=$('.nav>i');let here=null;
function dot(){const a=links.find(a=>a.hash==='#'+here);dotEl.classList.toggle('on',!!a);if(a)dotEl.style.setProperty('--x',a.getBoundingClientRect().x-navEl.getBoundingClientRect().x+a.offsetWidth/2-3.5+'px')}
const spy=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){here=e.target.id;dot()}else if(here===e.target.id){here=null;dot()}})},{rootMargin:'-45% 0px -45% 0px',threshold:0});
links.forEach(a=>{const s=$(a.hash);if(s)spy.observe(s)});

HP.onLang(()=>{drawCart();drawDash();drawNet();dot();fit();measure()});
let due=false;
const ask=()=>{if(!due){due=true;requestAnimationFrame(()=>{due=false;aim()})}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{ask();dot();fit();measure()});
HP.start();document.fonts?.ready.then(()=>{dot();fit();measure()});

/* ---------- live release metadata (non-blocking, fails silently; download buttons never depend on it) */
setTimeout(()=>{
  fetch('https://api.github.com/repos/hishabpro/hishab-pro-releases/releases/latest')
    .then(r=>r.ok?r.json():null)
    .then(j=>{
      if(!j||!j.tag_name)return;
      const ver=j.tag_name.replace(/^v/,''),files={};
      (j.assets||[]).forEach(a=>{files[a.name]=Math.round(a.size/1e6)});
      const mb=n=>bn()?dig(n)+' এমবি':n+' MB';
      const v=bn()?'সংস্করণ '+dig(ver):'v'+ver,end=bn()?'।':'.';
      if(files['hishab-pro.apk']&&$('#v-and'))$('#v-and').textContent=v+' · '+mb(files['hishab-pro.apk']);
      if(files['hishab-pro-windows-setup.exe']&&$('#v-win'))$('#v-win').textContent=' '+v+' · '+mb(files['hishab-pro-windows-setup.exe'])+end;
      if(files['hishab-pro-macos.dmg']&&$('#v-mac'))$('#v-mac').textContent=' '+v+' · '+mb(files['hishab-pro-macos.dmg'])+end;
      if($('#dl-plain')&&!files['hishab-pro-without-alerts.apk'])$('#dl-plain').hidden=true;
    }).catch(()=>{});
},800);
}
