"use strict";
// Library of shiurim (#all) and a swipeable right-to-left deck per shiur (#shiur-N).
// The text lives in data/shiurim.json.
fetch("data/shiurim.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(D=>{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STAGE={'א':'אלוהים, בריאה ותבונה','ב':'תורה, נבואה ומצוות','ג':'בחירה, רע ומידות','ד':'נפש, ישראל וגאולה'};
const TAG={tanach:'מקרא',chazal:'חז"ל',rishonim:'ראשונים',kabbalah:'קבלה, מוסר וחסידות',modern:'העת החדשה',dispute:'המחלוקת',reflect:'למחשבה',preview:'מפת השיעור'};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const norm=s=>s.replace(/["'״׳]/g,'').toLowerCase();
const hay=D.map(l=>norm([l.title,l.subtitle,l.label,...l.cards.flatMap(c=>[c.t,c.sub||'',...(c.pts||[]).map(p=>p.h)])].join(' ')));
let cur=0,deck=null,L=null,saved=[],cards=[],size=get('mi-size',1),libY=0;
const SIZES=[.9,1,1.15,1.3,1.5,1.75];
function library(){
  const q=norm($('q').value.trim());
  $('shelves').innerHTML=Object.keys(STAGE).map(s=>{
    const T=D.map((l,i)=>[l,i]).filter(([l,i])=>l.category===s&&hay[i].includes(q));
    return T.length?`<h2 class="stagehead">${STAGE[s]}</h2><div class="grid">${T.map(([l,i])=>`<a class="tile g${i%4}" href="#${l.id}"><small>${l.label} · ${l.minutes} דק׳</small><h3>${esc(l.title)}</h3><p>${esc(l.subtitle)}</p></a>`).join('')}</div>`:''}).join('')||'<p class="note">לא נמצא שיעור מתאים. נסו שם של הוגה או ספר.</p>';
}
const pts=a=>`<ul class="pts">${a.map(p=>`<li><b>${esc(p.h)}</b>${esc(p.d)}</li>`).join('')}</ul>`;
function html(c,i){
  if(c.k==='cover')return `<span class="tag">${L.label} · ${STAGE[L.category]}</span><h2>${esc(L.title)}</h2><p>${esc(L.subtitle)}</p>`;
  return `<span class="tag">${TAG[c.k]}</span><h2>${esc(c.t)}</h2>${c.q?`<blockquote class="${c.q.length>170?'long':''}">${esc(c.q)}</blockquote>`:''}`+
   (c.src?`<a class="src" href="${esc(c.src)}" target="_blank" rel="noopener">${esc(c.sub)} ↗</a>`:c.sub?`<span class="src">${esc(c.sub)}</span>`:'')+
   (c.b?`<p>${esc(c.b)}</p>`:'')+(c.pts?pts(c.pts):'')+(c.next?`<p class="next">${esc(c.next)}</p>`:'')+
   (c.k==='preview'?'':`<div class="foot"><span>${esc(L.title)}</span><button class="save" data-i="${i}" aria-pressed="${saved.includes(i)}">${saved.includes(i)?'נשמר':'שמירה'}</button></div>`);
}
function open(l){
  L=l;saved=get('mi-saved-'+l.id,[]);if(!$('lib').hidden)libY=scrollY;
  deck=[{k:'cover'},...l.cards];
  $('stage').innerHTML=deck.map((c,i)=>`<article class="card ${c.k}" aria-label="כרטיס ${i+1}">${html(c,i)}</article>`).join('');
  $('bars').innerHTML='<span></span>'.repeat(deck.length);cards=[...$('stage').children];
  $('lib').hidden=true;$('app').hidden=false;document.body.classList.add('reading');scrollTo(0,0);show(0);
}
function close(){library();deck=null;$('app').hidden=true;$('lib').hidden=false;document.body.classList.remove('reading');scrollTo(0,libY)}
function show(n){
  cur=Math.max(0,Math.min(deck.length-1,n));
  cards.forEach((c,i)=>{c.classList.toggle('past',i<cur);c.classList.toggle('ahead',i>cur);c.setAttribute('aria-hidden',i!==cur)});
  [...$('bars').children].forEach((b,i)=>b.className=i<=cur?'done':'');
  $('count').textContent=(cur+1)+' / '+deck.length;$('prev').disabled=!cur;
  const nx=D[D.indexOf(L)+1];
  $('next').textContent=!cur?'מתחילים':cur<deck.length-1?'הבא':nx?'לשיעור הבא: '+nx.title:'לכל השיעורים';
}
function setSize(n){size=Math.max(0,Math.min(SIZES.length-1,n));$('app').style.setProperty('--fs',SIZES[size]);$('smaller').disabled=!size;$('larger').disabled=size===SIZES.length-1;put('mi-size',size)}
function fwd(){if(cur<deck.length-1)return show(cur+1);const nx=D[D.indexOf(L)+1];location.hash=nx?nx.id:'all'}
function route(){const l=D.find(x=>x.id===location.hash.slice(1));l?open(l):close()}
$('q').addEventListener('input',library);
$('smaller').onclick=()=>setSize(size-1);$('larger').onclick=()=>setSize(size+1);
$('prev').onclick=()=>show(cur-1);$('next').onclick=fwd;$('home').onclick=()=>location.hash='all';
addEventListener('keydown',e=>{if(!deck)return;if(e.key==='ArrowLeft'&&cur<deck.length-1)show(cur+1);if(e.key==='ArrowRight')show(cur-1);if(e.key==='Escape')location.hash='all'});
const st=$('stage');
st.addEventListener('click',e=>{const s=e.target.closest('.save');if(!s)return;const i=+s.dataset.i;saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i];const on=saved.includes(i);s.setAttribute('aria-pressed',on);s.textContent=on?'נשמר':'שמירה';put('mi-saved-'+L.id,saved)});
let sx=null,sy=0,lock=null;
const down=(x,y)=>{sx=x;sy=y;lock=null},move=(x,y,e)=>{if(sx===null)return;const dx=x-sx,dy=y-sy;if(!lock&&(Math.abs(dx)>8||Math.abs(dy)>8))lock=Math.abs(dx)>Math.abs(dy)?'x':'y';if(lock!=='x')return;if(e.cancelable)e.preventDefault();const c=cards[cur];c.style.transition='none';c.style.transform=`translateX(${dx}px) rotate(${dx/30}deg)`},
up=x=>{if(sx===null)return;const dx=x-sx,h=lock==='x',c=cards[cur];c.style.transition=c.style.transform='';sx=null;if(h&&Math.abs(dx)>60){if(dx<0)show(cur-1);else if(cur<deck.length-1)show(cur+1)}};
st.addEventListener('touchstart',e=>down(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
st.addEventListener('touchmove',e=>move(e.touches[0].clientX,e.touches[0].clientY,e),{passive:false});
st.addEventListener('touchend',e=>up(e.changedTouches[0].clientX));st.addEventListener('touchcancel',()=>sx!==null&&up(sx));
st.addEventListener('mousedown',e=>{if(!e.target.closest('.save,a'))down(e.clientX,e.clientY)});
addEventListener('mousemove',e=>move(e.clientX,e.clientY,e));addEventListener('mouseup',e=>up(e.clientX));
addEventListener('hashchange',route);setSize(size);library();route();
}).catch(()=>{document.getElementById("shelves").innerHTML='<p class="note">השיעורים לא נטענו. רעננו את הדף ונסו שוב.</p>'});
