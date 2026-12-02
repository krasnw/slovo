'use strict';
const t=k=>T[db.ui][k];
function langName(c,ui=db.ui){let n=c;try{n=new Intl.DisplayNames([ui],{type:'language'}).of(c)}catch(e){}return n.charAt(0).toLocaleUpperCase(ui)+n.slice(1)}

/* ---------- хранилище: ключи с префиксом, чтобы не пересечься с другими страницами на том же github.io ---------- */
const DBK='slovo.db',KEYK='slovo.deepl';
function cleanWord(x){
  if(!x||typeof x.w!=='string'||typeof x.tr!=='string'||!LANGS.includes(x.lang))return null;
  const w=x.w.trim().slice(0,300),tr=x.tr.trim().slice(0,300);if(!w||!tr)return null;
  const n=(v,d)=>Number.isFinite(v)&&v>=0&&v<864e13?v:d;
  const s=(v,m)=>typeof v==='string'?v.trim().slice(0,m):'';
  return{note:s(x.note,1000),grp:s(x.grp,60),id:typeof x.id==='string'&&x.id?x.id:uid(),lang:x.lang,w,tr,at:n(x.at,Date.now()),due:n(x.due,0),step:Math.min(7,Math.floor(n(x.step,0)))};
}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,9)}
function load(){
  let d={};try{d=JSON.parse(localStorage.getItem(DBK))||{}}catch(e){}
  const one=(v,def)=>LANGS.includes(v)?v:def,sys=(navigator.language||'ru').slice(0,2);
  const o={ui:one(d.ui,one(sys,'ru')),nat:one(d.nat,'ru'),cur:one(d.cur,'pl'),rev:!!d.rev,flt:d.flt&&typeof d.flt==='object'&&!Array.isArray(d.flt)?d.flt:{},proxy:typeof d.proxy==='string'?d.proxy:'',words:(Array.isArray(d.words)?d.words:[]).map(cleanWord).filter(Boolean)};
  if(o.cur===o.nat)o.cur=LANGS.find(l=>l!==o.nat);return o;
}
let db=load();
function save(){try{localStorage.setItem(DBK,JSON.stringify(db));return true}catch(e){toast(t('full'));return false}}
const getKey=()=>{try{return localStorage.getItem(KEYK)||''}catch(e){return''}};

/* ---------- мелочи ---------- */
const $=id=>document.getElementById(id);
function h(tag,cls,...kids){const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids);return e}
const P={flt:'<path d="M4 6h16M7 12h10M10 18h4"/>',lib:'<path d="M4 5a2 2 0 0 1 2-2h4v18H6a2 2 0 0 1-2-2zM10 3h4v18h-4M14.5 4.5l3.6-.9L21 19.5l-4 1"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',del:'<path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7zM11 9l6 6M17 9l-6 6"/>'};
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
function closeS(){const id=stack.pop();if(!id)return;if(document.activeElement)document.activeElement.blur();const s=$(id);s.style.transform='';s.classList.remove('on');syncInert();const o=opener.pop();if(o&&o.isConnected&&!o.matches('input'))o.focus({preventScroll:true});if(id==='edit')cancelTr();if(id==='set')saveSet();if(!stack.length)render();else if(stack.includes('lib'))renderLib()}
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
let cur=null,flipped=false,busy=false,practice=null;
const deck=()=>db.words.filter(x=>x.lang===db.cur);
const groups=l=>[...new Set(db.words.filter(x=>x.lang===l&&x.grp).map(x=>x.grp))].sort((a,b)=>a.localeCompare(b,db.ui));
// фильтр: undefined — все слова, '' — без группы, строка — группа; если группа опустела, снова все
function fval(){const f=db.flt[db.cur];return typeof f==='string'&&groups(db.cur).length&&db.words.some(x=>x.lang===db.cur&&x.grp===f)?f:undefined}
const shown=L=>{const f=fval();return f===undefined?L:L.filter(x=>x.grp===f)};
const queue=()=>shown(dueOf(db.cur));
const dueOf=l=>db.words.filter(x=>x.lang===l&&x.due<=Date.now()).sort((a,b)=>a.due-b.due);
function pick(){
  if(practice){practice=practice.filter(id=>db.words.some(x=>x.id===id&&x.lang===db.cur));if(practice.length)return db.words.find(x=>x.id===practice[0]);practice=null}
  return queue()[0]||null;
}
function schedule(w,ok){
  if(!ok){w.step=0;w.due=Date.now();return}         // забытое уходит в конец сегодняшней очереди
  const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+DAYS[Math.min(w.step,DAYS.length-1)]);
  w.due=d.getTime();w.step=Math.min(w.step+1,7);
}
function grade(ok){
  if(!cur||busy)return;busy=true;
  if(practice){const id=practice.shift();if(!ok)practice.push(id)}else{schedule(cur,ok);save()}
  const m=document.querySelector('.mover');
  const done=()=>{busy=false;render();const n=document.querySelector('.mover');if(n&&n.animate)n.animate([{transform:'scale(.94)',opacity:0},{transform:'none',opacity:1}],{duration:200,easing:'ease-out'})};
  if(m&&m.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    m.animate([{transform:m.style.transform||'none',opacity:1},{transform:`translateX(${ok?110:-110}%) rotate(${ok?8:-8}deg)`,opacity:0}],{duration:220,easing:'ease-in',fill:'forwards'});setTimeout(done,220);
  }else done();
}
function size(e,s){const n=[...s].reduce((a,c)=>a+(c>'⿿'?1.8:1),0);const long=Math.max(...s.split(/\s+/).map(x=>x.length));if(n>70)e.classList.add('l');else if(n>28||long>13)e.classList.add('m')}
function face(txt,lang,cls,note){const a=h('div','t',txt);a.lang=lang;size(a,txt);
  const f=h('div','face '+cls,a),foot=h('div','foot');
  if(cls==='b'&&note)f.append(h('div','note',note));
  if(cls==='f'){const n=practice?practice.length:queue().length;foot.append(h('span','left',String(n),h('i')));f.append(foot)}return f}
