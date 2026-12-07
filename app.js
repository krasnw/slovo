'use strict';
const t=k=>T[db.ui][k];
function langName(c,ui=db.ui){let n=c;try{n=new Intl.DisplayNames([ui],{type:'language'}).of(c)}catch(e){}return n.charAt(0).toLocaleUpperCase(ui)+n.slice(1)}

/* ---------- хранилище: ключи с префиксом, чтобы не пересечься с другими страницами на том же github.io ---------- */
const DBK='slovo.db',KEYK='slovo.deepl';
// ИИ: у всех этих сервисов есть адрес в формате OpenAI, поэтому запрос один на всех
const AI={gemini:{n:'Google Gemini',u:'https://generativelanguage.googleapis.com/v1beta/openai',m:'gemini-flash-lite-latest',k:'https://aistudio.google.com/apikey'},
  groq:{n:'Groq',u:'https://api.groq.com/openai/v1',m:'llama-3.3-70b-versatile',k:'https://console.groq.com/keys'},
  openrouter:{n:'OpenRouter',u:'https://openrouter.ai/api/v1',m:'',k:'https://openrouter.ai/settings/keys'},
  mistral:{n:'Mistral',u:'https://api.mistral.ai/v1',m:'mistral-small-latest',k:'https://console.mistral.ai/api-keys'},
  openai:{n:'OpenAI',u:'https://api.openai.com/v1',m:'',k:'https://platform.openai.com/api-keys'},
  custom:{n:'',u:'',m:''}};
const AIK='slovo.ai.';
// акцентный цвет: готовые варианты (на них белый текст читается) и свой
const ACCENTS=[['blue','#007aff'],['indigo','#5856d6'],['purple','#af52de'],['pink','#ff2d55'],['red','#ff3b30'],['orange','#f57c00'],['green','#28a745'],['teal','#0a9db5'],['graphite','#6e6e73']];
function applyAccent(){document.documentElement.style.setProperty('--blue',db.accent)}
function cleanWord(x){
  if(!x||typeof x.w!=='string'||typeof x.tr!=='string'||!LANGS.includes(x.lang))return null;
  const w=x.w.trim().slice(0,300),tr=x.tr.trim().slice(0,300);if(!w||!tr)return null;
  const n=(v,d)=>Number.isFinite(v)&&v>=0&&v<864e13?v:d;
  const s=(v,m)=>typeof v==='string'?v.trim().slice(0,m):'';
  return{note:s(x.note,1000),gs:cleanGs(Array.isArray(x.gs)?x.gs:[x.grp]),id:typeof x.id==='string'&&x.id?x.id:uid(),lang:x.lang,w,tr,at:n(x.at,Date.now()),due:n(x.due,0),step:Math.min(7,Math.floor(n(x.step,0))),
    rdue:n(x.rdue,0),rstep:Math.min(7,Math.floor(n(x.rstep,0))),hard:Math.min(8,Math.floor(n(x.hard,0)))};   // r* — расписание обратной стороны
}
function cleanAi(a){
  a=a&&typeof a==='object'?a:{};const str=(v,m)=>typeof v==='string'?v.trim().slice(0,m):'';
  const prov=a.prov in AI?a.prov:'gemini',mk=e=>e.p+'|'+e.m;
  // свои модели: [{p: сервис, m: модель}], одна из них активная; у промптов может быть своя
  let saved=(Array.isArray(a.saved)?a.saved:[]).filter(e=>e&&e.p in AI&&typeof e.m==='string'&&e.m.trim()).map(e=>({p:e.p,m:e.m.trim().slice(0,200)}));
  if(!Array.isArray(a.saved)){const old=a.models&&typeof a.models==='object'?a.models:{},m=typeof old[prov]==='string'&&old[prov].trim()||AI[prov].m||AI.gemini.m;saved=[{p:AI[prov].m||old[prov]?prov:'gemini',m}]}
  saved=saved.filter((e,i)=>saved.findIndex(x=>mk(x)===mk(e))===i).slice(0,12);
  const keys=saved.map(mk),act=keys.includes(a.act)?a.act:keys[0]||'',use={};
  for(const k of['cards','note'])use[k]=a.use&&keys.includes(a.use[k])?a.use[k]:'';
  return{prov,url:str(a.url,300),saved,act,use,prompt:typeof a.prompt==='string'?a.prompt.slice(0,4000):'',noteP:typeof a.noteP==='string'?a.noteP.slice(0,4000):'',n:[10,20,30].includes(a.n)?a.n:20};
}
// группы слова: список без повторов (без учёта регистра), до 10 штук
function cleanGs(a){const o=[],seen=new Set();for(const g of a||[])if(typeof g==='string'){const v=g.trim().slice(0,60),k=v.toLocaleLowerCase();if(v&&!seen.has(k)){seen.add(k);o.push(v)}}return o.slice(0,10)}
function cleanStats(s){
  const o={};if(s&&typeof s==='object')for(const[d,v]of Object.entries(s)){
    if(!/^\d{4}-\d\d-\d\d$/.test(d)||!v||typeof v!=='object')continue;
    for(const l of LANGS){const a=v[l];if(Array.isArray(a)&&Number.isFinite(a[0])&&Number.isFinite(a[1])&&a[0]>0)(o[d]=o[d]||{})[l]=[Math.floor(a[0]),Math.max(0,Math.min(Math.floor(a[1]),Math.floor(a[0])))]}
  }return o}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,9)}
