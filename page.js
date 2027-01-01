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

/* shared by the calculators: a slider that fills as it moves */
const fillRange=r=>r.style.setProperty('--f',(r.value-r.min)/(r.max-r.min)*100+'%');
const chips=(box,list,on,say)=>{box.innerHTML=list.map(v=>`<button type="button" data-v="${v}" aria-pressed="${v===on}">${say(v)}</button>`).join('')};
const pickChip=(box,f)=>box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f(+b.dataset.v);box.querySelector(`[data-v="${b.dataset.v}"]`).focus({preventScroll:true})});

/* electronics: a price split into equal kistis */
if($('#kist')){
  const price=$('#kp'),down=$('#kd'),box=$('#km');let months=6;
  const M=[['জানু','Jan'],['ফেব্রু','Feb'],['মার্চ','Mar'],['এপ্রিল','Apr'],['মে','May'],['জুন','Jun'],['জুলাই','Jul'],['আগস্ট','Aug'],['সেপ্টে','Sep'],['অক্টো','Oct'],['নভে','Nov'],['ডিসে','Dec']];
  const draw=()=>{const p=+price.value,d=Math.round(p*down.value/100/100)*100,left=p-d,each=Math.ceil(left/months/10)*10,now=new Date();
    $('#kpo').textContent=dig(cash(p));$('#kdo').textContent=dig(cash(d));[price,down].forEach(fillRange);
    price.setAttribute('aria-valuetext',dig(cash(p)));down.setAttribute('aria-valuetext',dig(cash(d)));
    chips(box,[3,4,6,9,12],months,v=>dig(v)+(bn()?' মাস':' months'));
    $('#kn').textContent=bn()?dig(months)+' কিস্তি':months+' kistis';
    const rows=[];let rest=left;
    for(let i=1;i<=months;i++){const a=i<months?Math.min(each,rest):rest,m=new Date(now.getFullYear(),now.getMonth()+i,5);rest-=a;
      if(i<4||i===months)rows.push(`<p>${bn()?`${dig(i)} নম্বর, ৫ ${M[m.getMonth()][0]}`:`No. ${i}, 5 ${M[m.getMonth()][1]}`}<b>${dig(cash(a))}</b></p>`);else if(i===4)rows.push('<p class="dots" aria-hidden="true">···</p>')}
    $('#krows').innerHTML=`<p>${two('আজ নগদ','Paid today')}<b>${dig(cash(d))}</b></p>`+rows.join('');num($('#ksum'),cash(left))};
  [price,down].forEach(r=>r.addEventListener('input',draw));pickChip(box,v=>{months=v;draw()});onLang(draw)}

/* clothing: one shirt, every size and colour */
if($('#sg')){
  const sizes=['S','M','L','XL'],cols=[['সাদা','White','#fff'],['নীল','Blue','#2F5D9B'],['মেরুন','Maroon','#7C2431']],full=()=>[[3,5,4,1],[2,6,3,2],[1,4,2,0]],box=$('#sg');let n=full(),sold=0;
  box.innerHTML='<span></span>'+sizes.map(s=>`<span>${s}</span>`).join('')+cols.map((c,i)=>`<span class="l" style="--c:${c[2]}">${two(c[0],c[1])}</span>`+sizes.map((s,j)=>`<button type="button" data-i="${i}" data-j="${j}"></button>`).join('')).join('');
  const draw=()=>{let out=0;[...box.querySelectorAll('button')].forEach(b=>{const i=+b.dataset.i,j=+b.dataset.j,q=n[i][j];if(!q)out++;b.textContent=q?dig(q):two('শেষ','Out');b.classList.toggle('z',!q);b.disabled=!q;b.setAttribute('aria-label',two(`${cols[i][0]}, ${sizes[j]}: ${dig(q)}টি আছে, একটি বেচুন`,`${cols[i][1]}, ${sizes[j]}: ${q} left, sell one`))});
    $('#gleft').textContent=bn()?`${dig(out)}টি শেষ`:`${out} sold out`;$('#gleft').className=out?'r':'';num($('#gsum'),cash(sold*850))};
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;n[b.dataset.i][b.dataset.j]--;sold++;pop(b,[{transform:'scale(.88)'},{transform:'none'}],380);draw()});
  $('#gre').addEventListener('click',()=>{n=full();sold=0;draw()});onLang(draw)}

/* hardware: a truck of sand, measured */
if($('#lorry')){
  const r=['tl','tw','th','tr'].map(i=>$('#'+i));
  const draw=()=>{const [l,w,h,rate]=r.map(x=>+x.value),cft=l*w*h;r.forEach(fillRange);
    const ft=v=>dig(v)+(bn()?' ফুট':' ft');['tlo','two','tho'].forEach((id,i)=>{$('#'+id).textContent=ft(r[i].value);r[i].setAttribute('aria-valuetext',ft(r[i].value))});$('#tro').textContent=dig(cash(rate));r[3].setAttribute('aria-valuetext',dig(cash(rate)));
    $('#tdim').textContent=dig(`${l} × ${w} × ${h}`);$('#tcft').textContent=dig(Math.round(cft*10)/10)+(bn()?' সিএফটি':' cft');num($('#tcost'),cash(Math.round(cft*rate)));
    const len=80+(l-6)/14*116,top=100-h/6*74,x=216-len;
    $('#bed').style.transform=`translateX(${x-20}px) scaleX(${len/196})`;$('#bed').style.transformOrigin='20px 0';
    $('#heap').setAttribute('d',`M${x+5} 102L${x+12} ${top+14}Q${x+len/2} ${top-12} ${x+len-12} ${top+14}L${x+len-5} 102z`);$('#grain').setAttribute('d',`M${x+22} ${top+22}H${x+len-20}M${x+17} ${Math.min(96,top+36)}H${x+len-16}`)};
  r.forEach(x=>x.addEventListener('input',draw));onLang(draw)}

/* online shop: what comes back, and what is left */
if($('#boxes')){
  const r=$('#pn'),box=$('#boxes');let back=20,fee=110;
  const draw=()=>{const n=+r.value,bad=Math.round(n*back/100),ok=n-bad;fillRange(r);$('#pno').textContent=dig(n)+(bn()?'টি':'');
    chips($('#pr'),[5,10,20,30],back,v=>dig(v)+'%');chips($('#pc'),[60,110,130],fee,v=>dig(cash(v)));
    box.innerHTML=Array.from({length:n},(_,i)=>`<i${i>=ok?' class="b"':''}></i>`).join('');
    $('#pback').textContent=bn()?`${dig(bad)}টি ফেরত`:`${bad} returned`;$('#pd').textContent=dig(ok)+(bn()?'টি':'');$('#pcod').textContent=dig(cash(ok*1200));$('#ploss').textContent='− '+dig(cash(bad*fee));num($('#pnet'),cash(ok*1200-bad*fee))};
  r.addEventListener('input',draw);pickChip($('#pr'),v=>{back=v;draw()});pickChip($('#pc'),v=>{fee=v;draw()});onLang(draw)}

if($('#view'))HP.desk();
HP.start();
}