function render(){
  if(busy)return;
  cur=pick();flipped=false;const st=$('stage');
  if(cur){
    const A=[cur.w,cur.lang],B=[cur.tr,db.nat],[f,b]=db.rev?[B,A]:[A,B];
    const c=h('div','card',face(...f,'f'),face(...b,'b',cur.note));c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label',f[0]+'. '+t('flipHint'));
    c.lastChild.setAttribute('aria-hidden','true');
    const m=h('div','mover',c);m.style.perspective='1600px';st.replaceChildren(m);drag(m,c,cur.note?b[0]+'. '+cur.note:b[0],f[0]);
  }else{
    const all=shown(deck()),top=h('div'),box=h('div','msg',top);
    top.append(h('h1','',t(all.length?'doneT':'emptyT')));
    if(all.length){
      const next=Math.min(...all.map(x=>x.due));
      top.append(h('p','',t('doneNext')+': '+new Intl.DateTimeFormat(db.ui,{day:'numeric',month:'long'}).format(next)));
      const b=h('button','pill',t('practice'));b.onclick=()=>{practice=all.map(x=>x.id);for(let i=practice.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[practice[i],practice[j]]=[practice[j],practice[i]]}render()};box.append(b);
    }else top.append(h('p','',t('emptyP')));
    st.replaceChildren(box);
  }
  renderBar();
}
function renderBar(){
  const b=$('bar');b.classList.toggle('grade',flipped);
  if(flipped){const n=h('button','pill no',t('again')),y=h('button','pill yes',t('know'));n.onclick=()=>grade(false);y.onclick=()=>grade(true);b.replaceChildren(n,y);return}
  const l=h('button','round',ic('lib')),a=h('button','pill',t('add')),f=h('button','round',flag(db.cur));
  l.ariaLabel=t('library');f.ariaLabel=t('dicts')+': '+langName(db.cur);
  l.onclick=()=>{$('q').value='';renderLib();openS('lib')};a.onclick=()=>openEdit(null);f.onclick=openDict;
  const g=h('button','round',ic('flt')),v=fval();g.classList.toggle('act',v!==undefined);g.ariaLabel=t('filter')+': '+(v===undefined?t('allWords'):v||t('noGroup'));g.onclick=openFlt;b.replaceChildren(l,a,g,f);
}
function flip(c,back,front){if(busy)return;const was=flipped;flipped=!flipped;c.classList.toggle('flip',flipped);c.firstChild.setAttribute('aria-hidden',flipped);c.lastChild.setAttribute('aria-hidden',!flipped);c.setAttribute('aria-label',(flipped?back:front)+'. '+t('flipHint'));if(was!==flipped)renderBar()}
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
  c.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip(c,back,front)}};
}
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&stack.length)return closeS();
  if(stack.length)return;if(e.key==='ArrowLeft')grade(false);if(e.key==='ArrowRight')grade(true);
});