function load(){
  let d={};try{d=JSON.parse(localStorage.getItem(DBK))||{}}catch(e){}
  const one=(v,def)=>LANGS.includes(v)?v:def,sys=(navigator.language||'ru').slice(0,2);
  const o={ui:one(d.ui,one(sys,'ru')),nat:one(d.nat,'ru'),cur:one(d.cur,'pl'),rev:!!d.rev,both:!!d.both,mode:['card','type','gap'].includes(d.mode)?d.mode:'card',stats:cleanStats(d.stats),flt:d.flt&&typeof d.flt==='object'&&!Array.isArray(d.flt)?d.flt:{},proxy:typeof d.proxy==='string'?d.proxy:'',accent:/^#[0-9a-f]{6}$/i.test(d.accent)?d.accent.toLowerCase():ACCENTS[0][1],auto:d.auto!==false,ai:cleanAi(d.ai),delay:Number.isFinite(d.delay)?Math.min(3000,Math.max(200,Math.round(d.delay/100)*100)):700,words:(Array.isArray(d.words)?d.words:[]).map(cleanWord).filter(Boolean)};
  if(o.cur===o.nat)o.cur=LANGS.find(l=>l!==o.nat);return o;
}
let db=load();
function save(){try{localStorage.setItem(DBK,JSON.stringify(db));return true}catch(e){toast(t('full'));return false}}
const getKey=()=>{try{return localStorage.getItem(KEYK)||''}catch(e){return''}};

/* ---------- мелочи ---------- */
const $=id=>document.getElementById(id);
function h(tag,cls,...kids){const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids);return e}
// «Генерирую» с точками . .. ... вместо статичного многоточия
function wait(el,key){
  const d=h('span','dots');el.replaceChildren(key?t(key).replace(/\s*…$/,''):'',d);let n=0;
  const tick=()=>{if(!d.isConnected)return clearInterval(id);n=n%3+1;d.textContent='.'.repeat(n)};const id=setInterval(tick,400);tick();
}
// у поля два свойства: подпись (label) и пример (placeholder).
// Подпись лежит внутри пустого поля и уходит на верхнюю границу при фокусе или вводе;
// пример виден только в пустом поле в фокусе. Для простых полей примера нет.
function flab(el,text,ph=''){ph=ph||' ';
  let w=el.parentNode;if(!w.classList.contains('fl')){w=h('div','fl');el.before(w);w.append(el,h('span','flab'))}
  w.lastChild.textContent=text;el.ariaLabel=text;el.placeholder=ph;
}
const P={say:'<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',stat:'<path d="M5 20v-7M12 20V4M19 20v-10"/>',ok:'<path d="m5 12.5 5 5L19 7"/>',flt:'<path d="M4 6h16M7 12h10M10 18h4"/>',lib:'<path d="M4 5a2 2 0 0 1 2-2h4v18H6a2 2 0 0 1-2-2zM10 3h4v18h-4M14.5 4.5l3.6-.9L21 19.5l-4 1"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',paste:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',trn:'<path d="M4 5h9M8.5 3v2M11 5c0 4-3 7-7 8.5M6.5 9c1.2 2 3 3.4 5 4.2M13 21l4-9 4 9M14.4 18h5.2"/>',spark:'<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9zM18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',box:'<path d="M3 5h18v4H3zM5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',chev:'<path d="m9 6 6 6-6 6"/>',ask:'<path d="M9 9a3 3 0 1 1 4.2 2.75c-.75.33-1.2 1.07-1.2 1.9V15M12 18.5v.01"/>',send:'<path d="M12 19V5M6 11l6-6 6 6"/>',brush:'<path d="M14.5 4.5l5 5L11 18l-5-5zM6 13l-1.5 1.5C3 16 3.5 19 2.5 20.5 5 21 8 20.5 9.5 19L11 18"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',del:'<path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7zM11 9l6 6M17 9l-6 6"/>'};
function svg(s){const d=document.createElement('div');d.innerHTML=s;return d.firstChild}
const ic=n=>svg(`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`);
const hb=(...c)=>c.map((x,i)=>`<rect y="${i*30/c.length}" width="30" height="${30/c.length+.1}" fill="${x}"/>`).join('');
const FL={ru:hb('#fff','#1c57a7','#d52b1e'),pl:hb('#fff','#dc143c'),de:hb('#111','#dd0000','#ffce00'),es:'<path fill="#c60b1e" d="M0 0h30v30H0z"/><path fill="#ffc400" d="M0 7.5h30v15H0z"/>',ja:'<path fill="#fff" d="M0 0h30v30H0z"/><circle cx="15" cy="15" r="7" fill="#bc002d"/>',
en:hb(...Array.from({length:9},(_,i)=>i%2?'#fff':'#c8102e'))+'<path fill="#0a3161" d="M0 0h16v16.67H0z"/>'+[[9,3.5],[13,3.5],[6,7],[11,7],[4,10.5],[8.5,10.5],[13,10.5],[6,14],[11,14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.1" fill="#fff"/>`).join('')};
const flag=l=>svg(`<svg class="flag" viewBox="0 0 30 30" aria-hidden="true">${FL[l]}</svg>`);
let tt;function toast(m,act,fn){const b=$('toast');b.replaceChildren(h('span','',m));if(act){const x=h('button','',act);x.onclick=()=>{b.hidden=true;fn()};b.append(x)}b.hidden=false;clearTimeout(tt);tt=setTimeout(()=>b.hidden=true,act?6000:3500)}

/* ---------- шторки ---------- */
const stack=[];
function syncInert(){const top=stack[stack.length-1];$('main').inert=!!top;document.querySelectorAll('.sheet').forEach(s=>s.inert=s.id!==top);document.body.classList.toggle('sheeted',!!top)}
let opener=[],openedAt=0;
function openS(id){if(stack.includes(id))return;openedAt=Date.now();opener.push(document.activeElement);stack.push(id);const s=$(id);s.style.zIndex=10+stack.length;s.style.transform='';s.classList.add('on');syncInert()}
function closeS(){const id=stack.pop();if(!id)return;if(document.activeElement)document.activeElement.blur();const s=$(id);s.style.transform='';s.classList.remove('on');syncInert();const o=opener.pop();if(o&&o.isConnected&&!o.matches('input'))o.focus({preventScroll:true});if(id==='ask1'&&askS.ctl){askS.ctl.abort();askS.ctl=null}if(id==='edit'){cancelTr();if(noteCtl){noteCtl.abort();noteCtl=null}}if(id==='setTr')saveSet();if(id==='setAi')saveAi();if(stack.includes('set'))renderSet();if(id==='gen'&&gen.ctl){gen.ctl.abort();gen.ctl=null}if(id==='lib')sel=null;if(!stack.length)render();if(stack.includes('lib'))renderLib();if(stack.includes('flt'))renderFlt();if(stack.includes('grps'))renderGrps()}
$('scrim').onclick=()=>{if(Date.now()-openedAt>500)closeS()};
document.querySelectorAll('.grab').forEach(g=>{
  const s=g.parentElement;let y0=null,d=0,sup=false;
  g.onclick=()=>{if(!sup)closeS();sup=false};
  g.onpointerdown=e=>{y0=e.clientY;d=0;g.setPointerCapture(e.pointerId);s.style.transition='none'};
  g.onpointermove=e=>{if(y0===null)return;d=Math.max(0,e.clientY-y0);s.style.transform=`translateY(${d}px)`};
  const up=()=>{if(y0===null)return;y0=null;s.style.transition='';s.style.transform='';sup=d>6;if(d>110)closeS();if(sup)setTimeout(()=>sup=false,60)};
  g.onpointerup=up;g.onpointercancel=up;
});

// свайп вниз по самой панели: работает, когда её содержимое прокручено до верха
document.querySelectorAll('.sheet').forEach(s=>{
  const body=s.querySelector('.body');let on=false,drag=false,x0,y0,d,t0;
  s.addEventListener('touchstart',e=>{
    const el=e.target,a=document.activeElement;
    if(drag){drag=false;s.style.transition='';s.style.transform=''}
    const selecting=el===a&&el.selectionStart!==el.selectionEnd;
    on=e.touches.length===1&&!el.closest('.grab')&&body.scrollTop<=0&&!(el.tagName==='TEXTAREA'&&el.scrollTop>0)&&!selecting;
    if(on){x0=e.touches[0].clientX;y0=e.touches[0].clientY;d=0;t0=e.timeStamp}
  },{passive:true});
  s.addEventListener('touchmove',e=>{
    if(!on)return;
    const x=e.touches[0].clientX-x0,y=e.touches[0].clientY-y0;
    if(!drag){
      if(!x&&!y)return;
      if(y<=0||Math.abs(x)>=y||!e.cancelable){on=false;return}   // вверх или вбок — обычная прокрутка и свайп слова
      drag=true;s.style.transition='none';
    }
    if(e.cancelable)e.preventDefault();
    d=Math.max(0,y);s.style.transform=`translateY(${d}px)`;
  },{passive:false});
  const end=e=>{
    if(!drag){on=false;return}
    drag=on=false;s.style.transition='';s.style.transform='';
    const fast=d>40&&d/Math.max(1,e.timeStamp-t0)>.5;
    if(e.type==='touchend'&&(d>110||fast))closeS();
  };
  s.addEventListener('touchend',end);s.addEventListener('touchcancel',end);
});

/* ---------- повторение ---------- */
const DAYS=[1,3,7,16,35,80,180];
let cur=null,flipped=false,busy=false,practice=null,forced=null,hist=[],answer='',checked='',refocus=false;
const deck=()=>db.words.filter(x=>x.lang===db.cur);
const groups=l=>[...new Set(db.words.filter(x=>x.lang===l).flatMap(x=>x.gs))].sort((a,b)=>a.localeCompare(b,db.ui));
const inG=(x,g)=>g===''?!x.gs.length:x.gs.includes(g);   // '' — «Без группы»
const gsText=x=>x.gs.join(', ');
const sameG=(l,g)=>groups(l).find(x=>x.toLocaleLowerCase()===g.toLocaleLowerCase())||g;
// фильтр: undefined — все слова, '' — без группы, строка — группа; если группа опустела, снова все
// фильтр: список выбранных групп (несколько сразу); пусто — все слова
function fval(){let f=db.flt[db.cur];if(typeof f==='string')f=[f];if(!Array.isArray(f))return undefined;const L=deck();f=f.filter(g=>typeof g==='string'&&L.some(x=>inG(x,g)));return f.length?f:undefined}
const shown=L=>{const f=fval();return f===undefined?L:L.filter(x=>f.some(g=>inG(x,g)))};
const fname=f=>f.map(g=>g||t('noGroup')).join(', ');
// задание: {w — слово, d — сторона}; d=1 — обратная сторона, только при db.both
const dirs=()=>db.both?[0,1]:[0],dueAt=(w,d)=>d?w.rdue:w.due;
function dueItems(L){const n=Date.now(),o=[];for(const d of dirs())o.push(...L.filter(w=>dueAt(w,d)<=n).sort((a,b)=>dueAt(a,d)-dueAt(b,d)).map(w=>({w,d})));return o}
const queue=()=>dueItems(shown(deck()));
const dueOf=l=>dueItems(db.words.filter(x=>x.lang===l));
const isHard=w=>w.hard>=3;
function resetRun(){practice=null;forced=null;hist=[];answer='';checked=''}
function startPractice(L){
  resetRun();practice=L.map(w=>({id:w.id,d:db.both?Math.random()*2|0:0}));
  for(let i=practice.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[practice[i],practice[j]]=[practice[j],practice[i]]}
}
function pick(){
  const live=id=>db.words.find(x=>x.id===id&&x.lang===db.cur);
  if(practice){practice=practice.filter(p=>live(p.id));if(practice.length)return{w:live(practice[0].id),d:practice[0].d};practice=null}
  if(forced){const w=live(forced.id);if(w)return{w,d:forced.d};forced=null}
  return queue()[0]||null;
}
function schedule(w,dir,ok){
  const[due,step]=dir?['rdue','rstep']:['due','step'];
  if(!ok){w[step]=0;w[due]=Date.now();return}         // забытое уходит в конец сегодняшней очереди
  const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+DAYS[Math.min(w[step],DAYS.length-1)]);
  w[due]=d.getTime();w[step]=Math.min(w[step]+1,7);
}
function dayKey(off=0){const d=new Date();d.setDate(d.getDate()+off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function bump(day,lang,n,ok){
  const s=db.stats[day]||(db.stats[day]={}),a=s[lang]||(s[lang]=[0,0]);a[0]=Math.max(0,a[0]+n);a[1]=Math.max(0,a[1]+ok);
  if(!a[0])delete s[lang];if(!Object.keys(s).length)delete db.stats[day];
}
function grade(ok){
  if(!cur||busy)return;busy=true;
  const{w,d}=cur,day=dayKey();
  hist.push({id:w.id,d,lang:w.lang,day,ok,old:{due:w.due,step:w.step,rdue:w.rdue,rstep:w.rstep,hard:w.hard},practice:practice&&[...practice]});if(hist.length>20)hist.shift();
  if(practice){const p=practice.shift();if(!ok)practice.push(p)}else schedule(w,d,ok);
  w.hard=ok?Math.max(0,w.hard-1):Math.min(8,w.hard+2);bump(day,w.lang,1,ok?1:0);
  forced=null;answer='';checked='';refocus=db.mode==='type';save();
  const m=document.querySelector('.mover');
  const done=()=>{busy=false;render();const n=document.querySelector('.mover');if(n&&n.animate)n.animate([{transform:'scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:200,easing:'ease-out'})};
  if(m&&m.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    m.animate([{transform:m.style.transform||'none',opacity:1},{transform:`translateX(${ok?110:-110}%) rotate(${ok?8:-8}deg)`,opacity:0}],{duration:220,easing:'ease-in',fill:'forwards'});setTimeout(done,220);
  }else done();
}
function undoGrade(){
  if(busy)return;const x=hist.pop();if(!x)return;
  const w=db.words.find(y=>y.id===x.id);
  bump(x.day,x.lang,-1,x.ok?-1:0);
  if(w){Object.assign(w,x.old);practice=x.practice;forced=practice?null:{id:x.id,d:x.d}}
  save();answer='';checked='';render();
}
/* озвучка */
const VOICE={ru:'ru-RU',pl:'pl-PL',en:'en-US',de:'de-DE',es:'es-ES',ja:'ja-JP'};
function speak(text,lang){
  const s=window.speechSynthesis;if(!s){toast(t('noVoice'));return}
  const V=s.getVoices(),tag=VOICE[lang],lc=v=>v.lang.replace('_','-').toLowerCase();
  const v=V.find(x=>lc(x)===tag.toLowerCase()&&x.localService)||V.find(x=>lc(x)===tag.toLowerCase())||V.find(x=>lc(x).startsWith(lang));
  if(V.length&&!v){toast(t('noVoice'));return}
  s.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=tag;if(v)u.voice=v;u.rate=.9;s.speak(u);
}
if(window.speechSynthesis)speechSynthesis.getVoices();   // список голосов загружается не сразу
/* пропуск в примере: прячем слово и его формы (pomarańcza → pomarańczy) */
function gapText(w){
  const n=w.note,key=w.w.replace(/\s*\(.*?\)/g,'').trim().replace(/^(to|the|an?|der|die|das|el|la|los|las)\s+(?=\S)/i,'');
  if(!n||!key)return null;const low=s=>s.toLocaleLowerCase(w.lang);let hit=false,out;
  if(/\s/.test(key)||w.lang==='ja')out=n.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\\/-]/g,'\\$&').replace(/\s+/g,'\\s+'),'gi'),()=>{hit=true;return'____'});
  else{
    const k=low(key);
    out=n.replace(/[\p{L}\p{M}'’-]+/gu,tok=>{
      const x=low(tok);let p=0;while(p<k.length&&k[p]===x[p])p++;
      const same=x===k||(k.length>3?p>=Math.max(3,Math.ceil(k.length*.65))&&Math.abs(x.length-k.length)<=3:k.length===3&&w.lang!=='en'&&p===3&&x.length<=5);
      if(same){hit=true;return'____'}return tok});
  }
  return hit?out:null;
}
const kind=({w,d})=>db.mode==='type'&&(!db.both||d)?'type':db.mode==='gap'&&gapText(w)?'gap':'card';
/* проверка ввода */
const norm=s=>s.normalize('NFC').toLowerCase().replace(/’/g,"'").replace(/[.!?…。！？]+$/,'').replace(/\s+/g,' ').trim();
const fold=s=>norm(s).replace(/ł/g,'l').replace(/ß/g,'ss').normalize('NFD').replace(/[̀-ͯ]/g,'');
function judge(text,w){
  const V=[w.w,w.w.replace(/\s*\(.*?\)/g,''),...w.w.split(/[,;\/]/)].filter(x=>x.trim());
  return V.some(v=>norm(v)===norm(text))?'ok':V.some(v=>fold(v)===fold(text))&&w.lang!=='ja'?'almost':'bad';
}
function size(e,s){const n=[...s].reduce((a,c)=>a+(c>'⿿'?1.8:1),0);const long=Math.max(...s.split(/\s+/).map(x=>x.length));if(n>70)e.classList.add('l');else if(n>28||long>13)e.classList.add('m')}
function ibtn(name,label,fn){
  const b=h('button','ibtn',ic(name));b.type='button';b.ariaLabel=t(label);
  b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();fn()};return b;
}
function face(cls,txt,lang,{sub,note,say}={}){
  const a=h('div','t',txt);a.lang=lang;size(a,txt);const top=h('div','tw',a);if(sub)top.append(h('div','fsub',sub));
  const f=h('div','face '+cls,top),low=h('div','flow');if(note)low.append(h('div','note',note));
  const foot=h('div','foot'),left=h('div','ibs');
  if(cls==='f'&&hist.length)left.append(ibtn('undo','undoAns',undoGrade));
  if(say)left.append(ibtn('say','say',()=>speak(say.w,say.lang)));
  if(say&&aiOn())left.append(ibtn('ask','askAi',()=>openAsk(say)));
  foot.append(left);
  if(cls==='f'){const n=practice?practice.length:queue().length;foot.append(h('span','left',String(n),h('i')))}
  if(cls==='f'||say)low.append(foot);f.append(low);return f}
function render(){
  if(busy)return;
  cur=pick();flipped=false;const st=$('stage'),ask=$('ask');ask.hidden=true;
  if(cur){
    const w=cur.w,k=kind(cur),rev=k==='type'||(db.both?cur.d===1:db.rev);let F,B,ft,bt;
    if(k==='gap'){ft=gapText(w);bt=w.w;F=face('f',ft,w.lang,{sub:w.tr});B=face('b',w.w,w.lang,{sub:w.tr,note:w.note,say:w})}
    else if(rev){ft=w.tr;bt=w.w;F=face('f',w.tr,db.nat);B=face('b',w.w,w.lang,{note:w.note,say:w})}
    else{ft=w.w;bt=w.tr;F=face('f',w.w,w.lang,{say:w});B=face('b',w.tr,db.nat,{note:w.note})}
    const c=h('div','card',F,B);c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label',ft+'. '+t('flipHint'));B.setAttribute('aria-hidden','true');B.inert=true;
    const m=h('div','mover',c);m.style.perspective='1600px';st.replaceChildren(m);drag(m,c,w.note?bt+'. '+w.note:bt,ft);
    if(k==='type'&&!checked){
      ask.hidden=false;$('ans').value=answer;$('ans').lang=w.lang;flab($('ans'),t('typeHere'));$('ansOk').ariaLabel=t('chk');
      if(refocus)$('ans').focus({preventScroll:true});
    }
  }else{
    const all=shown(deck()),top=h('div'),box=h('div','msg',top),acts=h('div','macts');
    top.append(h('h1','',t(all.length?'doneT':'emptyT')));
    if(all.length){
      const next=Math.min(...all.flatMap(x=>dirs().map(d=>dueAt(x,d))));
      top.append(h('p','',t('doneNext')+': '+new Intl.DateTimeFormat(db.ui,{day:'numeric',month:'long'}).format(next)));
      const add=(k,L)=>{const b=h('button','pill',t(k));b.onclick=()=>{startPractice(L);render()};acts.append(b)};
      const hard=all.filter(isHard);if(hard.length)add('hardW',hard);add('practice',all);
    }else top.append(h('p','',t('emptyP')));
    if(hist.length){const u=ibtn('undo','undoAns',undoGrade);acts.prepend(u)}
    box.append(acts);st.replaceChildren(box);
  }
  refocus=false;renderBar();fit();
}
function renderBar(){
  const b=$('bar');b.classList.toggle('grade',flipped);
  if(flipped){
    const n=h('button','pill no',t('again')),y=h('button','pill yes',t(checked==='ok'?'next':checked?'accept':'know'));n.onclick=()=>grade(false);y.onclick=()=>grade(true);
    b.replaceChildren(...(checked==='ok'?[y]:[n,y]));return}
  const l=h('button','round',ic('lib')),a=h('button','pill',t('add')),f=h('button','round',flag(db.cur));
  l.ariaLabel=t('library');f.ariaLabel=t('dicts')+': '+langName(db.cur);
  l.onclick=()=>{$('q').value='';renderLib();openS('lib')};a.onclick=()=>openEdit(null);f.onclick=openDict;
  const g=h('button','round',ic('flt')),v=fval();g.classList.toggle('act',v!==undefined||db.mode!=='card'||!!practice);g.ariaLabel=t('study')+': '+(v===undefined?t('allWords'):fname(v));g.onclick=openFlt;b.replaceChildren(l,a,g,f);
}
function flip(c,back,front){
  if(busy)return;flipped=!flipped;c.classList.toggle('flip',flipped);const[F,B]=c.children;
  F.inert=flipped;B.inert=!flipped;F.setAttribute('aria-hidden',flipped);B.setAttribute('aria-hidden',!flipped);
  c.setAttribute('aria-label',(flipped?back:front)+'. '+t('flipHint'));
  $('ask').hidden=flipped||!cur||kind(cur)!=='type'||!!checked;renderBar();fit();
}
$('ans').oninput=()=>answer=$('ans').value;
$('ansOk').onpointerdown=e=>e.preventDefault();   // не убирать клавиатуру раньше нажатия
$('ask').onsubmit=e=>{
  e.preventDefault();const c=document.querySelector('.card');if(!cur||busy||flipped||!c||!$('ans').value.trim())return;
  const text=$('ans').value.trim();checked=judge(text,cur.w);$('ans').blur();
  const res=h('div','res '+checked,t({ok:'right',almost:'almost',bad:'wrong'}[checked]));if(checked!=='ok')res.append(h('small','',t('yourAns')+': '+text));
  c.lastChild.firstChild.append(res);
  flip(c,cur.w.w,cur.w.tr);$('bar').lastChild.focus({preventScroll:true});
};
// когда открыта клавиатура, ужимаем экран до видимой части
const vv=window.visualViewport;
function fit(){
  const m=$('main'),k=!!vv&&document.activeElement===$('ans')&&vv.height<innerHeight-80;document.body.classList.toggle('typing',k);
  m.style.top=k?vv.offsetTop+'px':'';m.style.bottom=k?'auto':'';m.style.height=k?vv.height+'px':'';
}
if(vv){vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}
$('ans').onfocus=fit;$('ans').onblur=()=>setTimeout(fit,50);
function drag(m,c,back,front){
  let x0=null,y0=0,dx=0,mode='',t0=0;
  const no=h('div','stamp no',t('again')),yes=h('div','stamp yes',t('know'));no.ariaHidden=yes.ariaHidden='true';m.append(no,yes);
  const mark=()=>{yes.style.opacity=Math.max(0,Math.min(1,dx/90));no.style.opacity=Math.max(0,Math.min(1,-dx/90))};
  c.onpointerdown=e=>{if(busy||e.button||!e.isPrimary)return;x0=e.clientX;y0=e.clientY;dx=0;mode='';t0=performance.now();m.style.transition=''};
  c.onpointermove=e=>{
    if(x0===null||!e.isPrimary)return;const x=e.clientX-x0,y=e.clientY-y0;
    if(!mode&&Math.max(Math.abs(x),Math.abs(y))>8){mode=Math.abs(x)>Math.abs(y)?'x':'y';if(mode==='x')try{c.setPointerCapture(e.pointerId)}catch(_){}}
    if(mode==='x'){dx=x;m.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;mark()}
  };
  const end=cancel=>{
    if(x0===null)return;x0=null;
    if(!cancel&&!mode)return flip(c,back,front);
    const fast=Math.abs(dx)>40&&Math.abs(dx)/(performance.now()-t0)>.5;
    if(!cancel&&mode==='x'&&(Math.abs(dx)>90||fast))return grade(dx>0);
    dx=0;mark();m.style.transition='transform .25s';m.style.transform='';
  };
  c.onpointerup=()=>end(false);c.onpointercancel=()=>end(true);
  c.onkeydown=e=>{if(e.target!==c)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();flip(c,back,front)}};
}
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&stack.length)return closeS();
  if(stack.length||e.target===$('ans'))return;if(e.key==='ArrowLeft')grade(false);if(e.key==='ArrowRight')grade(true);
});

