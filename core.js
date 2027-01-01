/* Shared by every page: small helpers, lazy rolling numbers, header, menu and language. */
const HP=(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:820px)');
const bn=()=>root.lang==='bn',L=o=>o[bn()?'bn':'en'];
const dig=s=>bn()?String(s).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]):String(s);
const taka=n=>'৳'+Math.round(n).toLocaleString('en-IN');
const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const two=(b,e)=>bn()?b:e;
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* Lazy rolling numbers: render plain text on first paint (0 extra DOM nodes, 0 forced reflow),
   then upgrade to digit reels only when a value actually changes. */
function num(el,text){
  const label=dig(text);
  el.setAttribute('aria-label',label);
  if(calm||el.dataset.v===undefined||el.dataset.v===text){
    el.dataset.v=text;el.dataset.lang=root.lang;
    if(!el.firstElementChild)el.textContent=label;
    return;
  }
  const prevText=el.dataset.v,chars=[...text],lang=root.lang;
  el.dataset.v=text;
  const old=[...el.children];
  if(el.dataset.lang!==lang||old.length!==chars.length){
    const prev=el.dataset.lang===lang?[...prevText]:[];
    el.dataset.lang=lang;
    el.replaceChildren(...chars.map((ch,i)=>{
      const c=document.createElement('span');c.className='c';c.dataset.v=ch;
      if(/\d/.test(ch)){c.classList.add('d');const r=document.createElement('span');
        for(let d=0;d<10;d++){const s=document.createElement('span');s.textContent=dig(d);r.append(s)}
        const was=prev[prev.length-chars.length+i];
        r.style.transform=`translateY(${-10*(/\d/.test(was)?was:0)}%)`;c.append(r)}
      else c.textContent=ch;
      return c}));
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      chars.forEach((ch,i)=>{const c=el.children[i];if(c&&/\d/.test(ch)&&c.firstElementChild)c.firstElementChild.style.transform=`translateY(${-10*ch}%)`});
    }));
    return;
  }
  chars.forEach((ch,i)=>{const c=el.children[i];c.dataset.v=ch;
    if(/\d/.test(ch)&&c.firstElementChild)c.firstElementChild.style.transform=`translateY(${-10*ch}%)`;else if(!/\d/.test(ch))c.textContent=ch});
}

/* language: plain links between a page and its twin (they keep your place); only the 404 page switches in place */
const jobs=[],onLang=f=>jobs.push(f);
function speak(l,first){
  root.lang=l;const t=root.dataset[l==='bn'?'titleBn':'titleEn'];if(t)document.title=t;
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.set===l));
  if(!first)try{localStorage.setItem('hp-lang',l)}catch{}
  jobs.forEach(f=>f());
}
$$('.lang button').forEach(b=>b.addEventListener('click',()=>speak(b.dataset.set)));
$$('.lang a').forEach(a=>a.addEventListener('click',e=>{
  if(a.dataset.set===root.lang)return e.preventDefault();
  try{localStorage.setItem('hp-lang',a.dataset.set)}catch{}
  a.hash=location.hash}));

/* header: turns solid after a little scrolling; on phones it steps aside while reading down and returns on the way up */
const top=$('.top'),sheet=$('#sheet'),burger=$('.burger');let was=scrollY,turn=scrollY;
function bar(){
  const y=Math.max(0,scrollY),open=root.classList.contains('menu');
  top.classList.toggle('stuck',y>40);
  if((y>was)!==(was>turn))turn=was;
  if(!small.matches||y<120||open)top.classList.remove('away');else if(y-turn>24)top.classList.add('away');else if(turn-y>24)top.classList.remove('away');
  was=y}
addEventListener('scroll',bar,{passive:true});bar();
function menu(on){root.classList.toggle('menu',on);sheet.inert=!on;burger.setAttribute('aria-expanded',on);if(on)top.classList.remove('away')}
burger.addEventListener('click',()=>menu(!root.classList.contains('menu')));
sheet.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('menu')){menu(false);burger.focus()}});
small.addEventListener('change',()=>menu(false));

/* one-time moments */
const once=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){once.unobserve(e.target);e.target.classList.add('go')}}),{threshold:.35});
$$('#memo,#word').forEach(e=>once.observe(e));

/* the laptop with four keys: homepage and desktop page */
function desk(){
  const keys=$$('.key'),views=$$('#view img'),big=$('#big'),box=big.closest('section');
  const show=i=>{keys.forEach((k,n)=>k.setAttribute('aria-pressed',n===i));views.forEach((v,n)=>v.classList.toggle('on',n===i));$$('.said p').forEach((p,n)=>p.classList.toggle('on',n===i))};
  keys.forEach((k,i)=>k.addEventListener('click',()=>show(i)));
  addEventListener('keydown',e=>{const r=box.getBoundingClientRect();if(/^[1-4]$/.test(e.key)&&!e.metaKey&&!e.ctrlKey&&r.top<innerHeight/2&&r.bottom>innerHeight/2)show(e.key-1)});
  let ticking=false;
  const lid=()=>{ticking=false;const r=big.getBoundingClientRect();if(r.top<innerHeight*1.3&&r.bottom>-100){const p=clamp((innerHeight*1.02-r.top)/(innerHeight*.62));big.style.setProperty('--open',1-(1-p)**2)}};
  if(!calm){addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(lid)}},{passive:true});lid()}
}
function start(){
  let l=root.lang||'bn';
  if(!root.dataset.twin)try{if(localStorage.getItem('hp-lang')==='en')l='en'}catch{}
  speak(l,true);
}
return {$,$$,root,calm,small,bn,L,dig,taka,wait,clamp,two,icon,num,onLang,desk,start};
})();