/* ---------- словарь ---------- */
function renderLib(){
  const all=deck();$('libSub').textContent=t('words')+': '+all.length;
  const s=h('span','',h('small','',t('learning')),langName(db.cur));$('libSel').replaceChildren(flag(db.cur),s);
  const q=$('q').value.trim().toLocaleLowerCase(),L=all.filter(x=>!q||(x.w+' '+x.tr+' '+x.grp+' '+x.note).toLocaleLowerCase().includes(q)).sort((a,b)=>b.at-a.at);
  $('q').hidden=!all.length;
  $('list').replaceChildren(...(L.length?L.map(row):[h('div','none',t(all.length?'nothing':'emptyT'))]));
}
let openRow=null;
function row(x){
  const w=h('span','',x.w,h('small','',x.tr+(x.grp?' · '+x.grp:''))),i=h('button','in',w),d=h('button','del',ic('del')),r=h('div','row',d,i);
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
  db.words=db.words.filter(y=>y.id!==x.id);save();renderLib();
  toast(t('deleted'),t('undo'),()=>{if(!db.words.some(y=>y.id===x.id))db.words.push(x);save();renderLib();if(!stack.length)render()});
}
$('q').oninput=renderLib;$('libSel').onclick=openDict;$('toSet').onclick=openSet;

function openDict(){
  const L=LANGS.filter(l=>l!==db.nat).sort((a,b)=>db.words.filter(x=>x.lang===b).length-db.words.filter(x=>x.lang===a).length);
  $('dl').replaceChildren(...L.map(l=>{
    const n=db.words.filter(x=>x.lang===l).length,d=dueOf(l).length;
    const b=h('button','in',flag(l),h('span','',langName(l),h('small','',t('words')+': '+n+(d?' · '+t('toRepeat')+': '+d:''))));
    if(l===db.cur){b.append('✓');b.setAttribute('aria-current','true')}
    b.onclick=()=>{if(db.cur!==l){db.cur=l;practice=null;save()}closeS()};return h('div','row',b)}));
  openS('dict');
}

function openFlt(){
  const L=deck(),v=fval(),opts=[[undefined,t('allWords')],...groups(db.cur).map(g=>[g,g])];
  if(opts.length>1&&L.some(x=>!x.grp))opts.push(['',t('noGroup')]);
  $('fl').replaceChildren(...opts.map(([g,name])=>{
    const M=g===undefined?L:L.filter(x=>x.grp===g),d=M.filter(x=>x.due<=Date.now()).length;
    const b=h('button','in',h('span','',name,h('small','',t('words')+': '+M.length+(d?' · '+t('toRepeat')+': '+d:''))));
    if(g===v){b.append('✓');b.setAttribute('aria-current','true')}
    b.onclick=()=>{if(g===undefined)delete db.flt[db.cur];else db.flt[db.cur]=g;practice=null;save();closeS()};return h('div','row',b)}));
  openS('flt');
}
function chips(){
  const l=editing?editing.lang:db.cur;
  $('chips').replaceChildren(...groups(l).map(g=>{const b=h('button','',g);b.type='button';b.setAttribute('aria-pressed',$('grp').value.trim()===g);b.onclick=()=>{$('grp').value=$('grp').value.trim()===g?'':g;chips()};return b}));
}