/* ---------- словарь ---------- */
function renderLib(){
  const all=deck();$('libSub').textContent=t('words')+': '+all.length;
  const s=h('span','',h('small','',t('learning')),langName(db.cur));$('libSel').replaceChildren(flag(db.cur),s);
  const q=$('q').value.trim().toLocaleLowerCase(),L=all.filter(x=>!q||(x.w+' '+x.tr+' '+gsText(x)+' '+x.note).toLocaleLowerCase().includes(q)).sort((a,b)=>b.at-a.at);
  $('q').hidden=$('selRow').hidden=!all.length;
  if(sel)for(const id of[...sel])if(!all.some(x=>x.id===id))sel.delete(id);
  $('selBtn').textContent=t(sel?'cancel':'select');$('selAll').hidden=!sel;$('selBar').hidden=!sel;
  if(sel){$('selN').textContent=t('picked')+': '+sel.size;$('selGo').disabled=!sel.size;$('selAll').onclick=()=>{const on=L.every(x=>sel.has(x.id));L.forEach(x=>on?sel.delete(x.id):sel.add(x.id));renderLib()}}
  $('list').replaceChildren(...(L.length?L.map(row):[h('div','none',t(all.length?'nothing':'emptyT'))]));
}
let openRow=null,sel=null;
function row(x){
  if(sel){
    const on=sel.has(x.id),b=h('button','in',h('span','',x.w,h('small','',x.tr+(x.gs.length?' · '+gsText(x):''))),h('i','tick'+(on?' on':''),...(on?[ic('ok')]:[])));
    b.setAttribute('aria-pressed',on);b.onclick=()=>{const y=$('lib').querySelector('.body').scrollTop;on?sel.delete(x.id):sel.add(x.id);renderLib();$('lib').querySelector('.body').scrollTop=y};return h('div','row',b);
  }
  const w=h('span','',x.w,h('small','',x.tr+(x.gs.length?' · '+gsText(x):''))),i=h('button','in',w),d=h('button','del',ic('del')),r=h('div','row',d,i);
  d.ariaLabel=t('del');d.onclick=()=>remove(x);
  let x0=null,base=0,dx=0,mv=false;
  const set=v=>{i.style.transform=v?`translateX(${v}px)`:'';r.classList.toggle('moved',v<0)};
  const shut=()=>{base=0;set(0)};
  i.onpointerdown=e=>{if(e.button)return;if(openRow&&openRow!==shut)openRow();x0=e.clientX;dx=0;mv=false};
  i.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;if(!mv&&Math.abs(dx)>8){mv=true;i.style.transition='none';try{i.setPointerCapture(e.pointerId)}catch(_){}}if(mv)set(Math.max(-90,Math.min(0,base+dx)))};
  const end=()=>{if(x0===null)return;x0=null;i.style.transition='';if(mv){base=base+dx<-35?-64:0;set(base);openRow=base?shut:null}};
  i.onpointerup=end;i.onpointercancel=end;
  i.onclick=()=>{if(mv){mv=false;return}if(base){shut();return}openEdit(x)};
  return r;
}
function remove(x){
  db.words=db.words.filter(y=>y.id!==x.id);dropDraft(x.id);save();renderLib();
  toast(t('deleted'),t('undo'),()=>{if(!db.words.some(y=>y.id===x.id))db.words.push(x);save();renderLib();if(!stack.length)render()});
}
$('selBtn').onclick=()=>{sel=sel?null:new Set();renderLib()};
$('selGo').onclick=()=>{
  if(!sel||!sel.size)return;$('mvNew').value='';flab($('mvNew'),t('newGrp'));
  const opts=groups(db.cur).map(g=>[g,g]);opts.push(['',t('noGroup')]);
  $('mvList').replaceChildren(...opts.map(([g,name])=>{const b=h('button','in',h('span','',name));b.onclick=()=>moveTo(g);return h('div','row',b)}));openS('move');
};
$('mvForm').onsubmit=e=>{e.preventDefault();const g=$('mvNew').value.trim();if(g)moveTo(sameG(db.cur,g))};
function regroup(ids,fn,msg){   // меняет группы у слов (fn: старый список → новый), с возможностью вернуть
  const old=new Map(),flt=JSON.parse(JSON.stringify(db.flt));for(const x of db.words)if(ids.has(x.id)){old.set(x.id,x.gs);x.gs=cleanGs(fn(x.gs))}
  save();const redo=()=>{if(stack.includes('lib'))renderLib();if(stack.includes('grps'))renderGrps();if(stack.includes('flt'))renderFlt();if(!stack.length)render()};
  toast(msg,t('undo'),()=>{for(const x of db.words)if(old.has(x.id))x.gs=old.get(x.id);db.flt=flt;save();redo()});
}
function moveTo(g){const ids=new Set(sel);sel=null;regroup(ids,gs=>g?[...gs,g]:[],t(g?'grpAdded':'grpCleared')+': '+ids.size);closeS()}
$('toStat').onclick=openStat;
$('q').oninput=renderLib;$('libSel').onclick=openDict;$('toSet').onclick=openSet;

