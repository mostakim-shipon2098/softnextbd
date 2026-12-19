
const $=(s,r=document)=>r.querySelector(s),H=(el,h)=>el.innerHTML=h;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let _c;const loadContent=()=>_c||=(async()=>{const get=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;const j=await r.json();if(Array.isArray(j.banners)&&Array.isArray(j.products))return j;throw 0}finally{clearTimeout(t)}};
try{return await get('/api/content')}catch{}try{return await get('/content.default.json')}catch{}return{banners:[],products:[]}})();
if($("#layers")){
/* hero 3D layers */
(()=>{const g=$('#layers');let h='';const L=[[330,'#7c5cff'],[250,'#4d8dff'],[170,'#38e1ff']];
const iso=(x,y,z)=>[250+(x-y)*.866,250+(x+y)*.5-z];
const nodes=[];
L.forEach(([z],i)=>{const s=170-i*18,p=[[-s,-s],[s,-s],[s,s],[-s,s]].map(([x,y])=>iso(x,y,z-170).join(',')).join(' ');
h+=`<polygon class="pl" points="${p}" style="animation:fl ${9+i*2}s ease-in-out infinite alternate"/>`;
for(let k=0;k<3;k++){nodes.push(iso((k-1)*s*.7+(i*20-20),(1-k)*s*.5*(i%2?-1:1),z-170))}});
for(let i=0;i<nodes.length-1;i++){const a=nodes[i],b=nodes[(i+3)%nodes.length];h+=`<path class="ed" d="M${a} Q${(a[0]+b[0])/2+30},${(a[1]+b[1])/2-30} ${b}"/>`}
for(let i=0;i<nodes.length;i++){nodes.slice(i+1,i+2).forEach(b=>h+=`<path class="ed" d="M${nodes[i]} L${b}"/>`)}
const c=iso(0,0,0);h+=`<circle cx="${c[0]}" cy="${c[1]}" r="60" fill="url(#cg)" opacity=".6"/>`;
nodes.forEach((n,i)=>h+=`<circle class="nd" cx="${n[0]}" cy="${n[1]}" r="${i%3?4:6}" style="animation-delay:${i*.35}s"/>`);
H(g,h);
const v=$('#viz');addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;v.style.transform=`rotateX(${-y*10}deg) rotateY(${x*14}deg) translateY(${scrollY*.05}px)`})})();


}
if($("#sv")){
/* services */
const ic=['M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12','M3 5h18v14H3zM3 9h18','M4 5h2l2 10h10l2-7H8','M8 3h8v18H8zM11 18h2','M4 20V10l8-6 8 6v10zM9 20v-6h6v6','M12 3v4M12 17v4M3 12h4M17 12h4M8 8l8 8M16 8l-8 8','M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3','M4 18l5-6 4 3 7-9M16 6h4v4'];
const S=[['Custom Software Development','Tailor-made systems that fit how your team already works.'],['Website & Web Application Development','Fast, secure web experiences that turn visitors into customers.'],['E-commerce Solutions','Sell online with stores that are easy to manage and ready to grow.'],['Mobile Application Development','Reach customers on iOS and Android with smooth native-quality apps.'],['ERP & Business Management Systems','One connected system for operations, resources and reporting.'],['AI Integration & Automation','Remove repetitive work and make faster, better-informed decisions.'],['UI/UX Design','Clear, intuitive interfaces people enjoy using.'],['Digital Marketing & SEO','Get found by the right customers and measure what works.']];
H($('#sv'),S.map((s,i)=>`<a class="sr rv" href="/contact"><svg viewBox="0 0 24 24"><path d="${ic[i]}"/></svg><h3>${s[0]}</h3><p>${s[1]}</p><em>→</em></a>`).join(''));


}
if($("#tabs")){(async()=>{
const C=await loadContent();
const bars=a=>`<div class="bars">${a.map((v,i)=>`<i style="height:${v}%;animation-delay:${i*.06}s"></i>`).join('')}</div>`;
const MOCKS={ecom:()=>`<div class="kp"><div>Orders<b>—</b></div><div>Stock<b>—</b></div><div>Customers<b>—</b></div></div>${bars([30,45,38,60,52,75,66,90,80,98])}<div class="rw">Order #0001 <s>Packed</s></div><div class="rw">Order #0002 <s>Shipped</s></div>`,
lms:()=>`<div class="kp"><div>Courses<b>—</b></div><div>Learners<b>—</b></div><div>Exams<b>—</b></div></div>${['Course module A|72','Course module B|45','Course module C|88'].map(x=>{const[a,b]=x.split('|');return`<div class="rw">${a}<s>${b}%</s></div><div class="pr"><i style="width:${b}%"></i></div>`}).join('')}`,
erp:()=>`<div class="mod"><div>Sales</div><div>Finance</div><div>HR</div><div>Stock</div><div>Projects</div><div>Reports</div></div>${bars([50,40,62,58,70,64,82])}`,
gps:()=>`<div class="map"><svg viewBox="0 0 400 290"><path d="M30 250C90 200 100 120 170 130S260 60 370 40" fill="none" stroke="var(--ac)" stroke-width="2" stroke-dasharray="6 6"/><circle class="ring" cx="260" cy="82" r="6"/><circle class="pulse" cx="260" cy="82" r="6"/></svg></div><div class="kp"><div>Live<b>●</b></div><div>Trips<b>—</b></div><div>Distance<b>—</b></div></div>`};
const P=C.products.map(p=>({n:p.name,price:p.price,bd:p.short,f:p.features||[],c:p.color||'#7c5cff',img:p.image||(p.shot!=null&&typeof IMG!=='undefined'?IMG[p.shot]:''),m:MOCKS[p.mock]}));
if(!P.length){H($('#pn'),'<p class="mut">Our products are being updated. Please check back soon.</p>');$('#gallery').hidden=true;return}
H($('#pricing'),P.map(p=>`<div class="pc rv"><div><h3>${esc(p.n)}</h3><p>${esc(p.bd)}</p></div><div class="pp"><small>Starting from</small><b>${esc(p.price)}</b></div><a class="btn mag" href="/contact?product=${encodeURIComponent(p.n)}">Get a quote</a></div>`).join(''));reveal();
const tb=$('#tabs'),pn=$('#pn');
function showP(i){const p=P[i];tb.style.setProperty('--ac',p.c);[...tb.children].forEach((b,k)=>b.setAttribute('aria-selected',k==i));
H(pn,`<div class="pn" style="--ac:${esc(p.c)}" role="tabpanel"><div><h3>${esc(p.n)}</h3><p>${esc(p.bd)}</p><p class="pline">Starting from<b>${esc(p.price)}</b></p><ul>${p.f.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><a class="btn p mag" href="/contact?product=${encodeURIComponent(p.n)}" style="background:${esc(p.c)};color:#070a1a;box-shadow:none">Get a quote</a></div><div class="pv">${p.img?`<div class="ph"><img src="${esc(p.img)}" alt="${esc(p.n)} screenshot"></div>`:''}${p.m?`<div class="mock" id="mk"><div class="mh"><i></i><i></i><i></i></div><div class="mbody">${p.m()}</div></div>`:''}${!p.img&&!p.m?`<div class="mock"><div class="mbody" style="place-content:center;min-height:260px"><h3>${esc(p.n)}</h3></div></div>`:''}</div></div>`);
const m=$('#mk');if(m){m.onpointermove=e=>{const r=m.getBoundingClientRect();m.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*10}deg)`};m.onpointerleave=()=>m.style.transform=''}mag()}
H(tb,P.map((p,i)=>`<button class="tab" role="tab" data-i="${i}">${esc(p.n.replace('Learning Management System','LMS').replace(' Platform','').replace(' GPS Tracking',' GPS'))}</button>`).join(''));
tb.onclick=e=>{const b=e.target.closest('.tab');b&&showP(+b.dataset.i)};
const gt=P.filter(p=>p.img),fr=p=>`<div class="ph" style="--ac:${esc(p.c)}"><img src="${esc(p.img)}" alt="${esc(p.n)} screen" loading="lazy"></div>`;
if(!gt.length)$('#gallery').hidden=true;
H($('#gl'),gt.map((p,i)=>`<button class="gt rv" data-i="${i}" aria-label="Enlarge ${esc(p.n)}">${fr(p)}<span>${esc(p.n)}</span></button>`).join(''));
reveal();
const lb=$('#lb');$('#gl').onclick=e=>{const b=e.target.closest('.gt');if(!b)return;const p=gt[+b.dataset.i];H($('#lbc'),`<div class="lbi">${fr(p)}</div><p>${esc(p.n)}</p>`);lb.showModal()};
$('#lbx').onclick=()=>lb.close();lb.onclick=e=>{if(e.target===lb)lb.close()};
showP(0);
})()}
if($('#hst')){(async()=>{
const L=(await loadContent()).banners,T=$('#hst'),D=$('#hsd'),hs=$('#hs');
if(!L.length){hs.hidden=true;return}
const G=['linear-gradient(120deg,#2a1a6e,#0c1128 60%,#0a3a55)','linear-gradient(120deg,#0c2a5e,#0c1128 60%,#2a1a6e)','linear-gradient(120deg,#0a3a3a,#0c1128 60%,#2a1a6e)'];
H(T,L.map((b,i)=>`<div class="hs-s${i?'':' on'}" style="background:${b.image?`linear-gradient(90deg,rgba(7,10,26,.82),rgba(7,10,26,.25)),url('${esc(b.image)}') center/cover`:G[i%3]}" aria-hidden="${i?'true':'false'}"><div class="hs-c"><h2>${esc(b.title)}</h2>${b.subtitle?`<p>${esc(b.subtitle)}</p>`:''}${b.link&&b.cta?`<a class="btn p mag" href="${esc(b.link)}">${esc(b.cta)}</a>`:''}</div></div>`).join(''));
H(D,L.map((_,i)=>`<button aria-label="Go to slide ${i+1}" data-i="${i}"></button>`).join(''));
const S=[...T.children];let n=0,tm;
const go=i=>{n=(i+S.length)%S.length;S.forEach((s,k)=>{s.classList.toggle('on',k===n);s.setAttribute('aria-hidden',k!==n)});[...D.children].forEach((d,k)=>d.setAttribute('aria-current',k===n))};
const auto=()=>{clearInterval(tm);if(S.length>1&&!matchMedia('(prefers-reduced-motion:reduce)').matches)tm=setInterval(()=>go(n+1),6000)};
D.onclick=e=>{const b=e.target.closest('button');if(b){go(+b.dataset.i);auto()}};
$('.hs-prev').onclick=()=>{go(n-1);auto()};$('.hs-next').onclick=()=>{go(n+1);auto()};
hs.onmouseenter=()=>clearInterval(tm);hs.onmouseleave=auto;hs.onfocusin=()=>clearInterval(tm);hs.onfocusout=auto;
let x0=null;hs.onpointerdown=e=>x0=e.clientX;hs.onpointerup=e=>{if(x0!==null&&Math.abs(e.clientX-x0)>50){go(n+(e.clientX<x0?1:-1));auto()}x0=null};
if(S.length<2)hs.classList.add('single');go(0);auto();mag();
})()}
if($("#why")){
/* why */
const W=[['Business-focused solutions','We start from your goals and measure success by outcomes.'],['Scalable architecture','Foundations that handle growth without a rebuild.'],['Experienced development team','Engineers and designers who’ve shipped real systems.'],['Reliable technical support','Help that stays available after launch.'],['Transparent communication','Clear updates, honest timelines, no surprises.'],['Long-term partnership','We grow with you, release after release.']];
H($('#why'),W.map(w=>`<div class="why rv"><h3>${w[0]}</h3><p>${w[1]}</p></div>`).join(''));


}
if($("#stp")){
/* process */
const T=[['Discover','Understand your business and requirements.'],['Strategize','Plan the right technology and solution.'],['Design','Create intuitive and engaging experiences.'],['Develop','Build scalable and reliable systems.'],['Launch','Deploy, test, and deliver.'],['Support','Maintain, optimize, and grow.']];
const stp=$('#stp');H(stp,T.map((t,i)=>`<button class="st" role="tab" data-i="${i}"><span>0${i+1}</span>${t[0]}</button>`).join(''));
function pr(i){[...stp.children].forEach((b,k)=>{b.setAttribute('aria-selected',k==i);b.classList.toggle('d',k<i)});stp.style.setProperty('--p',i/5);$('#pd').textContent=T[i][1]}
stp.onclick=e=>{const b=e.target.closest('.st');b&&pr(+b.dataset.i)};pr(0);


}
/* theme */
const th=$('#tg'),rt=document.documentElement;
function setT(t){rt.dataset.theme=t;th.textContent=t=='light'?'☾':'☀';th.setAttribute('aria-label',t=='light'?'Switch to dark theme':'Switch to light theme');try{localStorage.setItem('snb-theme',t)}catch(e){}}
th.onclick=()=>setT(rt.dataset.theme=='light'?'dark':'light');setT(rt.dataset.theme||'dark');
if($("#lead")){
/* lead form */
$('#lead').onsubmit=async e=>{e.preventDefault();const fm=e.target,f=fm.elements,n=f.n.value.trim(),p=f.p.value.trim(),d=f.d.value.trim(),s=$('#fs'),bt=fm.querySelector('button');
if(!n||!/^[+\d][\d\s-]{6,}$/.test(p)||d.length<10){s.textContent='Please enter your name, a valid phone number and a short project description.';return}
bt.disabled=true;s.textContent='Sending…';
try{const r=await fetch('https://formsubmit.co/ajax/mysoftnextbd@gmail.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:n,phone:p,message:d,_subject:'New project enquiry from '+n,_template:'table',_captcha:'false'})});
const j=await r.json();if(!r.ok||j.success===false||j.success==='false')throw 0;fm.reset();s.textContent='Thank you, '+n+'! We’ve received your details and will contact you soon.'}
catch(x){s.innerHTML='Sorry, we couldn’t send it right now. Please call <a href="tel:+8801852160679">01852160679</a> or email mysoftnextbd@gmail.com.'}
bt.disabled=false};


const pq=new URLSearchParams(location.search).get('product');if(pq)$('#lead').elements.d.value='I am interested in: '+pq.slice(0,80)+'\n';

}
if($("#tc")){
/* testimonials */
const Q=['Placeholder testimonial: genuine client feedback will appear here once it has been collected and approved.','Placeholder testimonial: a short quote about working with SoftNextBD will be shown in this space.','Placeholder testimonial: this slot is reserved for a real client’s words and name.'];
H($('#tc'),Q.map((q,i)=>`<div class="tq ${i?'':'on'}"><blockquote>“${q}”</blockquote><p>Client name, company · placeholder</p></div>`).join(''));
const dots=$('#dots');H(dots,Q.map((_,i)=>`<button aria-label="Testimonial ${i+1}" data-i="${i}"></button>`).join(''));
let ti=0,tm;function tsh(i){ti=i;document.querySelectorAll('.tq').forEach((e,k)=>e.classList.toggle('on',k==i));[...dots.children].forEach((b,k)=>b.setAttribute('aria-current',k==i))}
dots.onclick=e=>{const b=e.target.closest('button');if(b){tsh(+b.dataset.i);clearInterval(tm)}};tsh(0);tm=setInterval(()=>tsh((ti+1)%Q.length),6000);


}
/* shared */
const nav=$('#nav');addEventListener('scroll',()=>nav.classList.toggle('s',scrollY>30),{passive:true});
const mb=$('#mb'),lk=$('#links');mb.onclick=()=>{const o=lk.classList.toggle('o');mb.setAttribute('aria-expanded',o);mb.textContent=o?'✕':'☰'};
lk.onclick=e=>{if(e.target.closest('a')){lk.classList.remove('o');mb.textContent='☰'}};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
const reveal=()=>document.querySelectorAll('.rv:not(.in)').forEach(e=>io.observe(e));reveal();
function mag(){document.querySelectorAll('.mag').forEach(b=>{if(b._m)return;b._m=1;b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')})}mag();
const cu=$('.cur');let cx=0,cy=0,tx=0,ty=0;addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY});
(function l(){cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;cu.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(l)})();
document.addEventListener('pointerover',e=>cu.classList.toggle('h',!!e.target.closest('a,button')));

document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&/^\/contact(\.html)?$/.test(a.pathname)&&/^\/contact(\.html)?$/.test(location.pathname)&&a.origin===location.origin&&!a.search&&$('#lead')){e.preventDefault();const f=$('#lead');f.scrollIntoView({behavior:'smooth',block:'center'});f.elements.n.focus({preventScroll:true});return}if(!a||a.target||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.origin!==location.origin||a.pathname===location.pathname)return;e.preventDefault();document.body.classList.add('out');setTimeout(()=>location.href=a.href,220)});
addEventListener('pageshow',()=>document.body.classList.remove('out'));
