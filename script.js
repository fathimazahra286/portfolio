{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Globe of the journey ---------- */
const STOPS=[
 {n:'Kerala',lon:76,lat:11.5,z:1,t:'Kerala, 2002 to 2025',d:'All my schooling, my university studies and my first teaching roles.'},
 {n:'Chennai',lon:80.27,lat:13.08,z:1,t:'Chennai, 2025',d:'Cambridge CELTA training at the British Council. Result: Pass B.'},
 {n:'Uzbekistan',lon:72.34,lat:40.78,z:1,t:'Uzbekistan, since December 2025',d:'Teaching middle years and secondary classes, and training local teachers.'},
 {n:'Tashkent',lon:69.24,lat:41.3,z:1,t:'Tashkent, May 2026',d:'Paper in the AI and Innovations in Education 2026 conference collection, Yangi Asr University.'},
 {n:'Birmingham',lon:-1.9,lat:52.48,z:1,t:'Birmingham, 2026 to 2028',d:'Studying for an MA in Education with Birmingham City University.'},
 {n:'Nizwa',lon:57.53,lat:22.93,z:1,t:'Nizwa, January 2027',d:'Conference paper on AI-assisted Uzbek scaffolding, University of Nizwa, Oman.'}];
const cv=$('#globe'), cx=cv.getContext('2d'), R=Math.PI/180;
const vec=(lon,lat)=>[Math.cos(lat*R)*Math.sin(lon*R),Math.sin(lat*R),Math.cos(lat*R)*Math.cos(lon*R)];
const land=[];for(let i=0;i<LAND.length;i+=2)land.push(vec(LAND[i],LAND[i+1]));
STOPS.forEach(s=>s.v=vec(s.lon,s.lat));
const arcs=STOPS.slice(1).map((s,k)=>{
  const a=STOPS[k].v,b=s.v,w=Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])),p=[];
  for(let i=0;i<=40;i++){const t=i/40,q=Math.sin((1-t)*w)/Math.sin(w),r=Math.sin(t*w)/Math.sin(w),h=1+.35*w*Math.sin(Math.PI*t)*.6;p.push(a.map((x,j)=>(x*q+b[j]*r)*h))}
  return p});
