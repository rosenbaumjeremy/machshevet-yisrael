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
  setListening(false);
  L=l;saved=get('mi-saved-'+l.id,[]);if(!$('lib').hidden)libY=scrollY;
  deck=[{k:'cover'},...l.cards];
  $('stage').innerHTML=deck.map((c,i)=>`<article class="card ${c.k}" aria-label="כרטיס ${i+1}">${html(c,i)}</article>`).join('');
  $('bars').innerHTML='<span></span>'.repeat(deck.length);cards=[...$('stage').children];
  $('lib').hidden=true;$('app').hidden=false;document.body.classList.add('reading');scrollTo(0,0);show(0);
}
function close(){setListening(false);library();deck=null;$('app').hidden=true;$('lib').hidden=false;document.body.classList.remove('reading');scrollTo(0,libY)}
function show(n){
  const was=cur;cur=Math.max(0,Math.min(deck.length-1,n));
  cards.forEach((c,i)=>{c.classList.toggle('past',i<cur);c.classList.toggle('ahead',i>cur);c.setAttribute('aria-hidden',i!==cur)});
  [...$('bars').children].forEach((b,i)=>b.className=i<=cur?'done':'');
  $('count').textContent=(cur+1)+' / '+deck.length;$('prev').disabled=!cur;
  const nx=D[D.indexOf(L)+1];
  $('next').textContent=!cur?'מתחילים':cur<deck.length-1?'הבא':nx?'לשיעור הבא':'לכל השיעורים';
  if(listening&&(cur!==was||segAt>=segs.length))readFrom(0);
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

// Read aloud: the device's own Hebrew voice reads the card, lights up the part being read and moves on
// to the next card until the deck ends. If one way of speaking fails, the next is tried.
const TTS='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?speechSynthesis:null;
const RATES=[.8,1,1.2,1.4,1.7];
let listening=false,gen=0,rate=RATES.includes(get('mi-rate',1))?get('mi-rate',1):1,segs=[],segAt=0,ways=[],way=0,silences=0,watch=0,utter=null;
function pickVoice(){
  const vs=TTS.getVoices().filter(v=>/^(he|iw)(-|_|$)/i.test(v.lang)),last=get('mi-voice','');
  const rank=v=>(v.name===last?-10:0)+(/natural|neural|premium|enhanced/i.test(v.name)?0:1)+(v.localService===false?2:0);
  ways=[{voice:null,lang:'he-IL'},...vs.sort((a,b)=>rank(a)-rank(b)).slice(0,5).map(v=>({voice:v,lang:v.lang})),{voice:null,lang:'iw-IL'}];
  const w=ways.findIndex((x,i)=>i&&x.voice&&x.voice.name===last);if(w>0)ways.unshift(ways.splice(w,1)[0]);
  way=0;
}
// what is spoken differs a little from what is written: God's name and an old abbreviation are read in full
const spoken=t=>t.replace(/↗/g,'').replace(/(^|[\s(])([בלמושכ]?)ה['׳](?=$|[\s.,:;?!)])/g,'$1$2השם').replace(/ית׳/g,'יתברך').replace(/\s+/g,' ').trim();
// sentence-sized pieces: some browsers stop after about 15 seconds in one go
const chunks=t=>(spoken(t).match(/[^.!?;:]+[.!?;:]*["”)\]]*\s*|.+$/g)||[]).reduce((a,x)=>{const l=a[a.length-1];l&&(l+x).length<170?a[a.length-1]=l+x:a.push(x);return a},[]).map(x=>x.trim()).filter(Boolean);
function mark(el){document.querySelectorAll('.speaking').forEach(x=>x.classList.remove('speaking'));if(el){el.classList.add('speaking');el.scrollIntoView({block:'nearest',behavior:'smooth'})}}
function speak(g){
  if(g!==gen||!listening)return;
  if(segAt>=segs.length)return cur<deck.length-1?show(cur+1):setListening(false);
  const x=segs[segAt],w=ways[way],u=new SpeechSynthesisUtterance(x.t);let started=false;
  if(w.voice)u.voice=w.voice;u.lang=w.lang;u.rate=rate;
  u.onstart=()=>{started=true;silences=0;put('mi-voice',w.voice?w.voice.name:'')};
  u.onend=()=>{if(g===gen){clearTimeout(watch);segAt++;speak(g)}};
  const fail=quiet=>{
    if(g!==gen)return;clearTimeout(watch);if(quiet)silences++;
    if(way<ways.length-1&&silences<2){way++;TTS.cancel();setTimeout(()=>speak(g),150);return}
    setListening(false);toast('ההקראה לא התחילה במכשיר הזה. ייתכן שחסר קול בעברית. באנדרואיד: הגדרות, נגישות, פלט טקסט לדיבור, ושם להתקין נתוני קול בעברית. באייפון: הגדרות, נגישות, תוכן מוקרא, קולות, עברית.');
  };
  u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')fail(false)};
  utter=u;mark(x.el);TTS.speak(u);   // utter keeps a reference, or Chrome may drop the events
  clearTimeout(watch);watch=setTimeout(()=>{if(!started&&g===gen&&!TTS.speaking)fail(true)},4000);
}
function readFrom(i){
  const g=++gen;segs=[];segAt=i;
  cards[cur].querySelectorAll('h2,blockquote,.src,p,.pts li').forEach(el=>{
    const b=el.matches('li')&&el.querySelector('b'),t=b?b.textContent+': '+el.textContent.slice(b.textContent.length):el.textContent;
    chunks(t).forEach(t=>segs.push({el,t}))});
  if(TTS.speaking||TTS.pending){TTS.cancel();setTimeout(()=>speak(g),80)}else speak(g);   // the first start must stay inside the tap on iPhone
}
function setListening(on){
  listening=on&&!!TTS&&!!deck;
  if(listening){silences=0;pickVoice();$('toast').hidden=true}else{gen++;clearTimeout(watch);if(TTS)TTS.cancel();mark(null)}
  const b=$('listen');b.setAttribute('aria-pressed',listening);b.querySelector('span').textContent=listening?'עצירה':'האזנה';
  $('rate').hidden=!listening;if(listening)readFrom(0);
}
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,14000)}
$('toast').onclick=()=>$('toast').hidden=true;
if(TTS){
  $('listen').hidden=false;TTS.getVoices();$('rate').textContent=rate+'×';
  $('listen').onclick=()=>setListening(!listening);
  $('rate').onclick=()=>{rate=RATES[(RATES.indexOf(rate)+1)%RATES.length];$('rate').textContent=rate+'×';put('mi-rate',rate);if(listening)readFrom(segAt)};
  addEventListener('pagehide',()=>setListening(false));
}
addEventListener('hashchange',route);setSize(size);library();route();
}).catch(()=>{document.getElementById("shelves").innerHTML='<p class="note">השיעורים לא נטענו. רעננו את הדף ונסו שוב.</p>'});