function openDict(){
  const L=LANGS.filter(l=>l!==db.nat).sort((a,b)=>db.words.filter(x=>x.lang===b).length-db.words.filter(x=>x.lang===a).length);
  $('dl').replaceChildren(...L.map(l=>{
    const n=db.words.filter(x=>x.lang===l).length,d=dueOf(l).length;
    const b=h('button','in',flag(l),h('span','',langName(l),h('small','',t('words')+': '+n+(d?' · '+t('toRepeat')+': '+d:''))));
    if(l===db.cur){b.append('✓');b.setAttribute('aria-current','true')}
    b.onclick=()=>{if(db.cur!==l){db.cur=l;resetRun();save()}closeS()};return h('div','row',b)}));
  openS('dict');
}

function openFlt(){renderFlt();openS('flt')}
function renderFlt(){
  const L=deck(),v=fval()||[],G=groups(db.cur).map(g=>[g,g]);
  if(G.length&&L.some(x=>!x.gs.length))G.push(['',t('noGroup')]);
  $('modes').replaceChildren(...[['card','modeCard'],['type','modeType'],['gap','modeGap']].map(([m,k])=>{
    const b=h('button','',t(k));b.setAttribute('aria-pressed',db.mode===m);b.onclick=()=>{db.mode=m;answer='';checked='';save();renderFlt()};return b}));
  $('modeHint').textContent=t({card:'hintCard',type:'hintType',gap:'hintGap'}[db.mode]);
  // направление: иностранный → родной, родной → иностранный, обе стороны
  const dir=db.both?'both':db.rev?'rev':'fwd',pair=(a,b)=>[flag(a),h('span','','→'),flag(b)];
  $('dirs').replaceChildren(...[['fwd',pair(db.cur,db.nat),langName(db.cur)+' → '+langName(db.nat)],['rev',pair(db.nat,db.cur),langName(db.nat)+' → '+langName(db.cur)],['both',[t('dirBoth')],t('dirBoth')]].map(([k,kids,label])=>{
    const b=h('button','',...kids);b.ariaLabel=label;b.setAttribute('aria-pressed',dir===k);
    b.onclick=()=>{if(dir===k)return;db.both=k==='both';db.rev=k==='rev';resetRun();save();renderFlt()};return b}));
  $('dirHint').textContent=db.both?t('bothHint'):db.mode==='type'?t('dirType'):db.mode==='gap'?t('dirGap'):dir==='rev'?langName(db.nat)+' → '+langName(db.cur):langName(db.cur)+' → '+langName(db.nat);
  const line=(name,M,on,fn,tick)=>{
    const d=dueItems(M).length,b=h('button','in',h('span','',name,h('small','',t('words')+': '+M.length+(d?' · '+t('toRepeat')+': '+d:''))));
    if(tick)b.append(h('i','tick'+(on?' on':''),...(on?[ic('ok')]:[])));else if(on)b.append('✓');if(on)b.setAttribute('aria-current','true');if(tick)b.setAttribute('aria-pressed',on);b.onclick=fn;return h('div','row',b)};
  // «Все слова» сбрасывает выбор; группы отмечаются галочками, можно несколько сразу
  const rows=[line(t('allWords'),L,!practice&&!v.length,()=>{delete db.flt[db.cur];resetRun();save();closeS()}),
    ...G.map(([g,name])=>line(name,L.filter(x=>inG(x,g)),!practice&&v.includes(g),()=>{const f=new Set(v);f.has(g)?f.delete(g):f.add(g);if(f.size)db.flt[db.cur]=[...f];else delete db.flt[db.cur];resetRun();save();renderFlt();render()},true))];
  const hard=shown(L).filter(isHard);
  const hr=line(t('hardW'),hard,false,()=>{if(!hard.length){toast(t('noHard'));return}startPractice(hard);closeS()});
  $('fl').replaceChildren(...rows,hr);$('toGrps').hidden=!groups(db.cur).length;
}
$('toGrps').onclick=()=>{renderGrps();openS('grps')};
function renderGrps(){
  const G=groups(db.cur);
  $('gl').replaceChildren(...(G.length?G.map(g=>{const b=h('button','in',h('span','',g,h('small','',t('words')+': '+deck().filter(x=>inG(x,g)).length)));b.onclick=()=>openGrp(g);return h('div','row',b)}):[h('div','none',t('noGrps'))]));
}
let grpNow='';
function openGrp(g){grpNow=g;$('gName').value=g;flab($('gName'),t('grpName'));openS('grp1')}
const inGrp=g=>new Set(deck().filter(x=>inG(x,g)).map(x=>x.id));
function fltMap(fn){let f=db.flt[db.cur];if(typeof f==='string')f=[f];if(Array.isArray(f)){const n=cleanGs(f.map(fn).filter(Boolean)).concat(f.includes('')?['']:[]);if(n.length)db.flt[db.cur]=n;else delete db.flt[db.cur]}}
$('gForm').onsubmit=e=>{
  e.preventDefault();let n=$('gName').value.trim();if(!n)return;
  n=groups(db.cur).find(g=>g!==grpNow&&g.toLocaleLowerCase()===n.toLocaleLowerCase())||n;   // такая уже есть — объединяем
  if(n!==grpNow){const o=grpNow,ids=inGrp(o);regroup(ids,gs=>gs.map(g=>g===o?n:g),t('moved')+': '+ids.size);fltMap(g=>g===o?n:g);save()}
  closeS();
};
$('gDel').onclick=()=>{const o=grpNow,ids=inGrp(o);regroup(ids,gs=>gs.filter(g=>g!==o),t('grpDeleted'));fltMap(g=>g===o?null:g);save();closeS()};