let cur=2, view={lon:58,lat:26,z:1}, goal=null, W=0,H=0, seen=true, raf=0;
function draw(now){
  const dpr=Math.min(2,devicePixelRatio||1);
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  const r=Math.min(W,H)*.47*view.z,ox=W/2,oy=H/2,sl=Math.sin(view.lon*R),cl=Math.cos(view.lon*R),sp=Math.sin(view.lat*R),cp=Math.cos(view.lat*R);
  const pr=v=>{const x=v[0]*cl-v[2]*sl,z=v[0]*sl+v[2]*cl;return[ox+r*x,oy-r*(v[1]*cp-z*sp),v[1]*sp+z*cp]};
  const g=cx.createRadialGradient(ox-r*.4,oy-r*.45,r*.1,ox,oy,r);
  g.addColorStop(0,'#64876a');g.addColorStop(.6,'#2f5641');g.addColorStop(1,'#0f231a');
  cx.fillStyle=g;cx.beginPath();cx.arc(ox,oy,r,0,7);cx.fill();
  cx.fillStyle='#efdcb4';
  const ds=r*.0085;
  for(const v of land){const p=pr(v);if(p[2]<.04)continue;cx.globalAlpha=.25+.6*p[2];cx.fillRect(p[0]-ds,p[1]-ds,ds*2,ds*2)}
  cx.globalAlpha=1;cx.lineCap='round';
  arcs.forEach((a,k)=>{cx.strokeStyle=k<cur?'#e6b765':'rgba(240,220,190,.4)';cx.lineWidth=k<cur?2.5:1.5;cx.beginPath();let pen=false;
    for(const v of a){const p=pr(v);if(p[2]<0){pen=false;continue}pen?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]);pen=true}cx.stroke()});
  if(!calm&&cur>0){const a=arcs[cur-1],f=(now/2200)%1*40,i=Math.floor(f),p=pr(a[Math.min(40,i)]);if(p[2]>0){cx.fillStyle='#fff';cx.beginPath();cx.arc(p[0],p[1],3.5,0,7);cx.fill()}}
  STOPS.forEach((s,i)=>{const p=pr(s.v);if(p[2]<.05)return;const on=i===cur;
    if(on){cx.fillStyle='rgba(230,183,101,.3)';cx.beginPath();cx.arc(p[0],p[1],13+(calm?0:3*Math.sin(now/350)),0,7);cx.fill()}
    cx.fillStyle=on?'#e6b765':'#fbf5ea';cx.strokeStyle='#0f231a';cx.lineWidth=2;cx.beginPath();cx.arc(p[0],p[1],on?6.5:4.5,0,7);cx.fill();cx.stroke();
    if(on){cx.font='700 17px Georgia,serif';const w=cx.measureText(s.n).width,x=Math.max(4,Math.min(W-w-20,p[0]+16)),y=p[1]-14;
      cx.fillStyle='#fbf5ea';cx.fillRect(x,y-15,w+16,30);cx.fillStyle='#2a2a22';cx.textBaseline='middle';cx.fillText(s.n,x+8,y+1)}});
}
function tick(now){raf=0;
  if(goal){const e=calm?1:.07;let d=((goal.lon-view.lon+540)%360)-180;view.lon+=d*e;view.lat+=(goal.lat-view.lat)*e;view.z+=(goal.z-view.z)*e;if(Math.abs(d)+Math.abs(goal.lat-view.lat)<.05)goal=null}
  draw(now);if(seen&&(!calm||goal))kick()}
function kick(){if(!raf)raf=requestAnimationFrame(tick)}
function go(i){cur=i;const s=STOPS[i];goal={lon:s.lon-6,lat:s.lat-6,z:s.z};
  $('#stopT').textContent=s.t;$('#stopD').textContent=s.d;
  $$('#stops button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));kick()}
STOPS.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=s.n;b.onclick=()=>{go(i);const u=$('#stops'),t=$('#trip').getBoundingClientRect(),how=calm?'instant':'smooth';u.scrollTo({left:b.offsetLeft-(u.clientWidth-b.offsetWidth)/2,behavior:how});if(t.top<62||t.bottom>innerHeight||(innerWidth>820&&$('h1').getBoundingClientRect().top<62))scrollTo({top:innerWidth>820?0:t.top+scrollY-76,behavior:how})};$('#stops').append(b)});
let drag=null;
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];goal=null;cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;const k=.3/view.z;view.lon-=(e.clientX-drag[0])*k;view.lat=Math.max(-60,Math.min(75,view.lat+(e.clientY-drag[1])*k));drag=[e.clientX,e.clientY];kick()};
cv.onpointerup=cv.onpointercancel=()=>drag=null;
const gro=new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;draw(performance.now());kick()});gro.observe(cv);
const gio=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;if(seen)kick()});gio.observe(cv);
go(2);

/* ---------- Support dial ---------- */
const LV=[
 {b:'Full translation',p:'The learner meets the whole meaning first. Useful when nearly everything is new.',
  s:'My friend borrows a new book from the library every week.',h:'<b lang="uz">Do‘stim har hafta kutubxonadan yangi kitob oladi.</b>'},
 {b:'Key words only',p:'Uzbek supports the hard words. The learner builds the sentence meaning in English.',
  s:'My <ruby>friend<rt lang="uz">do‘st</rt></ruby> borrows a new book from the <ruby>library<rt lang="uz">kutubxona</rt></ruby> every <ruby>week<rt lang="uz">hafta</rt></ruby>.',h:'Three words are supported. Everything else is worked out from them.'},
 {b:'A hint in English',p:'No translation now. A short clue keeps the thinking in English.',
  s:'My friend <u>borrows</u> a new book from the <u>library</u> every week.',h:'<b>Borrow:</b> you take it, use it, then give it back.<br><b>Library:</b> a place full of books you can use for free.'},
 {b:'On their own',p:'The teacher steps back. The learner chooses the words and explains why.'}];
