/* Subpages: one small working demo per page. */
{
const {$,$$,root,calm,bn,dig,wait,num,two,onLang}=HP;
const cash=n=>'৳'+(n%1?n.toFixed(2):Math.round(n).toLocaleString('en-IN'));
const pop=(el,frames,ms=480)=>calm||el.animate(frames,{duration:ms,easing:'cubic-bezier(.22,1,.36,1)'});

/* grocery: rice on the scale */
if($('#scale')){
  const kgs=[.25,.5,1,2,2.5,5,7.5,10,15,20,25,30],w=$('#w'),q=$('#quick'),quick=[.25,.5,1,5,25];
  const say=k=>k<1?dig(k*1000)+(bn()?' গ্রাম':' g'):dig(k)+(bn()?' কেজি':' kg');
  const draw=()=>{const k=kgs[w.value],bulk=k>=25,r=bulk?68:72;
    $('#kg').textContent=say(k);$('#rate').textContent=dig('৳'+r)+(bn()?'/কেজি':'/kg');num($('#cost'),cash(k*r));
    $('#sack').style.transform=`scale(${(.34+.66*Math.cbrt(k/30)).toFixed(3)})`;$('#scale').style.setProperty('--sink',Math.cbrt(k/30)*9+'px');
    w.style.setProperty('--f',w.value/(kgs.length-1)*100+'%');w.setAttribute('aria-valuetext',say(k));
    $('#scale').classList.toggle('bulk',bulk);
    q.innerHTML=quick.map(v=>`<button type="button" data-k="${v}" aria-pressed="${v===k}">${say(v)}</button>`).join('')};
  w.addEventListener('input',draw);q.addEventListener('click',e=>{const b=e.target.closest('button');if(b){w.value=kgs.indexOf(+b.dataset.k);draw();q.querySelector(`[data-k="${b.dataset.k}"]`).focus()}});
  onLang(draw)}

/* pharmacy: a strip you can pop */
if($('#strip')){
  const strip=$('#strip'),pills=$$('.pill');let sold=0,start=64,busy=false;
  const draw=()=>{const s=Math.floor(sold/10),n=sold%10,l=start-sold;
    $('#ns').textContent=dig(s);$('#nt').textContent=dig(n);
    $('#ps').textContent=dig(cash(s*12));$('#pt').textContent=dig(cash(n*1.2));num($('#cost'),cash(Math.round(sold*12)/10));
    $('#left').textContent=bn()?`স্টক: ${dig(Math.floor(l/10))} পাতা ${dig(l%10)}টি`:`Stock: ${Math.floor(l/10)} strips, ${l%10} loose`};
  const fresh=async()=>{busy=true;await wait(420);if(!calm)await strip.animate([{transform:'none',opacity:1},{transform:'translateX(-60px) rotate(-6deg)',opacity:0}],{duration:240,easing:'ease-in'}).finished;
    pills.forEach(p=>{p.classList.remove('out');p.disabled=false});pop(strip,[{transform:'translateX(70px) rotate(5deg)',opacity:0},{transform:'none',opacity:1}],620);busy=false};
  const take=p=>{if(p.disabled)return;p.disabled=true;p.classList.add('out');sold++};
  const after=()=>{draw();if(sold>=60){reset();return}if(pills.every(p=>p.disabled))fresh()};
  const reset=()=>{sold=0;draw();fresh()};
  pills.forEach(p=>p.addEventListener('click',()=>{if(busy)return;take(p);pop(strip,[{transform:'scale(.985) rotate(-.4deg)'},{transform:'none'}],380);after()}));
  $('#all').addEventListener('click',async()=>{if(busy)return;busy=true;for(const p of pills){if(p.disabled)continue;take(p);draw();await wait(45)}busy=false;after()});
  $('#undo').addEventListener('click',()=>{if(!busy)reset()});onLang(draw)}

/* restaurant: tables, tickets and the day's takings */
if($('#tables')){
  const menu=[['কাচ্চি বিরিয়ানি','Kacchi biriyani',220],['বোরহানি','Borhani',40],['চিকেন রোস্ট','Chicken roast',160],['ফিরনি','Firni',60],['চা','Tea',15]];
  const start=()=>[0,570,0,0,40,0],box=$('#tables'),rail=$('#rail');let due=start(),day=8420,sel=1,n=0;
  box.innerHTML=due.map((_,i)=>`<button type="button"><b></b><span></span></button>`).join('');const cells=[...box.children];
  const name=i=>bn()?'টেবিল '+dig(i+1):'Table '+(i+1);
  const draw=()=>{cells.forEach((c,i)=>{c.children[0].textContent=name(i);c.children[1].textContent=due[i]?dig(cash(due[i])):bn()?'খালি':'Free';c.classList.toggle('busy',!!due[i]);c.setAttribute('aria-pressed',i===sel)});
    $('#tname').textContent=name(sel);num($('#tsum'),cash(due[sel]));num($('#day'),cash(day));$('#tpay').disabled=!due[sel]};
  const ticket=i=>{const [b,e,p]=menu[n++%menu.length],k=document.createElement('div');k.className='kot';k.innerHTML=`<small>${two('টেবিল '+'১২৩৪৫৬'[i],'Table '+(i+1))}</small>${two(b,e)}`;
    rail.prepend(k);while(rail.children.length>4)rail.lastElementChild.remove();
    if(!calm){k.animate([{transform:'translateY(-90px) rotate(0)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'});[...rail.children].slice(1).forEach(x=>x.animate([{transform:'translateX(-40px) rotate(-3deg)'},{transform:'none'}],{duration:560,easing:'cubic-bezier(.22,1,.36,1)'}))}
    return p};
  cells.forEach((c,i)=>c.addEventListener('click',()=>{sel=i;due[i]+=ticket(i);pop(c,[{transform:'scale(.94)'},{transform:'none'}]);draw()}));
  $('#tpay').addEventListener('click',()=>{if(!due[sel])return;day+=due[sel];due[sel]=0;pop(cells[sel],[{transform:'scale(1.06)'},{transform:'none'}]);draw()});
  ticket(1);ticket(4);onLang(draw)}

/* khata: payments, the ledger and the reminder in the app's own words */
if($('#lines')){
  const ways=[['ক্যাশ','Cash'],['বিকাশ','bKash'],['নগদ','Nagad']],first=12400,sums=[500,2000,5000];let due=first,way=1,log=[];
  const how=$('#how'),am=$('#amounts'),card=$('.ledger');
  const draw=fresh=>{num($('#due'),cash(due));card.classList.toggle('clear',!due);
    how.innerHTML=ways.map((w,i)=>`<button type="button" aria-pressed="${i===way}">${two(...w)}</button>`).join('');how.style.setProperty('--a',way);
    am.innerHTML=due?sums.map(s=>`<button type="button" data-s="${s}"${s>due?' disabled':''}>${dig(cash(s))} ${two('জমা','paid')}</button>`).join('')+`<button type="button" data-s="${due}">${two('পুরোটা শোধ','Clear it all')}</button>`:`<button type="button" data-s="0">${two('আবার শুরু','Start again')}</button>`;
    $('#lines').innerHTML=`<li><span>${two('আগের বাকি','Earlier due')}</span><b>${dig(cash(first))}</b></li>`+log.slice(-4).map((x,i,a)=>`<li class="${fresh===true&&i===a.length-1?'new':''}"><span>${two('জমা, '+ways[x[1]][0],'Paid, '+ways[x[1]][1])}</span><b>− ${dig(cash(x[0]))}</b></li>`).join('');
    const a=dig(cash(due));
    $('#msg').textContent=due?(bn()?`প্রিয় জামাল হোসেন, আপনার বাকি ${a}। অনুগ্রহ করে পরিশোধ করুন। — মায়ের দোয়া স্টোর`:`Dear Jamal Hossain, your outstanding balance is ${a}. Please settle it. — Mayer Doa Store`):(bn()?'বাকি নেই, তাগাদাও নেই।':'Nothing due, so nothing to send.')};
  how.addEventListener('click',e=>{const b=e.target.closest('button');if(b){way=[...how.children].indexOf(b);draw();how.children[way].focus()}});
  am.addEventListener('click',e=>{const b=e.target.closest('button');if(b){const s=+b.dataset.s;if(!s){due=first;log=[]}else{due-=s;log.push([s,way])}draw(true);am.querySelector('button:not([disabled])').focus({preventScroll:true})}});
  onLang(draw)}

if($('#view'))HP.desk();
HP.start();
}