/* ---------- статистика ---------- */
function openStat(){
  const L=deck(),today=db.stats[dayKey()],a=today&&today[db.cur]||[0,0];
  let streak=0,k=db.stats[dayKey()]?0:-1;while(db.stats[dayKey(k-streak)])streak++;
  let wn=0,wok=0;for(let i=0;i<7;i++){const s=db.stats[dayKey(-i)],x=s&&s[db.cur];if(x){wn+=x[0];wok+=x[1]}}
  const n=Date.now(),e=new Date();e.setHours(0,0,0,0);e.setDate(e.getDate()+2);
  const tom=L.reduce((c,w)=>c+dirs().filter(d=>dueAt(w,d)>n&&dueAt(w,d)<e.getTime()).length,0);
  const tiles=[['words',L.length],['learned',L.filter(w=>w.step>=4).length],['streak',streak],['today',a[0]],['acc',wn?Math.round(wok/wn*100)+'%':'—'],['toRepeat',dueItems(L).length],['tomorrow',tom],['hardW',L.filter(isHard).length]];
  $('tiles').replaceChildren(...tiles.map(([k,v])=>h('div','tile',h('b','',String(v)),h('span','',t(k)))));
  $('statLang').textContent=langName(db.cur);openS('stat');
}

/* ---------- добавление списком ---------- */
function openBulk(){
  $('bText').value=drafts['bulk:'+db.cur]&&drafts['bulk:'+db.cur].w||'';flab($('bText'),t('bulkL'),[0,1].map(i=>SAMPLE[db.cur][i]+' — '+SAMPLE[db.nat][i]).join('\n'));
  $('bGrp').value=(fval()||[]).filter(Boolean)[0]||'';flab($('bGrp'),t('group'));$('bSt').textContent='';openS('bulk');
}
$('bText').oninput=()=>setDraft('bulk:'+db.cur,$('bText').value.trim()?{w:$('bText').value}:null);
$('bForm').onsubmit=e=>{
  e.preventDefault();const l=db.cur,low=s=>s.toLocaleLowerCase(),have=new Set(deck().map(x=>low(x.w))),bad=[],add=[];let dup=0,g=$('bGrp').value.trim();
  g=g&&sameG(l,g);const n=Date.now();
  for(const raw of $('bText').value.split(/\r?\n/)){
    const s=raw.trim();if(!s)continue;
    const m=s.match(/^(.+?)\t+(.+)$/)||s.match(/^(.+?)\s+[—–-]+\s+(.+)$/)||s.match(/^(.+?)\s*[;=—–]\s*(.+)$/);
    const w=m&&m[1].trim().slice(0,300),tr=m&&m[2].trim().slice(0,300);
    if(!w||!tr){bad.push(s);continue}if(have.has(low(w))){dup++;continue}
    have.add(low(w));add.push({id:uid()+add.length,lang:l,w,tr,note:'',gs:g?[g]:[],at:n-add.length,due:n+add.length,step:0,rdue:n+add.length,rstep:0,hard:0});
  }
  if(!add.length&&!bad.length&&!dup)return;
  const old=db.words;db.words=old.concat(add);if(!save()){db.words=old;return}
  const msg=t('added')+': '+add.length+(dup?' · '+t('dups')+': '+dup:'')+(bad.length?' · '+t('unread')+': '+bad.length:'');
  $('bText').value=bad.join('\n');setDraft('bulk:'+l,bad.length?{w:bad.join('\n')}:null);
  if(bad.length)$('bSt').textContent=msg;else{closeS();toast(msg)}
};

/* ---------- ИИ: генерация карточек ---------- */
const DEFP='Create {count} vocabulary flashcards for a {native} speaker learning {lang}. Topic: {topic}.\nChoose common, useful words and short phrases. Give each word in its basic dictionary form.\nFor every card add one short, natural example sentence in {lang}.';
const DEFN='Write a short note for a flashcard. Word in {lang}: {word}. Translation in {native}: {translation}.\nGive one or two short, natural example sentences in {lang} with this word, each followed by its {native} translation in parentheses.\nIf it helps, add one brief usage tip in {native}: grammar, register or a common collocation.\nDo not repeat the word and its translation at the start. Plain text, no markdown, under 300 characters.';
const aiKey=(p=db.ai.prov)=>{try{return localStorage.getItem(AIK+p)||''}catch(e){return''}};
const aiUrl=p=>(p==='custom'?db.ai.url:AI[p].u).replace(/\/+$/,'');
const mkey=e=>e.p+'|'+e.m,pname=p=>p==='custom'?t('aiCustom'):AI[p].n;
// модель для задачи ('cards' | 'note'): своя у промпта, иначе активная
const aiPick=task=>{const S=db.ai.saved,k=task&&db.ai.use[task];return S.find(e=>mkey(e)===k)||S.find(e=>mkey(e)===db.ai.act)||S[0]||null};
const aiReady=e=>!!e&&!!(aiKey(e.p)||e.p==='custom'&&db.ai.url);
const aiOn=task=>aiReady(aiPick(task));
const enName=c=>{try{return new Intl.DisplayNames(['en'],{type:'language'}).of(c)}catch(e){return c}};
async function aiFetch(path,body,signal,p=db.ai.prov){
  const key=aiKey(p),url=aiUrl(p);if(!url||(!key&&p!=='custom'))throw Error('aiNoKey');
  const hd={'Content-Type':'application/json'};if(key)hd.Authorization='Bearer '+key;if(p==='openrouter')hd['X-Title']='Slovo';
  let r;try{r=await fetch(url+path,body?{method:'POST',headers:hd,body:JSON.stringify(body),signal}:{headers:hd,signal})}catch(e){if(e.name==='AbortError')throw e;throw Error('aiFail')}
  let j=null;try{j=await r.json()}catch(e){}if(Array.isArray(j))j=j[0];   // Gemini иногда отдаёт ошибку массивом
  if(!r.ok){const m=j&&(j.error&&(j.error.message||j.error)||j.message),err=Error(r.status===401||r.status===403||r.status===400&&/api.?key/i.test(m)?'aiBadKey':r.status===429?'aiLimit':r.status===503||r.status===529?'aiBusy':'aiFail');if(typeof m==='string')err.detail=m.slice(0,200);throw err}
  if(!j)throw Error('aiParse');return j;
}
const aiErr=e=>e.name==='AbortError'?t('aiSlow'):t(e.message in T.en?e.message:'aiFail')+(e.detail&&!['aiBadKey','aiBusy'].includes(e.message)?': '+e.detail:'');
function parseCards(txt){
  txt=String(txt||'').replace(/```(?:json)?/gi,'');const i=txt.search(/[\[{]/),j=Math.max(txt.lastIndexOf('}'),txt.lastIndexOf(']'));if(i<0||j<i)return null;
  let v;try{v=JSON.parse(txt.slice(i,j+1))}catch(e){return null}
  if(!Array.isArray(v))v=v&&(v.cards||v.words||Object.values(v).find(Array.isArray));if(!Array.isArray(v))return null;
  const str=(x,m)=>typeof x==='string'?x.trim().slice(0,m):'';
  return v.map(c=>c&&{w:str(c.w??c.word,300),tr:str(c.tr??c.translation,300),note:str(c.note??c.example,1000)}).filter(c=>c&&c.w&&c.tr);
}
let gen={ctl:null,cards:[],pick:new Set()};
function openGen(){
  gen.ctl&&gen.ctl.abort();gen={ctl:null,cards:[],pick:new Set()};
  const e=aiPick('cards');$('gnFor').textContent=langName(db.cur)+(e?' · '+pname(e.p)+' · '+e.m:'');
  flab($('gnTopic'),t('topic'),t('topicPh'));flab($('gnGrp'),t('group'));
  $('gnN').replaceChildren(...[10,20,30].map(n=>{const b=h('button','',String(n));b.type='button';b.setAttribute('aria-pressed',db.ai.n===n);b.onclick=()=>{db.ai.n=n;save();$('gnN').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};return b}));
  $('gnRes').hidden=true;$('gnSt').textContent=aiOn('cards')?'':t('aiNoKey');$('gnGo').disabled=false;openS('gen');
}
function renderGen(){
  const have=new Set(deck().map(x=>x.w.toLocaleLowerCase()));
  $('gnList').replaceChildren(...gen.cards.map((c,i)=>{
    const on=gen.pick.has(i),b=h('button','in',h('span','',c.w,h('small','',c.tr+(c.note?'\n'+c.note:''))),h('i','tick'+(on?' on':''),...(on?[ic('ok')]:[])));b.type='button';
    b.onclick=()=>{on?gen.pick.delete(i):gen.pick.add(i);renderGen()};return h('div','row',b);
  }));
  $('gnAdd').textContent=t('addSel')+' · '+gen.pick.size;$('gnAdd').disabled=!gen.pick.size;
}
$('gnForm').onsubmit=async e=>{
  e.preventDefault();const topic=$('gnTopic').value.trim();if(!topic){$('gnTopic').focus();return}
  if(document.activeElement)document.activeElement.blur();
  gen.ctl&&gen.ctl.abort();const c=gen.ctl=new AbortController(),tm=setTimeout(()=>c.abort(),45000),l=db.cur;
  wait($('gnSt'),'genning');$('gnGo').disabled=true;$('gnRes').hidden=true;
  const have=deck().map(x=>x.w),L=enName(l),N=enName(db.nat),fill=s=>s.replace(/\{(topic|count|lang|native)\}/g,(_,k)=>({topic,count:db.ai.n,lang:L,native:N})[k]);
  const prompt=fill(db.ai.prompt.trim()||DEFP)+'\n\n'+fill('Reply with JSON only, no other text: {"cards":[{"w":"word or phrase in {lang}","tr":"translation in {native}","note":"example sentence in {lang}"}]}')
    +(have.length?'\nThe learner already knows these words, do not repeat them: '+have.slice(-300).join(', '):'');
  try{
    const e=aiPick('cards');if(!e)throw Error('aiNoKey');const j=await aiFetch('/chat/completions',{model:e.m,messages:[{role:'user',content:prompt}]},c.signal,e.p);if(c!==gen.ctl)return;
    const msg=j.choices&&j.choices[0]&&j.choices[0].message,cards=parseCards(msg&&msg.content);if(!cards)throw Error('aiParse');
    const low=new Set(have.map(w=>w.toLocaleLowerCase())),seen=new Set();
    gen.cards=cards.filter(x=>{const k=x.w.toLocaleLowerCase();if(low.has(k)||seen.has(k))return false;seen.add(k);return true});
    gen.pick=new Set(gen.cards.map((_,i)=>i));$('gnSt').textContent=gen.cards.length?'':t('genNone');
    if(gen.cards.length){$('gnGrp').value=topic.slice(0,60);$('gnRes').hidden=false;renderGen()}
  }catch(e){if(c===gen.ctl)$('gnSt').textContent=aiErr(e)}
  finally{clearTimeout(tm);if(c===gen.ctl){gen.ctl=null;$('gnGo').disabled=false}}
};
$('gnAdd').onclick=()=>{
  const l=db.cur,low=s=>s.toLocaleLowerCase(),have=new Set(deck().map(x=>low(x.w)));let g=$('gnGrp').value.trim();g=g&&sameG(l,g);
  const n=Date.now(),add=[...gen.pick].sort((a,b)=>a-b).map(i=>gen.cards[i]).filter(c=>!have.has(low(c.w)))
    .map((c,k)=>({id:uid()+k,lang:l,w:c.w,tr:c.tr,note:c.note,gs:g?[g]:[],at:n-k,due:n+k,step:0,rdue:n+k,rstep:0,hard:0}));
  const old=db.words;db.words=old.concat(add);if(!save()){db.words=old;return}
  closeS();toast(t('added')+': '+add.length);
};
$('toGen').onclick=()=>{closeS();openGen()};

/* ---------- ИИ: описание к слову ---------- */
let noteCtl=null;
function noteBusy(on){const b=$('noteAi');b.disabled=on;b.classList.toggle('busy',on);if(on)wait(b.lastChild,'genning');else b.lastChild.textContent=t('genGo');noteBtn()}
// «Сгенерировать» под описанием видно, только пока поле пустое
function noteBtn(){const b=$('noteAi');b.hidden=!aiOn('note')||!b.disabled&&(!!$('note').value.trim()||!$('w').value.trim()||!$('tr').value.trim())}
$('noteAi').append(ic('spark'),h('span'));for(const k of['note','w','tr'])$(k).addEventListener('input',noteBtn);
// поле описания растёт вместе с текстом
function growNote(){const n=$('note');n.style.height='';if(n.scrollHeight>n.clientHeight)n.style.height=Math.min(n.scrollHeight+2,360)+'px'}
$('note').addEventListener('input',growNote);
$('noteAi').onclick=async()=>{
  const w=$('w').value.trim(),tr=$('tr').value.trim(),l=editing?editing.lang:db.cur;if(!w){$('st').textContent=t('needWord');$('w').focus();return}
  noteCtl&&noteCtl.abort();const c=noteCtl=new AbortController(),tm=setTimeout(()=>c.abort(),30000);noteBusy(true);$('st').textContent='';
  const fill=s=>s.replace(/\{(word|translation|lang|native)\}/g,(_,k)=>({word:w,translation:tr||'—',lang:enName(l),native:enName(db.nat)})[k]);
  try{
    const e=aiPick('note');if(!e)throw Error('aiNoKey');const j=await aiFetch('/chat/completions',{model:e.m,messages:[{role:'user',content:fill(db.ai.noteP.trim()||DEFN)}]},c.signal,e.p);if(c!==noteCtl)return;
    let v=j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;if(Array.isArray(v))v=v.map(x=>x&&x.text||'').join('');
    v=String(v||'').replace(/```[a-z]*\n?/gi,'').replace(/\*\*|__|^#+\s*/gm,'').replace(/\n{3,}/g,'\n\n').trim().slice(0,1000);if(!v)throw Error('aiParse');
    const n=$('note'),old=n.value;n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));$('st').textContent='';
    if(old.trim())toast(t('noteRepl'),t('undo'),()=>{n.value=old;n.dispatchEvent(new Event('input',{bubbles:true}))});
  }catch(e){if(c===noteCtl)$('st').textContent=aiErr(e)}
  finally{clearTimeout(tm);if(c===noteCtl){noteCtl=null;noteBusy(false)}}
};