const G=[['borrows','lends'],['library','kitchen']];let got=[];
const dial=$('#support');
function gaps(msg=''){const k=got.length;
  $('#sent').innerHTML=`My friend <span class="gap">${got[0]||'?'}</span> a new book from the <span class="gap">${got[1]||'?'}</span> every week.`;
  $('#help').innerHTML=(k<2?`<span>${msg||'Try it. Which word fits the '+['first','second'][k]+' gap?'}</span><div class="pick">${G[k].slice().sort().map(w=>`<button type="button">${w}</button>`).join('')}</div>`:'<b>That’s it, with no translation needed.</b><div class="pick"><button type="button">Try again</button></div>');
  $$('#help button').forEach(b=>b.onclick=()=>{if(k===2)got=[],gaps();else if(b.textContent===G[k][0])got.push(b.textContent),gaps();else gaps(k?'Not many books to borrow there. Try the other word.':'Close. “Lend” means to give. Here the friend takes the book.');$('#help button')?.focus()})}
function level(){const i=+dial.value,l=LV[i];$('#lvB').textContent=l.b;$('#lvP').textContent=l.p;dial.setAttribute('aria-valuetext',l.b);
  if(i===3){got=[];gaps()}else{$('#sent').innerHTML=l.s;$('#help').innerHTML=l.h}}
dial.addEventListener('input',level);level();