/* ---------- добавление и перевод ---------- */
let editing=null,auto={w:false,tr:false},timer=null,ctl=null;
function openEdit(x){
  editing=x;auto={w:false,tr:false};const l=x?x.lang:db.cur;
  $('w').value=x?x.w:'';$('tr').value=x?x.tr:'';$('w').placeholder=t('word');$('tr').placeholder=t('trans');$('w').lang=l;$('tr').lang=db.nat;
  $('wl').textContent=langName(l);$('trl').textContent=langName(db.nat);$('st').textContent='';$('del').hidden=!x;
  $('note').value=x?x.note:'';$('grp').value=x?x.grp:fval()||'';$('note').placeholder=$('note').ariaLabel=t('note');$('grp').placeholder=$('grp').ariaLabel=t('group');chips();
  openS('edit');if(!x)$('w').focus({preventScroll:true});  // фокус прямо в обработчике касания, иначе iOS не покажет клавиатуру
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
  if(!s){if(auto[dst]){d.value='';auto[dst]=false}return}
  const l=editing?editing.lang:db.cur;
  timer=setTimeout(async()=>{
    const c=ctl=new AbortController(),fw=src==='w';if(getKey()&&db.proxy)$('st').textContent=t('translating');
    try{const v=await translate(s,fw?l:db.nat,fw?db.nat:l,c.signal);if(c!==ctl)return;d.value=v;auto[dst]=true;$('st').textContent=''}
    catch(e){if(c===ctl&&e.name!=='AbortError')$('st').textContent=t(e.message in T.en?e.message:'net')}
  },700);
}
$('w').oninput=()=>typed('w','tr');$('tr').oninput=()=>typed('tr','w');
$('grp').oninput=chips;
$('w').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!$('tr').value.trim()){e.preventDefault();$('tr').focus()}};
$('form').onsubmit=e=>{
  e.preventDefault();const w=$('w').value.trim(),tr=$('tr').value.trim(),l=editing?editing.lang:db.cur,note=$('note').value.trim();let grp=$('grp').value.trim();
  grp=groups(l).find(g=>g.toLocaleLowerCase()===grp.toLocaleLowerCase())||grp;
  if(!w||!tr){$('st').textContent=t('needBoth');return}
  if(db.words.some(x=>x!==editing&&x.lang===l&&x.w.toLocaleLowerCase()===w.toLocaleLowerCase())){$('st').textContent=t('dup');return}
  if(editing){const old={...editing};Object.assign(editing,{w,tr,note,grp});if(!save()){Object.assign(editing,old);return}}
  else{const n=Date.now();db.words.push({id:uid(),lang:l,w,tr,note,grp,at:n,due:n,step:0});if(!save()){db.words.pop();return}if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}
  closeS();
};
$('del').onclick=()=>{const x=editing;closeS();remove(x)};

/* ---------- настройки ---------- */
function texts(){
  document.documentElement.lang=db.ui;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  $('q').placeholder=$('q').ariaLabel=t('search');$('toSet').ariaLabel=t('settings');document.querySelectorAll('.grab').forEach(g=>g.ariaLabel=t('close'));
  for(const[id,k]of[['lib','library'],['edit','word'],['dict','dicts'],['flt','filter'],['set','settings']])$(id).ariaLabel=t(k);
  $('sUi').replaceChildren(...LANGS.map(l=>new Option(langName(l,l),l)));$('sUi').value=db.ui;
  $('sNat').replaceChildren(...LANGS.map(l=>new Option(langName(l),l)));$('sNat').value=db.nat;
}
function openSet(){texts();$('sRev').checked=db.rev;$('sKey').value=getKey();$('sProxy').value=db.proxy;$('tst').textContent='';openS('set')}
function saveSet(){
  let p=$('sProxy').value.trim();if(p&&!/^https?:\/\//i.test(p))p='https://'+p;
  if(/^http:/i.test(p)&&!/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(p))p=p.replace(/^http:/i,'https:');  // ключ только по https
  db.proxy=p;$('sProxy').value=p;save();
  try{const k=$('sKey').value.trim();k?localStorage.setItem(KEYK,k):localStorage.removeItem(KEYK)}catch(e){toast(t('full'))}
}
$('sKey').onchange=$('sProxy').onchange=saveSet;
$('sUi').onchange=e=>{db.ui=e.target.value;save();texts()};
$('sNat').onchange=e=>{db.nat=e.target.value;if(db.cur===db.nat){db.cur=LANGS.find(l=>l!==db.nat);practice=null}save()};
$('sRev').onchange=e=>{db.rev=e.target.checked;save()};
$('test').onclick=async()=>{saveSet();$('tst').textContent=t('translating');try{const v=await translate('hello','en',db.nat==='en'?'de':db.nat);$('tst').textContent=t('ok')+': hello → '+v}catch(e){$('tst').textContent=t(e.message in T.en?e.message:'net')}};
$('exp').onclick=async()=>{
  const name='slovo-'+new Date().toISOString().slice(0,10)+'.json',f=new File([JSON.stringify({app:'slovo',words:db.words},null,1)],name,{type:'application/json'});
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
    db.words=old.concat(add);if(!save()){db.words=old;return}toast(t('imported')+': '+add.length);
  }catch(_){toast(t('badFile'))}
};

/* ---------- запуск ---------- */
$('libIc').append(ic('lib'));$('toSet').append(ic('gear'));texts();render();
addEventListener('storage',e=>{if(e.key===DBK){db=load();texts();if(!stack.length)render()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!stack.length&&!flipped)render()});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