/* ---------- ИИ: настройки ---------- */
// поле «Добавить модель»: если список моделей сервиса известен — выпадающий список, иначе — ввод
const aiList={};
function showModel(){
  const ids=aiList[db.ai.prov],list=$('sAiList'),inp=$('sAiModel'),sel=!!ids&&!inp.dataset.manual;list.hidden=!sel;inp.hidden=sel;$('aiAddBtn').hidden=sel;
  if(sel){const have=new Set(db.ai.saved.filter(e=>e.p===db.ai.prov).map(e=>e.m));
    list.replaceChildren(new Option(t('aiPickM'),''),...ids.filter(x=>!have.has(x)).map(x=>new Option(x,x)),new Option(t('aiOther'),'\u0000'));list.value=''}
}
async function loadModels(quiet){
  const p=db.ai.prov;if(!quiet)wait($('aiSt'),'');
  try{const j=await aiFetch('/models',null,undefined,p);const ids=(Array.isArray(j.data)?j.data:Array.isArray(j.models)?j.models:[]).map(m=>String(m.id||m.name||'').replace(/^models\//,''))
      .filter(x=>x&&!/embed|imagen|veo|tts|aqa|image|audio|live|whisper|dall-e|moderation|transcribe|realtime|robotics|computer-use/i.test(x)).sort();
    if(ids.length)aiList[p]=ids;if(p===db.ai.prov){showModel();if(!quiet)$('aiSt').textContent=t('aiOk')+': '+ids.length}
  }catch(e){if(!quiet&&p===db.ai.prov)$('aiSt').textContent=aiErr(e)}
}
// список своих моделей: нажатие делает модель активной, крестик удаляет
function renderMods(){
  const S=db.ai.saved;
  $('aiMods').replaceChildren(...(S.length?S.map(e=>{
    const k=mkey(e),on=k===db.ai.act,b=h('button','in',h('i','tick'+(on?' on':''),...(on?[ic('ok')]:[])),h('span','',e.m,h('small','',pname(e.p)+(aiReady(e)?'':' · '+t('notSet')))));
    b.type='button';b.setAttribute('aria-pressed',on);b.onclick=()=>{db.ai.act=k;save();renderMods()};
    const d=h('button','x',ic('close'));d.type='button';d.ariaLabel=t('aiDel')+': '+e.m;
    d.onclick=()=>{const old=JSON.parse(JSON.stringify(db.ai));db.ai.saved=S.filter(x=>x!==e);db.ai=cleanAi(db.ai);save();renderMods();showModel();
      toast(t('aiDel')+': '+e.m,t('undo'),()=>{db.ai=old;save();renderMods();showModel()})};
    return h('div','mrow',b,d)}):[h('div','none',t('aiNoMods'))]));
  // у каждого промпта своя модель или «Активная модель»
  for(const[id,task]of[['sUseCards','cards'],['sUseNote','note']]){
    $(id).replaceChildren(new Option(t('aiUseAct'),''),...S.map(e=>new Option(e.m+' · '+pname(e.p),mkey(e))));$(id).value=db.ai.use[task];
  }
}
function addModel(m){
  m=(m||'').trim().slice(0,200);if(!m)return;const e={p:db.ai.prov,m},k=mkey(e);
  if(!db.ai.saved.some(x=>mkey(x)===k)){db.ai.saved.push(e);if(!db.ai.act)db.ai.act=k;db.ai=cleanAi(db.ai);save()}
  $('sAiModel').value='';delete $('sAiModel').dataset.manual;renderMods();showModel();
}
function showAi(){
  const p=db.ai.prov,i=AI[p];
  $('sAiProv').replaceChildren(...Object.keys(AI).map(k=>new Option(k==='custom'?t('aiCustom'):AI[k].n+(k==='gemini'?' ★':''),k)));$('sAiProv').value=p;
  $('aiUrlF').hidden=p!=='custom';$('sAiUrl').value=db.ai.url;$('sAiKey').value=aiKey();
  $('aiGet').hidden=!i.k;if(i.k)$('aiGet').href=i.k;
  $('sAiModel').value='';$('sAiModel').placeholder=i.m||' ';$('aiAddBtn').textContent=t('aiAddBtn');renderMods();showModel();if(aiKey()&&!aiList[p])loadModels(true);
  $('sAiPrompt').value=db.ai.prompt||DEFP;$('sAiNoteP').value=db.ai.noteP||DEFN;
}
function saveAi(){
  const p=db.ai.prov;db.ai.url=$('sAiUrl').value.trim();
  const pr=$('sAiPrompt').value.trim();db.ai.prompt=pr&&pr!==DEFP?pr:'';const np=$('sAiNoteP').value.trim();db.ai.noteP=np&&np!==DEFN?np:'';save();
  try{const k=$('sAiKey').value.trim();k?localStorage.setItem(AIK+p,k):localStorage.removeItem(AIK+p)}catch(e){toast(t('full'))}
}
$('sAiProv').onchange=e=>{saveAi();db.ai.prov=e.target.value;delete $('sAiModel').dataset.manual;save();showAi();$('aiSt').textContent=''};
$('sAiUrl').onchange=()=>{saveAi();renderMods()};$('sAiPrompt').onchange=$('sAiNoteP').onchange=saveAi;
$('sAiKey').onchange=()=>{saveAi();delete aiList[db.ai.prov];renderMods();if(aiKey())loadModels(true)};
$('aiReset').onclick=()=>{$('sAiPrompt').value=DEFP;$('sAiNoteP').value=DEFN;saveAi()};
$('sAiList').onchange=e=>{const v=e.target.value;if(v==='\u0000'){$('sAiModel').dataset.manual='1';showModel();$('sAiModel').focus();return}if(v)addModel(v)};
$('aiAddBtn').onclick=()=>addModel($('sAiModel').value);
$('sAiModel').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();addModel($('sAiModel').value)}};
$('sUseCards').onchange=e=>{db.ai.use.cards=e.target.value;save()};$('sUseNote').onchange=e=>{db.ai.use.note=e.target.value;save()};
$('aiTest').onclick=()=>{saveAi();delete $('sAiModel').dataset.manual;loadModels(false)};