/* ---------- Page ---------- */
{const b=$('#mb'),bar=$('#bar'),set=o=>{bar.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Menu')};
b.onclick=()=>set(!bar.classList.contains('open'));
$('#menu').addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
document.addEventListener('click',e=>{if(!bar.contains(e.target))set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){set(false);b.focus()}})}
const ch=$$('#chap a').map(a=>({id:a.hash.slice(1),n:a.textContent})),GR={leadership:'experience',ai:'research'},secs=$$('main>section:not(#contact)');
const open=id=>{const k=ch.findIndex(c=>c.id===id);secs.forEach(x=>x.classList.toggle('off',(GR[x.id]||x.id)!==id));$$('#chap a,#menu a').forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));const n=ch[(k+1)%ch.length],a=$('#next a');a.hash=n.id;a.textContent=k===ch.length-1?'Back to About me':'Next: '+n.n;$('#next').hidden=false;dispatchEvent(new Event('scroll'))};
const visit=(hash,jump)=>{const t=hash.length>1&&document.getElementById(hash.slice(1)),x=t&&t.closest('section');if(!t)return false;let to=t;if(x&&x.id!=='contact'){const id=GR[x.id]||x.id;open(id);/*full-cert*/}scrollTo({top:to.getBoundingClientRect().top+scrollY-($('#bar').offsetHeight||62),behavior:jump||calm?'instant':'smooth'});return true};
open('about');
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||!visit(a.hash,!!a.closest('#next')))return;e.preventDefault();try{history.pushState(null,'',a.hash)}catch{}});
addEventListener('popstate',()=>{if(!visit(location.hash,true)){open('about');scrollTo({top:0,behavior:'instant'})}});
if(location.hash)visit(location.hash,true);
{const b=$('#allc'),f=$('#find'),set=o=>{f.classList.toggle('off',!o);b.setAttribute('aria-expanded',o);b.textContent=o?'Hide the list':'Search and see all certificates'};set(false);b.onclick=()=>set(f.classList.contains('off'))}
const tabs=$$('[role=tab]'),pick=i=>tabs.forEach((t,j)=>{t.setAttribute('aria-selected',i===j);t.tabIndex=i===j?0:-1;$('#p'+j).hidden=i!==j});
tabs.forEach((t,i)=>{t.onclick=()=>pick(i);t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=(i+d+tabs.length)%tabs.length;pick(n);tabs[n].focus()}}});
const car=$('#car'),mv=d=>car.scrollBy({left:d*(car.firstElementChild.offsetWidth),behavior:calm?'auto':'smooth'});
$('#vp').onclick=()=>mv(-1);$('#vn').onclick=()=>mv(1);car.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();mv(d)}};
car.addEventListener('scroll',()=>$('#vc').textContent=`${Math.round(car.scrollLeft/car.clientWidth)+1} of ${car.children.length}`,{passive:true});
{const mt=$('#mt'),sl=[...mt.children],mc=$('#mc'),gs=$$('#mg button'),cs=$$('#mc button'),calm=matchMedia('(prefers-reduced-motion:reduce)');let cur=0,user=false,tm;
const show=i=>{cur=i;const g=cs[i].dataset.g;gs.forEach((b,j)=>b.setAttribute('aria-pressed',j==g));cs.forEach((b,j)=>{b.hidden=b.dataset.g!==g;b.setAttribute('aria-pressed',j===i)});sl.forEach((s,j)=>s.classList.toggle('go',j===i));mc.scrollLeft=cs[i].offsetLeft-mc.offsetLeft-60;$('#mi').textContent=i+1+' of '+sl.length};
const put=()=>mt.scrollTo({left:cur*mt.clientWidth,behavior:'instant'});
const go=i=>{i=(i+sl.length)%sl.length;const near=Math.abs(i-cur)===1&&!calm.matches;user=false;if(i!==cur)show(i);mt.scrollTo({left:i*mt.clientWidth,behavior:near?'smooth':'instant'})};
[...gs,...cs].forEach(b=>b.onclick=()=>go(+b.dataset.i));$('#mp').onclick=()=>go(cur-1);$('#mx').onclick=()=>go(cur+1);
mt.addEventListener('scroll',()=>{clearTimeout(tm);if(user){const i=Math.round(mt.scrollLeft/mt.clientWidth);if(i!==cur&&sl[i])show(i)}else tm=setTimeout(()=>{if(!user&&Math.abs(mt.scrollLeft-cur*mt.clientWidth)>2)put()},160)},{passive:true});
['pointerdown','touchstart','wheel'].forEach(e=>mt.addEventListener(e,()=>{user=true},{passive:true}));
mt.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(cur+d)}});
let mw=mt.clientWidth;new ResizeObserver(()=>{if(mt.clientWidth!==mw){mw=mt.clientWidth;user=false;put()}}).observe(mt)}
const fold=(q,keep,label)=>{const u=$(q);if(!u||u.children.length<=keep)return;[...u.children].slice(keep).forEach(e=>e.classList.add('xt'));u.classList.add('fold');const b=document.createElement('button');b.type='button';b.className='sm';b.textContent=label;b.setAttribute('aria-expanded','false');u.after(b);b.onclick=()=>{const shut=u.classList.toggle('fold');b.textContent=shut?label:'Show less';b.setAttribute('aria-expanded',!shut);if(shut)b.scrollIntoView({block:'center',behavior:'instant'})}};
fold('.xp .rows',3,'Show 4 earlier roles');fold('#education .rows',2,'Show earlier education');fold('#research .rows',2,'Show 3 more');fold('ul.ai',0,'Show 7 courses and 4 webinars');
$$('#gallery .ph').forEach(r=>{const n=document.createElement('div');n.className='mn rl';[['←','Earlier photos',-1],['→','More photos',1]].forEach(([t,l,s])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',l);b.onclick=()=>r.scrollBy({left:s*r.clientWidth*.85,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});n.append(b)});r.after(n)})
{const g=$('#gallery .in'),kids=[...g.children].filter(e=>e.matches('.gh,.ph,.rl')),b=$$('#gk button'),set=k=>{kids.forEach((e,i)=>e.classList.toggle('off',(i<3?0:1)!==k));b.forEach((x,i)=>x.setAttribute('aria-pressed',i===k))};b.forEach((x,i)=>x.onclick=()=>set(i));set(0)}

{const r=$('#ring'),u=r.querySelector('ul'),li=[...u.children],[pv,pz,nx]=r.querySelectorAll('.rg button'),N=li.length,still=matchMedia('(prefers-reduced-motion:reduce)').matches;let k=0,run=!still,hold=false,seen=false,x0=null,drag=false,rest=0;
const show=()=>{u.style.setProperty('--k',k);li.forEach((l,i)=>{const on=i===((k%N)+N)%N,b=l.firstElementChild;l.classList.toggle('on',on);b.tabIndex=on?0:-1;l.setAttribute('aria-hidden',!on)})},turn=d=>{k+=d;show()},wait=()=>rest=Date.now()+5000,play=v=>{run=v;pz.textContent=v?'Pause':'Play'};
pv.onclick=()=>{wait();turn(-1)};nx.onclick=()=>{wait();turn(1)};pz.onclick=()=>play(!run);
li.forEach((l,i)=>l.firstElementChild.onclick=e=>{if(drag)return;wait();let d=((i-k)%N+N)%N;if(d>N/2)d-=N;if(d)return turn(d);const m=$('#lb img'),b=e.currentTarget.dataset;m.src=b.full;m.alt=b.alt;$('#lb').showModal()});
u.addEventListener('pointerenter',e=>hold=e.pointerType==='mouse');u.addEventListener('pointerleave',()=>hold=false);$('#lb').addEventListener('close',wait);
u.addEventListener('pointerdown',e=>{x0=e.clientX;drag=false});addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>35){drag=true;wait();turn(d<0?1:-1);setTimeout(()=>drag=false,50)}});addEventListener('pointercancel',()=>x0=null);u.addEventListener('dragstart',e=>e.preventDefault());
new IntersectionObserver(e=>seen=e[0].isIntersecting,{threshold:.4}).observe(r);
setInterval(()=>{if(run&&seen&&!hold&&!document.hidden&&Date.now()>rest&&!u.querySelector(':focus-visible')&&!$('#lb').open)turn(1)},2800);play(run);show()}
{const l=$('#lb'),i=l.querySelector('img');$$('.ph button,.pv,.ct').forEach(b=>b.onclick=()=>{const m=b.querySelector('img')||b.dataset;i.src=m.src;i.alt=m.alt;l.showModal()});l.onclick=e=>{if(e.target!==i)l.close()}}
const jobs=$$('.xp .rows>li'),yr=()=>{let c=jobs[0];jobs.forEach(j=>{if(j.offsetHeight&&j.getBoundingClientRect().top<innerHeight*.42)c=j});jobs.forEach(j=>j.classList.toggle('on',j===c));$('#yr').textContent=c.querySelector('.w').textContent.match(/\d{4}/)[0]};addEventListener('scroll',yr,{passive:true});yr();
const cs=$$('#cert>li'),hit=(c,q)=>[c,...c.querySelectorAll('li')].filter(x=>!x.classList.contains('set')&&[...x.children].slice(0,2).map(e=>e.textContent).join(' ').toLowerCase().includes(q)),fb=$$('#flt button');let grp='',all=false,kind='c';const kb=$$('#kind button'),kn=kb.map(b=>b.textContent),of=c=>c.dataset.g[0]==='4'?'w':'c';
const list=()=>{const q=$('#q').value.trim().toLowerCase(),m=cs.filter(c=>of(c)===kind&&(!grp||c.dataset.g===grp)&&hit(c,q).length),sum=a=>a.reduce((t,c)=>t+hit(c,q).length,0),n=all?m.length:6;
  cs.forEach(c=>c.hidden=true);m.slice(0,n).forEach(c=>c.hidden=false);cs.forEach(c=>{const d=c.querySelector('details');if(d)d.open=!!q&&hit(c,q).some(x=>x!==c)});kb.forEach((b,i)=>b.textContent=kn[i]+(q?` (${sum(cs.filter(c=>of(c)===b.dataset.k&&hit(c,q).length))})`:''));$('#cnt').textContent=m.length?`Showing ${sum(m.slice(0,n))} of ${sum(m)}`:cs.some(c=>of(c)!==kind&&hit(c,q).length)?`Nothing here, but there are results under ${kn[kind==='c'?1:0]}.`:'Nothing matches. Try a shorter word.';$('#more').hidden=m.length<=n;$('#more').textContent=`Show all`};
