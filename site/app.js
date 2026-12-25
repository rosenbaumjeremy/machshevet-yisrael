"use strict";
// Library of shiurim (#all) and a swipeable deck per shiur (#shiur-N), in Hebrew or English (?lang=en).
// The text lives in data/shiurim.json and data/shiurim-en.json: the same shiurim and cards, in the same order.
const getJson=f=>fetch(f).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
(window.SHIURIM?Promise.resolve(window.SHIURIM):Promise.all([getJson("data/shiurim.json"),getJson("data/shiurim-en.json")])).then(([HE,EN])=>{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const UI={
he:{dir:'rtl',data:HE,title:'מחשבת ישראל',lede:'שלושים שיעורים קצרים. בכל אחד מקורות שעונים זה לזה, ובסופו כרטיס שאומר היכן הם חלוקים.',
 legend:'<i class="qt">"כתב נטוי"</i> הוא לשון המקור. כל השאר הוא הסבר שלנו.',quote:'לשון המקור',para:'פרפרזה, לא ציטוט',
 note:'כתב נטוי הוא לשון המקור, וכל השאר הוא הסבר שלנו. המקורות הקלאסיים מצוטטים מספריא, ומורה נבוכים בתרגום אבן תיבון. הוגים מודרניים מובאים בפרפרזה ומסומנים כך. לפני הוראה כדאי לבדוק אותם במקור.',
 q:'חיפוש נושא, הוגה או מקור',none:'לא נמצא שיעור מתאים. נסו שם של הוגה או ספר.',min:'דק׳',home:'→ השיעורים',other:'English',otherShort:'EN',otherAria:'Switch to English',
 stage:{'א':'אלוהים, בריאה ותבונה','ב':'תורה, נבואה ומצוות','ג':'בחירה, רע ומידות','ד':'נפש, ישראל וגאולה','ה':'תורה וסמכות','ו':'עבודת ה\' וחיי המעשה'},
 tag:{tanach:'מקרא',chazal:'חז"ל',rishonim:'ראשונים',kabbalah:'קבלה, מוסר וחסידות',modern:'העת החדשה',dispute:'המחלוקת',reflect:'למחשבה',preview:'מפת השיעור'},
 save:'שמירה',saved:'נשמר',start:'מתחילים',next:'הבא',prev:'הקודם',nextShiur:'לשיעור הבא',all:'לכל השיעורים',listen:'האזנה',stop:'עצירה',rate:'מהירות ההקראה',smaller:'הקטנת הטקסט',larger:'הגדלת הטקסט',card:'כרטיס',
 fail:'ההקראה לא התחילה במכשיר הזה. ייתכן שחסר קול בעברית. באנדרואיד: הגדרות, נגישות, פלט טקסט לדיבור, ושם להתקין נתוני קול בעברית. באייפון: הגדרות, נגישות, תוכן מוקרא, קולות, עברית.'},
en:{dir:'ltr',data:EN,title:'Jewish Thought',lede:'Thirty short shiurim. In each, the sources answer one another, and a closing card says where they disagree.',
 legend:'<i class="qt">"Words in italics"</i> are the source\'s own, in our translation. Everything else is our explanation.',quote:'Quotation',para:'Paraphrase, not a quotation',
 note:'Words in italics are the source\'s own, and everything else is our explanation. Classical sources are quoted from Sefaria with our own English translations, and the Guide of the Perplexed from Ibn Tibbon\'s Hebrew. Modern thinkers are paraphrased and marked as such. Check them against the originals before teaching.',
 q:'Search a topic, thinker or source',none:'No shiur matches. Try the name of a thinker or a book.',min:'min',home:'← All shiurim',other:'עברית',otherShort:'עב',otherAria:'מעבר לעברית',
 stage:{'א':'God, creation and reason','ב':'Torah, prophecy and mitzvot','ג':'Freedom, evil and character','ד':'Soul, Israel and redemption','ה':'Torah and authority','ו':'Serving God in practice'},
 tag:{tanach:'Bible',chazal:'The Sages',rishonim:'Medieval',kabbalah:'Kabbalah, Musar and Hasidism',modern:'Modern',dispute:'The dispute',reflect:'To think about',preview:'Map of the shiur'},
 save:'Save',saved:'Saved',start:'Start reading',next:'Next',prev:'Back',nextShiur:'Next shiur',all:'All shiurim',listen:'Listen',stop:'Stop',rate:'Reading speed',smaller:'Smaller text',larger:'Larger text',card:'Card',
 fail:'Reading aloud could not start on this device. It may have no English voice. On Android: Settings, Accessibility, Text-to-speech output, and install English voice data. On iPhone: Settings, Accessibility, Spoken Content, Voices, English.'}};
// A source's own words, in double quotation marks, are set in italics. Our own phrases use ‘single’ marks. Letters like ה or ש may stand
// before an opening mark in Hebrew, and the mark inside an abbreviation (רמב"ם) is not a quotation.
const QUOTE=/(^|[\s(\[–—\-\/:])([ושהבלכמ]{0,4})"([^"\s](?:[^"]|"(?=[א-ת]))*?)"(?=[\s.,;:?!)\]–—\-]|$)/g;
const rich=s=>{let o='',at=0;for(const m of String(s).matchAll(QUOTE)){const i=m.index+m[1].length+m[2].length;o+=esc(s.slice(at,i))+`<i class="qt">${esc('"'+m[3]+'"')}</i>`;at=m.index+m[0].length}return o+esc(s.slice(at))};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const norm=s=>s.replace(/["'״׳]/g,'').toLowerCase();
const index=()=>hay=D.map(l=>norm([l.title,l.subtitle,l.label,...l.cards.flatMap(c=>[c.t,c.sub||'',...(c.pts||[]).map(p=>p.h)])].join(' ')));
const asked=new URLSearchParams(location.search).get('lang');
let lang=UI[asked]?asked:UI[get('mi-lang','he')]?get('mi-lang','he'):'he',U=UI[lang],D=U.data,hay=[];
let cur=0,deck=null,L=null,saved=[],cards=[],size=get('mi-size',1),libY=0;
const SIZES=[.9,1,1.15,1.3,1.5,1.75];
function library(){
  const q=norm($('q').value.trim());
  $('shelves').innerHTML=Object.keys(U.stage).map(s=>{
    const T=D.map((l,i)=>[l,i]).filter(([l,i])=>l.category===s&&hay[i].includes(q));
    return T.length?`<h2 class="stagehead">${U.stage[s]}</h2><div class="grid">${T.map(([l,i])=>`<a class="tile g${i%4}" href="#${l.id}"><small>${l.label} · ${l.minutes} ${U.min}</small><h3>${esc(l.title)}</h3><p>${esc(l.subtitle)}</p></a>`).join('')}</div>`:''}).join('')||`<p class="note">${U.none}</p>`;
}
const pts=a=>`<ul class="pts">${a.map(p=>`<li><b>${esc(p.h)}</b>${rich(p.d)}</li>`).join('')}</ul>`;
// The second card: numbered steps, each opening its source card. Card 0 is the cover and card 1 this map, so step n is card n+2
const path=a=>`<ol class="path">${a.map((p,n)=>`<li><button data-go="${n+2}"><span class="num" aria-hidden="true">${n+1}</span><span><b>${esc(p.d)}</b><small>${esc(p.h)}</small></span></button></li>`).join('')}</ol>`;
function html(c,i){
  if(c.k==='cover')return `<span class="tag">${L.label} · ${U.stage[L.category]}</span><h2>${esc(L.title)}</h2><p>${esc(L.subtitle)}</p><p class="legend">${U.legend}</p>`;
  if(c.k==='preview')return `<h2>${esc(c.t)}</h2><p>${esc(c.b)}</p>${path(c.pts)}`;
  return `<span class="tag">${U.tag[c.k]}</span><h2>${esc(c.t)}</h2>${!c.q?c.sub?`<small class="kind">${U.para}</small>`:'':c.k==='reflect'?`<p class="ask">${rich(c.q)}</p>`:`<small class="kind">${U.quote}</small><blockquote class="${c.q.length>170?'long':''}">${esc(c.q)}</blockquote>`}${c.orig?`<p class="orig" lang="he" dir="rtl">${esc(c.orig)}</p>`:''}`+
   (c.src?`<a class="src" href="${esc(c.src)}" target="_blank" rel="noopener">${esc(c.sub)} ↗</a>`:c.sub?`<span class="src">${esc(c.sub)}</span>`:'')+
   (c.b?`<p>${rich(c.b)}</p>`:'')+(c.b2?`<p>${rich(c.b2)}</p>`:'')+(c.pts?pts(c.pts):'')+(c.next?`<p class="next">${rich(c.next)}</p>`:'')+
   `<div class="foot"><span>${esc(L.title)}</span><button class="save" data-i="${i}" aria-pressed="${saved.includes(i)}">${saved.includes(i)?U.saved:U.save}</button></div>`;
}
function open(l){
  setListening(false);
  L=l;saved=get('mi-saved-'+l.id,[]);if(!$('lib').hidden)libY=scrollY;
  deck=[{k:'cover'},...l.cards];
  $('stage').innerHTML=deck.map((c,i)=>`<article class="card ${c.k}" aria-label="${U.card} ${i+1}">${html(c,i)}</article>`).join('');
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
  $('next').textContent=!cur?U.start:cur<deck.length-1?U.next:nx?U.nextShiur:U.all;
  if(listening&&(cur!==was||segAt>=segs.length))readFrom(0);
}
function setLang(l){
  const at=deck?cur:-1;setListening(false);lang=l;U=UI[l];D=U.data;put('mi-lang',l);index();
  const h=document.documentElement;h.lang=l;h.dir=U.dir;document.title=U.title;
  $('title').textContent=U.title;$('lede').textContent=U.lede;$('note').textContent=U.note;$('q').placeholder=U.q;$('q').setAttribute('aria-label',U.q);
  $('home').textContent=U.home;$('prev').textContent=U.prev;$('listen').querySelector('span').textContent=U.listen;
  for(const [i,k] of [['rate','rate'],['smaller','smaller'],['larger','larger']])$(i).setAttribute('aria-label',U[k]);
  $('smaller').textContent=l==='he'?'א−':'A−';$('larger').textContent=l==='he'?'א+':'A+';
  $('lang').textContent=U.other;$('langDeck').textContent=U.otherShort;for(const i of ['lang','langDeck']){$(i).setAttribute('aria-label',U.otherAria);$(i).lang=l==='he'?'en':'he'}
  library();
  if(at>=0){open(D.find(x=>x.id===L.id));show(at)}
}
function setSize(n){size=Math.max(0,Math.min(SIZES.length-1,n));$('app').style.setProperty('--fs',SIZES[size]);$('smaller').disabled=!size;$('larger').disabled=size===SIZES.length-1;put('mi-size',size)}
function fwd(){if(cur<deck.length-1)return show(cur+1);const nx=D[D.indexOf(L)+1];location.hash=nx?nx.id:'all'}
function route(){const l=D.find(x=>x.id===location.hash.slice(1));l?open(l):close()}
$('q').addEventListener('input',library);
$('lang').onclick=$('langDeck').onclick=()=>setLang(lang==='he'?'en':'he');
$('smaller').onclick=()=>setSize(size-1);$('larger').onclick=()=>setSize(size+1);
$('prev').onclick=()=>show(cur-1);$('next').onclick=fwd;$('home').onclick=()=>location.hash='all';
addEventListener('keydown',e=>{if(!deck)return;const f=U.dir==='rtl'?'ArrowLeft':'ArrowRight',b=U.dir==='rtl'?'ArrowRight':'ArrowLeft';if(e.key===f&&cur<deck.length-1)show(cur+1);if(e.key===b)show(cur-1);if(e.key==='Escape')location.hash='all'});
const st=$('stage');
st.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go){if(!(e.detail&&lock==='x'))show(+go.dataset.go);return}const s=e.target.closest('.save');if(!s)return;const i=+s.dataset.i;saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i];const on=saved.includes(i);s.setAttribute('aria-pressed',on);s.textContent=on?U.saved:U.save;put('mi-saved-'+L.id,saved)});
let sx=null,sy=0,lock=null;
const down=(x,y)=>{sx=x;sy=y;lock=null},move=(x,y,e)=>{if(sx===null)return;const dx=x-sx,dy=y-sy;if(!lock&&(Math.abs(dx)>8||Math.abs(dy)>8))lock=Math.abs(dx)>Math.abs(dy)?'x':'y';if(lock!=='x')return;if(e.cancelable)e.preventDefault();const c=cards[cur];c.style.transition='none';c.style.transform=`translateX(${dx}px) rotate(${dx/30}deg)`},
up=x=>{if(sx===null)return;const dx=x-sx,h=lock==='x',c=cards[cur];c.style.transition=c.style.transform='';sx=null;if(h&&Math.abs(dx)>60){if((dx<0)===(U.dir==='rtl'))show(cur-1);else if(cur<deck.length-1)show(cur+1)}};
st.addEventListener('touchstart',e=>down(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
st.addEventListener('touchmove',e=>move(e.touches[0].clientX,e.touches[0].clientY,e),{passive:false});
st.addEventListener('touchend',e=>up(e.changedTouches[0].clientX));st.addEventListener('touchcancel',()=>sx!==null&&up(sx));
st.addEventListener('mousedown',e=>{if(!e.target.closest('.save,a'))down(e.clientX,e.clientY)});
addEventListener('mousemove',e=>move(e.clientX,e.clientY,e));addEventListener('mouseup',e=>up(e.clientX));

// Read aloud: the device's own Hebrew or English voice reads the card, lights up the part being read and moves on
// to the next card until the deck ends. If one way of speaking fails, the next is tried.
const TTS='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?speechSynthesis:null;
const RATES=[.8,1,1.2,1.4,1.7];
let listening=false,gen=0,rate=RATES.includes(get('mi-rate',1))?get('mi-rate',1):1,segs=[],segAt=0,ways=[],way=0,silences=0,watch=0,utter=null;
function pickVoice(){
  const vs=TTS.getVoices().filter(v=>(lang==='he'?/^(he|iw)(-|_|$)/i:/^en(-|_|$)/i).test(v.lang)),last=get('mi-voice-'+lang,'');
  const rank=v=>(v.name===last?-10:0)+(/natural|neural|premium|enhanced/i.test(v.name)?0:1)+(v.localService===false?2:0);
  ways=[{voice:null,lang:lang==='he'?'he-IL':'en-US'},...vs.sort((a,b)=>rank(a)-rank(b)).slice(0,5).map(v=>({voice:v,lang:v.lang})),{voice:null,lang:lang==='he'?'iw-IL':'en-GB'}];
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
  u.onstart=()=>{started=true;silences=0;put('mi-voice-'+lang,w.voice?w.voice.name:'')};
  u.onend=()=>{if(g===gen){clearTimeout(watch);segAt++;speak(g)}};
  const fail=quiet=>{
    if(g!==gen)return;clearTimeout(watch);if(quiet)silences++;
    if(way<ways.length-1&&silences<2){way++;TTS.cancel();setTimeout(()=>speak(g),150);return}
    setListening(false);toast(U.fail);
  };
  u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')fail(false)};
  utter=u;mark(x.el);TTS.speak(u);   // utter keeps a reference, or Chrome may drop the events
  clearTimeout(watch);watch=setTimeout(()=>{if(!started&&g===gen&&!TTS.speaking)fail(true)},4000);
}
function readFrom(i){
  const g=++gen;segs=[];segAt=i;
  cards[cur].querySelectorAll('h2,blockquote,.src,p:not(.orig),.pts li,.path li').forEach(el=>{
    const b=el.matches('li')&&el.querySelector('b'),t=b?b.textContent+': '+(el.querySelector('small')?.textContent??el.textContent.slice(b.textContent.length)):el.textContent;
    chunks(t).forEach(t=>segs.push({el,t}))});
  if(TTS.speaking||TTS.pending){TTS.cancel();setTimeout(()=>speak(g),80)}else speak(g);   // the first start must stay inside the tap on iPhone
}
function setListening(on){
  listening=on&&!!TTS&&!!deck;
  if(listening){silences=0;pickVoice();$('toast').hidden=true}else{gen++;clearTimeout(watch);if(TTS)TTS.cancel();mark(null)}
  const b=$('listen');b.setAttribute('aria-pressed',listening);b.querySelector('span').textContent=listening?U.stop:U.listen;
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
addEventListener('hashchange',route);setSize(size);setLang(lang);route();
}).catch(()=>{document.getElementById("shelves").innerHTML='<p class="note">השיעורים לא נטענו. רעננו את הדף ונסו שוב. The shiurim did not load. Please refresh.</p>'});