/* ---------- вопрос ИИ о слове: ответ нигде не сохраняется ---------- */
let askS={w:null,msgs:[],ctl:null};
function openAsk(w){
  askS.ctl&&askS.ctl.abort();askS={w,msgs:[],ctl:null};
  $('askW').textContent=w.w;$('askW').lang=w.lang;$('askTr').textContent=w.tr;$('qa').replaceChildren();$('askSt').textContent='';
  $('askIn').value='';flab($('askIn'),t('askQ'),t('askPh'));$('askGo').ariaLabel=t('askGo');$('askGo').disabled=false;openS('ask1');
  $('askIn').focus({preventScroll:true});
}
$('askGo').append(ic('send'));
$('askF').onsubmit=async e=>{
  e.preventDefault();const q=$('askIn').value.trim(),w=askS.w;if(!q||!w||askS.ctl)return;
  const ai=aiPick();if(!aiReady(ai)){$('askSt').textContent=t('aiNoKey');return}
  const L=enName(w.lang),N=enName(db.nat),sys=`You are a friendly ${L} tutor. The learner is a ${N} speaker. They are studying the ${L} word "${w.w}" (${N}: "${w.tr}")${w.note?'. Their note: '+w.note:''}.\nAnswer their questions about this word briefly and clearly in ${N}. Give ${L} examples with ${N} translations where useful. Plain text, no markdown.`;
  askS.msgs.push({role:'user',content:q});$('qa').append(h('div','q',q));$('askIn').value='';$('askIn').dispatchEvent(new Event('input'));
  const c=askS.ctl=new AbortController(),tm=setTimeout(()=>c.abort(),45000);$('askGo').disabled=true;wait($('askSt'),'genning');
  try{
    const j=await aiFetch('/chat/completions',{model:ai.m,messages:[{role:'system',content:sys},...askS.msgs]},c.signal,ai.p);if(c!==askS.ctl)return;
    let v=j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;if(Array.isArray(v))v=v.map(x=>x&&x.text||'').join('');
    v=String(v||'').replace(/```[a-z]*\n?/gi,'').replace(/\*\*|__|^#+\s*/gm,'').replace(/\n{3,}/g,'\n\n').trim();if(!v)throw Error('aiParse');
    askS.msgs.push({role:'assistant',content:v});$('qa').append(h('div','a',v));$('askSt').textContent='';
  }catch(e){if(c===askS.ctl){askS.msgs.pop();$('askSt').textContent=aiErr(e)}}
  finally{clearTimeout(tm);if(c===askS.ctl){askS.ctl=null;$('askGo').disabled=false;const b=$('ask1').querySelector('.body');b.scrollTop=b.scrollHeight}}
};

/* ---------- персональные настройки ---------- */
function renderAccent(){
  const own=!ACCENTS.some(x=>x[1]===db.accent),pick=c=>{db.accent=c;applyAccent();save();renderAccent()};
  const sw=ACCENTS.map(([k,c])=>{const b=h('button','sw',...(c===db.accent?[ic('ok')]:[]));b.type='button';b.style.background=c;b.ariaLabel=t('c_'+k);b.setAttribute('aria-pressed',c===db.accent);b.onclick=()=>pick(c);return b});
  // свой цвет: системный выбор цвета под радужной кнопкой
  const inp=h('input');inp.type='color';inp.value=db.accent;inp.ariaLabel=t('c_own');inp.oninput=()=>{db.accent=inp.value.toLowerCase();applyAccent()};inp.onchange=()=>{save();renderAccent()};
  const o=h('label','sw own',inp,...(own?[ic('ok')]:[]));if(own)o.style.background=db.accent;o.setAttribute('aria-pressed',own);
  $('accents').replaceChildren(...sw,o);
}

/* ---------- черновики ---------- */
const DK='slovo.drafts';let drafts={};try{const d=JSON.parse(localStorage.getItem(DK));if(d&&typeof d==='object'&&!Array.isArray(d))drafts=d}catch(e){}
function setDraft(k,v){if(v)drafts[k]=v;else if(k in drafts)delete drafts[k];else return;try{localStorage.setItem(DK,JSON.stringify(drafts))}catch(e){}}
const dropDraft=k=>setDraft(k,null);
const dkey=()=>editing?editing.id:'new:'+db.cur;
const baseOf=x=>x?{w:x.w,tr:x.tr,note:x.note,gs:[...x.gs]}:{w:'',tr:'',note:'',gs:(fval()||[]).filter(Boolean)};
let egs=[];   // группы слова в окне редактирования
function keepDraft(){
  const b=baseOf(editing),v={w:$('w').value,tr:$('tr').value,note:$('note').value,gs:[...egs],grp:$('grp').value};
  const diff=editing?['w','tr','note'].some(k=>b[k]!==v[k])||b.gs.join('\n')!==v.gs.join('\n')||!!v.grp.trim():!!(v.w.trim()||v.tr.trim()||v.note.trim());
  setDraft(dkey(),diff?{...v,auto:{...auto}}:null);$('clr').hidden=!diff;
}
function fill(v){for(const k of['w','tr','note','grp'])$(k).value=typeof v[k]==='string'?v[k]:'';egs=cleanGs(Array.isArray(v.gs)?v.gs:[v.grp]);if(!Array.isArray(v.gs))$('grp').value='';chips();if(typeof noteBtn==='function'){noteBtn();growNote()}}
function chips(){
  const l=editing?editing.lang:db.cur;
  // все группы словаря + новые, введённые здесь; нажатие включает и выключает группу у слова
  const all=cleanGs([...groups(l),...egs]);
  $('chips').replaceChildren(...all.map(g=>{const on=egs.includes(g),b=h('button','',g);b.type='button';b.setAttribute('aria-pressed',on);b.onclick=()=>{egs=on?egs.filter(x=>x!==g):cleanGs([...egs,g]);chips();keepDraft()};return b}));
}

/* ---------- добавление и перевод ---------- */
let editing=null,auto={w:false,tr:false},timer=null,ctl=null;
function openEdit(x){
  editing=x;auto={w:false,tr:false};const l=x?x.lang:db.cur;
  const dr=drafts[dkey()];
  fill(dr||baseOf(x));$('clr').hidden=!dr;$('toBulk').hidden=!!x;$('toGen').hidden=!!x;requestAnimationFrame(growNote);$('noteAi').ariaLabel=t('genNote');noteBusy(false);if(dr&&dr.auto)auto={w:!!dr.auto.w,tr:!!dr.auto.tr};
  $('w').placeholder=t('word');$('tr').placeholder=t('trans');$('w').lang=l;$('tr').lang=db.nat;
  document.querySelectorAll('.paste').forEach(b=>b.ariaLabel=t('paste'));$('wl').textContent=langName(l);$('trl').textContent=langName(db.nat);$('st').textContent=dr?t('draft'):'';$('del').hidden=!x;
  flab($('note'),t('note'));flab($('grp'),t('newGrp'));chips();$('trBtn').hidden=db.auto;
  openS('edit');if(!x)$('w').focus({preventScroll:true});
  if(dr&&!$('tr').value.trim()&&$('w').value.trim())typed('w','tr');else if(dr&&!$('w').value.trim()&&$('tr').value.trim())typed('tr','w');
  // фокус прямо в обработчике касания, иначе iOS не покажет клавиатуру
}
function cancelTr(){clearTimeout(timer);if(ctl)ctl.abort();ctl=null}
async function translate(text,from,to,signal){
  const key=getKey(),proxy=db.proxy;if(!key||!proxy)throw Error('noKey');
  let r;try{r=await fetch(proxy,{method:'POST',signal,headers:{'Content-Type':'application/json','Authorization':'DeepL-Auth-Key '+key},
    body:JSON.stringify({text:[text],source_lang:from.toUpperCase(),target_lang:to==='en'?'EN-US':to.toUpperCase()})})}catch(e){if(e.name==='AbortError')throw e;throw Error('net')}
  if(r.status===401||r.status===403)throw Error('badKey');if(r.status===456)throw Error('quota');if(!r.ok)throw Error('net');
  let v;try{v=(await r.json()).translations[0].text}catch(e){if(e.name==='AbortError')throw e;throw Error('net')}return v;
}
function typed(src,dst){
  auto[src]=false;cancelTr();$('st').textContent='';
  const d=$(dst),s=$(src).value.trim();
  if(d.value.trim()&&!auto[dst])return;                // своё, введённое руками, не трогаем
  if(!s){if(auto[dst]){d.value='';auto[dst]=false;noteBtn()}return}
  if(db.auto)timer=setTimeout(()=>runTr(src,dst,s),db.delay);
}
async function runTr(src,dst,s){
  cancelTr();const c=ctl=new AbortController(),fw=src==='w',l=editing?editing.lang:db.cur,d=$(dst);
  if(getKey()&&db.proxy)wait($('st'),'translating');
  try{const v=await translate(s,fw?l:db.nat,fw?db.nat:l,c.signal);if(c!==ctl)return;d.value=v;auto[dst]=true;$('st').textContent='';keepDraft();noteBtn()}
  catch(e){if(c===ctl&&e.name!=='AbortError')$('st').textContent=t(e.message in T.en?e.message:'net')}
}
// без автоперевода: переводим то поле, которое заполнено руками
$('trBtn').onclick=()=>{
  const w=$('w').value.trim(),tr=$('tr').value.trim();
  if(w&&!auto.w)runTr('w','tr',w);else if(tr)runTr('tr','w',tr);else if(w)runTr('w','tr',w);else $('st').textContent=t('needBoth');
};
// вставка из буфера: кнопка видна, пока поле в фокусе
document.querySelectorAll('.paste').forEach(b=>{
  b.append(ic('paste'));if(!navigator.clipboard||!navigator.clipboard.readText)b.remove();
  b.onpointerdown=e=>e.preventDefault();                 // не забираем фокус, клавиатура остаётся
  b.onclick=async()=>{
    const f=$(b.dataset.f);let v;try{v=(await navigator.clipboard.readText()).replace(/\s+/g,' ').trim().slice(0,300)}catch(e){$('st').textContent=t('noPaste');return}
    if(!v)return;f.focus({preventScroll:true});f.setRangeText(v,f.selectionStart??f.value.length,f.selectionEnd??f.value.length,'end');
    f.dispatchEvent(new Event('input',{bubbles:true}));
  };
});
$('w').oninput=()=>typed('w','tr');$('tr').oninput=()=>typed('tr','w');
// новая группа: Enter или запятая добавляют её к слову
function addGrp(){const v=$('grp').value.replace(/,/g,' ').trim();if(!v)return false;egs=cleanGs([...egs,sameG(editing?editing.lang:db.cur,v)]);$('grp').value='';chips();keepDraft();return true}
$('grp').onkeydown=e=>{if((e.key==='Enter'||e.key===',')&&!e.isComposing&&$('grp').value.trim()){e.preventDefault();addGrp()}};
$('grp').oninput=()=>{if($('grp').value.includes(','))addGrp()};
$('form').addEventListener('input',keepDraft);
$('clr').onclick=()=>{cancelTr();auto={w:false,tr:false};fill(baseOf(editing));dropDraft(dkey());$('clr').hidden=true;$('st').textContent=''};
$('toBulk').onclick=()=>{closeS();openBulk()};
$('w').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!$('tr').value.trim()){e.preventDefault();$('tr').focus()}};
$('form').onsubmit=e=>{
  e.preventDefault();addGrp();const w=$('w').value.trim(),tr=$('tr').value.trim(),l=editing?editing.lang:db.cur,note=$('note').value.trim(),gs=cleanGs(egs);
  if(!w||!tr){$('st').textContent=t('needBoth');return}
  if(db.words.some(x=>x!==editing&&x.lang===l&&x.w.toLocaleLowerCase()===w.toLocaleLowerCase())){$('st').textContent=t('dup');return}
  if(editing){const old={...editing};Object.assign(editing,{w,tr,note,gs});if(!save()){Object.assign(editing,old);return}}
  else{const n=Date.now();db.words.push({id:uid(),lang:l,w,tr,note,gs,at:n,due:n,step:0,rdue:n,rstep:0,hard:0});if(!save()){db.words.pop();return}if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}
  dropDraft(dkey());closeS();
};
$('del').onclick=()=>{const x=editing;closeS();remove(x)};

/* ---------- настройки ---------- */
function texts(){
  document.documentElement.lang=db.ui;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  flab($('q'),t('search'));$('toSet').ariaLabel=t('settings');$('toStat').ariaLabel=t('stats');document.querySelectorAll('.grab').forEach(g=>g.ariaLabel=t('close'));
  for(const[id,k]of[['lib','library'],['edit','word'],['dict','dicts'],['flt','study'],['stat','stats'],['bulk','bulk'],['gen','gen'],['grps','mng'],['grp1','group'],['move','toGroup'],['set','settings'],['ask1','askAi'],['setMe','secMe'],['setLang','secLang'],['setTr','secTr'],['setAi','ai'],['setBak','backup']])$(id).ariaLabel=t(k);
  $('sUi').replaceChildren(...LANGS.map(l=>new Option(langName(l,l),l)));$('sUi').value=db.ui;
  $('sNat').replaceChildren(...LANGS.map(l=>new Option(langName(l),l)));$('sNat').value=db.nat;
}
function showDelay(){$('delayV').textContent=new Intl.NumberFormat(db.ui,{style:'unit',unit:'second',unitDisplay:'short',maximumFractionDigits:1}).format(db.delay/1000);$('delayF').hidden=!db.auto}
// настройки: список разделов, каждый открывается своей шторкой поверх
const SECS=[['setMe','secMe','brush','c5'],['setLang','secLang','globe','c1'],['setTr','secTr','trn','c2'],['setAi','ai','spark','c3'],['setBak','backup','box','c4']];
function secSub(id){
  if(id==='setMe'){const a=ACCENTS.find(x=>x[1]===db.accent);return t('accent')+': '+(a?t('c_'+a[0]):t('c_own'))}
  if(id==='setLang')return langName(db.ui,db.ui)+' · '+t('native')+': '+langName(db.nat);
  if(id==='setTr')return getKey()&&db.proxy?(db.auto?t('autoOn')+' · '+$('delayV').textContent:t('byBtn')):t('notSet');
  if(id==='setAi'){const e=aiPick();return aiReady(e)?pname(e.p)+' · '+e.m:t('notSet')}
  return t('exp')+' · '+t('imp');
}
function renderSet(){
  showDelay();
  $('sList').replaceChildren(...SECS.map(([id,k,icon,c])=>{const b=h('button','srow',h('i','sic '+c,ic(icon)),h('span','',t(k),h('small','',secSub(id))),ic('chev'));b.type='button';b.onclick=()=>openSec(id);return b}));
}
function openSec(id){
  if(id==='setTr'){$('sKey').value=getKey();$('sProxy').value=db.proxy;$('sAuto').checked=db.auto;$('sDelay').value=db.delay;showDelay();$('tst').textContent=''}
  if(id==='setAi'){showAi();$('aiSt').textContent=''}
  if(id==='setMe')renderAccent();
  openS(id);
}
function openSet(){texts();renderSet();openS('set')}
function saveSet(){
  let p=$('sProxy').value.trim();if(p&&!/^https?:\/\//i.test(p))p='https://'+p;
  if(/^http:/i.test(p)&&!/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(p))p=p.replace(/^http:/i,'https:');  // ключ только по https
  db.proxy=p;$('sProxy').value=p;save();
  try{const k=$('sKey').value.trim();k?localStorage.setItem(KEYK,k):localStorage.removeItem(KEYK)}catch(e){toast(t('full'))}
}
$('sKey').onchange=$('sProxy').onchange=saveSet;
$('sAuto').onchange=e=>{db.auto=e.target.checked;save();showDelay()};
$('sDelay').oninput=e=>{db.delay=+e.target.value;showDelay()};$('sDelay').onchange=()=>save();
$('sUi').onchange=e=>{db.ui=e.target.value;save();texts();showDelay();showAi()};
$('sNat').onchange=e=>{db.nat=e.target.value;if(db.cur===db.nat){db.cur=LANGS.find(l=>l!==db.nat);resetRun()}save()};
$('test').onclick=async()=>{saveSet();wait($('tst'),'translating');try{const v=await translate('hello','en',db.nat==='en'?'de':db.nat);$('tst').textContent=t('ok')+': hello → '+v}catch(e){$('tst').textContent=t(e.message in T.en?e.message:'net')}};
$('exp').onclick=async()=>{
  const name='slovo-'+new Date().toISOString().slice(0,10)+'.json',f=new File([JSON.stringify({app:'slovo',words:db.words,stats:db.stats},null,1)],name,{type:'application/json'});
  if(navigator.maxTouchPoints&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=h('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
$('imp').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const d=JSON.parse(await f.text());if(!d||!Array.isArray(d.words))throw 0;
    const L=d.words.map(cleanWord).filter(Boolean);if(!L.length)throw 0;
    const old=db.words,k=x=>x.lang+'|'+x.w.toLocaleLowerCase(),ids=new Set(old.map(x=>x.id)),ks=new Set(old.map(k)),add=[];
    for(const x of L)if(!ids.has(x.id)&&!ks.has(k(x))){ids.add(x.id);ks.add(k(x));add.push(x)}
    const os=db.stats,ns=JSON.parse(JSON.stringify(os));for(const[day,v]of Object.entries(cleanStats(d.stats)))for(const[l,a]of Object.entries(v)){const c=(ns[day]=ns[day]||{})[l];if(!c||c[0]<a[0])ns[day][l]=a}
    db.words=old.concat(add);db.stats=ns;resetRun();if(!save()){db.words=old;db.stats=os;return}toast(t('imported')+': '+add.length);
  }catch(_){toast(t('badFile'))}
};

/* ---------- запуск ---------- */
// поля настроек: подпись над полем превращаем в подпись на границе, как у остальных полей
document.querySelectorAll('label.fld:not(.rng)').forEach(l=>{
  const sp=l.querySelector(':scope>span[data-t]'),ctl=[...l.children].filter(e=>e.matches('input,select,textarea'));if(!sp||!ctl.length)return;
  const w=h('div','fl');ctl[0].before(w);w.append(...ctl,sp);sp.className='flab';
  for(const c of ctl)if(c.matches('input,textarea')&&!c.placeholder)c.placeholder=' ';
});
$('libIc').append(ic('lib'));$('toSet').append(ic('gear'));$('toStat').append(ic('stat'));$('ansOk').append(ic('ok'));applyAccent();texts();render();
addEventListener('storage',e=>{if(e.key===DBK){db=load();applyAccent();resetRun();texts();while(stack.length)closeS();render()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!stack.length&&!flipped&&document.activeElement!==$('ans'))render()});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