const topics=()=>fb.forEach(x=>{x.setAttribute('aria-pressed',x.dataset.g===grp);x.hidden=!!x.dataset.g&&(x.dataset.k||'c')!==kind});kb.forEach(b=>b.onclick=()=>{kind=b.dataset.k;grp='';all=false;kb.forEach(x=>x.setAttribute('aria-pressed',x===b));topics();$('#flt').scrollLeft=0;list()});fb.forEach(b=>b.onclick=()=>{grp=b.dataset.g;all=false;fb.forEach(x=>x.setAttribute('aria-pressed',x===b));list()});$('#q').addEventListener('input',()=>{all=false;list()});$('#more').onclick=()=>{all=true;list()};list();
$('#copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($('.mail').textContent);b.textContent='Copied'}catch{b.textContent='Select the address above'}};
{const v=$('#film'),b=$('#fp');v.controls=false;b.onclick=()=>v.play();v.onplay=()=>{b.hidden=true;v.controls=true};v.onended=()=>{v.controls=false;b.hidden=false;b.textContent='Watch again'};
new IntersectionObserver(e=>{if(!e.at(-1).isIntersecting&&!v.paused)v.pause()},{threshold:.25}).observe(v)}
/* ---------- Things that move by themselves, and the guided tour ---------- */
if(!calm){
  let on=true,tour=0;const T=[];
  // step() runs every ms while the block is on screen; a touch, key or mouse over it makes it wait
  const auto=(el,ms,step)=>{if(!el)return;let seen=false,hover=false,rest=0;const wait=()=>rest=Date.now()+9000;
    new IntersectionObserver(e=>seen=e.at(-1).isIntersecting,{threshold:.3}).observe(el);
    ['pointerdown','keydown','input','wheel'].forEach(n=>el.addEventListener(n,e=>{if(e.isTrusted&&(n!=='wheel'||Math.abs(e.deltaX)>Math.abs(e.deltaY)))wait()},{passive:true}));
    el.addEventListener('pointerenter',e=>hover=e.pointerType==='mouse');el.addEventListener('pointerleave',()=>hover=false);
    el.querySelectorAll('[aria-live]').forEach(x=>{const v=x.getAttribute('aria-live');T.push(()=>x.setAttribute('aria-live',on?'off':v))});
    setInterval(()=>{if(on&&seen&&!hover&&!tour&&!document.hidden&&Date.now()>rest&&!el.querySelector(':focus-visible')&&!$('#lb').open)step()},ms)};
  const slide=(r,d)=>{const end=r.scrollLeft+r.clientWidth>=r.scrollWidth-8;if(r.scrollWidth-r.clientWidth>8)r.scrollTo({left:end?0:r.scrollLeft+d(),behavior:'smooth'})};

  auto($('#trip'),4200,()=>{const i=(cur+1)%STOPS.length,u=$('#stops'),b=u.children[i];go(i);u.scrollTo({left:b.offsetLeft-(u.clientWidth-b.offsetWidth)/2,behavior:'smooth'})});
  auto($('#about .in'),5500,()=>pick((tabs.findIndex(t=>t.getAttribute('aria-selected')==='true')+1)%tabs.length));
  auto($('#voices .in'),9000,()=>{if($('#film').paused||$('#film').ended)slide(car,()=>car.clientWidth)});
  auto($('#mt').parentNode,5500,()=>$('#mx').click());
  auto($('.top3'),4000,()=>slide($('.top3'),()=>$('.top3').firstElementChild.offsetWidth+12));
  $$('#gallery .ph').forEach(r=>auto(r,3200,()=>slide(r,()=>r.firstElementChild.offsetWidth+12)));
  auto($('.dial'),5000,()=>{dial.value=(+dial.value+1)%4;level()});

  // keep the page still while texts of different lengths change
  const even=()=>{const p=tabs.map((t,i)=>$('#p'+i)),was=p.map(x=>x.hidden);
    if($('#about').offsetHeight){p.forEach(x=>{x.style.minHeight='';x.hidden=true});let m=0;p.forEach(x=>{x.hidden=false;m=Math.max(m,x.offsetHeight);x.hidden=true});p.forEach((x,i)=>{x.style.minHeight=m+'px';x.hidden=was[i]})}
    const d=$('.dial');if(d.offsetHeight&&dial!==document.activeElement){const v=dial.value;let m=0;d.style.minHeight='';for(let i=0;i<4;i++){dial.value=i;level();m=Math.max(m,d.offsetHeight)}dial.value=v;level();d.style.minHeight=m+'px'}};
  addEventListener('resize',even);even();document.fonts?.ready.then(even);
  // measure again whenever the text itself changes size, so no empty space is left behind
  const ro=new ResizeObserver(even);tabs.forEach((t,i)=>[...$('#p'+i).children].forEach(c=>ro.observe(c)));
  $$('#chap a').forEach(a=>new MutationObserver(()=>{if(a.hasAttribute('aria-current'))even()}).observe(a,{attributes:true,attributeFilter:['aria-current']}));

  // one button to pause everything (and to stop the tour)
  const pb=document.createElement('button');pb.type='button';pb.id='pause';document.body.append(pb);
  const say=()=>{pb.dataset.m=tour?'tour':on?'pause':'play';pb.textContent=tour?'Stop tour':on?'Pause':'Play';pb.setAttribute('aria-label',tour?'Stop tour':on?'Pause all movement':'Play movement')};
  const set=v=>{on=v;document.documentElement.classList.toggle('still',!v);T.forEach(f=>f());const z=$('#ring .pz');if((z.textContent==='Pause')!==v)z.click();say()};
  const stop=()=>{if(tour){tour=0;say();if($('#lb').open)$('#lb').close()}};
  pb.onclick=()=>tour?stop():set(!on);

  // guided tour: a slide show that taps every card, tab and arrow for the viewer
  const dot=document.createElement('i');dot.id='tap';dot.setAttribute('aria-hidden','true');document.body.append(dot);
  const start=async()=>{if(!on)set(true);const id=tour=Date.now(),END={};say();
    const ok=()=>{if(tour!==id)throw END};
    const nap=async ms=>{for(let l=Date.now();ms>0;){await new Promise(r=>setTimeout(r,50));ok();const n=Date.now();if(!document.hidden)ms-=n-l;l=n}};
    const bar=()=>($('#bar').offsetHeight||62)+8,most=()=>document.documentElement.scrollHeight-innerHeight;
    const ride=(to,ms)=>new Promise((r,x)=>{const a=scrollY,t0=performance.now();to=Math.max(0,Math.min(to,most()));if(Math.abs(to-a)<4)return r();const f=t=>{if(tour!==id)return x(END);const k=Math.min(1,Math.max(0,(t-t0)/ms));scrollTo({top:a+(to-a)*(k<.5?2*k*k:1-2*(1-k)*(1-k)),behavior:'instant'});k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
    const top=e=>e.getBoundingClientRect().top+scrollY;
    const spot=e=>ride(top(e)-bar(),800);
    const see=async e=>{const b=e.getBoundingClientRect();if(b.top<bar()||b.bottom>innerHeight-12)await ride(b.top+scrollY-innerHeight*.55,600)};
    const read=e=>{const to=top(e)+e.offsetHeight-innerHeight+20,d=to-scrollY;return d>20?ride(to,Math.max(1400,d/innerHeight*4200)):nap(600)};
    const point=e=>{const b=e.getBoundingClientRect();dot.style.left=Math.max(20,Math.min(innerWidth-20,b.left+b.width/2))+'px';dot.style.top=b.top+b.height/2+'px';dot.classList.remove('go');void dot.offsetWidth;dot.classList.add('go')};
    const tap=async(e,ms)=>{if(!e||!e.offsetWidth)return;point(e);await nap(420);e.click();await nap(ms)};
    const S={
      about:async()=>{await nap(1400);for(const t of tabs.slice(1))await tap(t,2600)},
      experience:async()=>{await nap(1200);await read($('#experience'));await nap(700);await spot($('#leadership'));await nap(1800)},
      education:async()=>{const u=$('.top3');await nap(1800);if(u.scrollWidth-u.clientWidth>8)for(let i=1;i<u.children.length;i++){slide(u,()=>u.firstElementChild.offsetWidth+12);await nap(1700)}await read($('#education'));await nap(900)},
      teaching:async()=>{await nap(1600);for(const g of $$('#mg button').slice(1)){await tap(g,1900);await tap($('#mx'),1900)}},
      research:async()=>{await nap(1200);await read($('#research'));await nap(600);await spot($('.dial'));await nap(900);for(let i=0;i<4;i++){dial.value=i;level();await nap(1900)}
        const b=$('ul.ai+button');if(b){await see(b);await tap(b,700);await read($('ul.ai'));await nap(900);b.click()}},
      certificates:async()=>{await nap(1500);const n=$$('#ring .rg button')[2];for(let i=0;i<3;i++)await tap(n,1500);
        const b=$('#allc');await see(b);await tap(b,500);await spot($('#find'));await nap(900);for(const k of $$('#kind button').slice(1))await tap(k,1600);b.click()},
      voices:async()=>{car.scrollTo({left:0,behavior:'smooth'});await nap(2600);for(let i=0;i<4;i++)await tap($('#vn'),3400)},
      gallery:async()=>{for(const [k,b] of $$('#gk button').entries()){if(k)await tap(b,1300);else{b.click();await nap(1300)}
        const r=$$('#gallery .ph')[k];await tap(r.children[k?0:2],2300);$('#lb').close();await nap(500);
        for(let i=0;i<3;i++){slide(r,()=>r.clientWidth*.8);await nap(1700)}}}};
    try{
      if(innerWidth>820)await ride(0,500);else await spot($('#trip'));
      await nap(500);for(const [i,b] of $$('#stops button').entries()){go(i);const u=$('#stops');u.scrollTo({left:b.offsetLeft-(u.clientWidth-b.offsetWidth)/2,behavior:'smooth'});await nap(1900)}
      for(const c of ch){await spot($('#chap'));await nap(350);const a=$(`#chap a[href="#${c.id}"]`);await see(a);point(a);await nap(420);open(c.id);await nap(450);await spot($('#'+c.id));await S[c.id]()}
      await spot($('#contact'));await nap(600);
    }catch(e){if(e!==END)throw e}finally{dot.classList.remove('go');if(tour===id)stop()}};
  const tb=document.createElement('button');tb.type='button';tb.className='btn';tb.id='tour';tb.textContent='Play the tour';tb.onclick=start;
  const cta=$('.hero .cta');cta.firstElementChild.classList.add('o');cta.prepend(tb);
  ['wheel','touchstart','pointerdown'].forEach(n=>addEventListener(n,e=>{if(!pb.contains(e.target)&&!tb.contains(e.target))stop()},{passive:true}));
  addEventListener('keydown',e=>{if(!['Enter',' ','Tab','Shift'].includes(e.key))stop()});
  set(true);
}
}
