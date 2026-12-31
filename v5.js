// home ke bade buttons
const quick=el('div','','quick');[['🚗 Book','Book'],['🖼️ Gallery','Gallery'],['⭐ Feedback','Feedback'],['📞 Contact','Contact']].forEach(([t,p])=>quick.append(btn(t,()=>go(p))));
$('user').prepend(quick);PAGES.Home[1].push(quick);
// social logo saaf dikhein
const oldLinks=links;links=function(){oldLinks();$('social').querySelectorAll('a').forEach(a=>{const i=a.querySelector('img'),k=a.textContent.toLowerCase(),box=el('span','','ico');box.style.background=i.style.background;i.style.background='';if(BRAND[k]&&i.src.includes('jsdelivr'))i.src=`icons/${k}.svg`;i.before(box);box.append(i)})};links();
// cash ya online, naam mobile yaad
when.add(new Option('Cash stand par dein','cash'));const utr=inp('','hidden');utr.name='utr';$('book').append(utr);
['name','mobile'].forEach(k=>{f[k].value=localStorage.getItem(k)||'';f[k].addEventListener('change',()=>localStorage.setItem(k,f[k].value))});
$('book').addEventListener('reset',()=>setTimeout(()=>['name','mobile'].forEach(k=>f[k].value=localStorage.getItem(k)||'')));
const prevSubmit=$('book').onsubmit;$('book').onsubmit=async e=>{e.preventDefault();if(!db)return alert('Website Supabase se judi nahi hai. config.js me URL aur anon key daalein.');try{const c=$('cat').value;if(!rates[c]){await ensure();await content();if(!rates[c])return alert('Rates load nahi hue. Supabase me SQL files Run karein.')}utr.value=when.value==='cash'?'CASH':'';later=when.value!=='now';await prevSubmit(e);later=false}catch(x){fail(x)}};
// music: khud chale, ghumne wala button kahin bhi le jayein, wave
const wave=el('span','','wave');for(let n=0;n<14;n++){const b=el('b');b.style.animationDelay=-(n*7%10)/10+'s';wave.append(b)}live.append(wave);
audio.addEventListener('play',()=>{wave.classList.add('go');$('play').textContent='❚❚'});audio.addEventListener('pause',()=>{wave.classList.remove('go');$('play').textContent='▶'});
audio.play().catch(()=>{log('SOUND: screen par tap karte hi bajega');addEventListener('click',e=>{if(e.target!==$('play')&&audio.paused)audio.play()},{once:true})});
let from,moved;
function place(x,y){pl.style.right=pl.style.bottom='auto';pl.style.left=Math.max(4,Math.min(x,innerWidth-pl.offsetWidth-4))+'px';pl.style.top=Math.max(4,Math.min(y,innerHeight-pl.offsetHeight-4))+'px'}
disc.onpointerdown=e=>{const r=pl.getBoundingClientRect();from=[e.clientX,e.clientY,r.left,r.top];moved=false;disc.setPointerCapture(e.pointerId)};
disc.onpointermove=e=>{if(!from)return;const dx=e.clientX-from[0],dy=e.clientY-from[1];if(Math.hypot(dx,dy)>8)moved=true;if(moved)place(from[2]+dx,from[3]+dy)};
disc.onpointerup=disc.onpointercancel=()=>from=null;
disc.onclick=()=>{if(moved)return;const r=disc.getBoundingClientRect();pl.classList.toggle('open');if(pl.style.left)place(r.right-pl.offsetWidth,r.bottom-pl.offsetHeight)};
// round admin button: sabko dikhe, login page khole
$('auth').prepend(el('h2','Admin login'));const back=btn('← Website par wapas',()=>{document.body.classList.remove('alog');$('auth').hidden=true;back.hidden=true});back.hidden=true;$('auth').append(back);
fab.hidden=false;fab.onclick=()=>{scrollTo(0,0);if(role)return view(true);document.body.classList.add('alog');$('auth').hidden=back.hidden=false;tab(false)};
const prevStart=start;start=async s=>{const asked=document.body.classList.contains('alog');await prevStart(s);fab.hidden=false;if(me&&!me.is_anonymous){document.body.classList.remove('alog');back.hidden=true;if(asked&&!role)alert('Is email ko admin access nahi hai.')}};
// naam, tagline, owner role
const prevContent=content;content=async function(){await prevContent();document.querySelector('h1').textContent=S.name||CONFIG.BUSINESS_NAME;document.querySelector('header p').textContent=S.tagline||'Surakshit parking, aasaan booking';adminUI()};
const prevAdmin=adminUI;adminUI=function(){prevAdmin();if(!['owner','admin'].includes(role))return;const n=inp('Website ka naam','text',S.name||CONFIG.BUSINESS_NAME),t=inp('Tagline','text',S.tagline);
adm.prepend(card('Naam aur tagline',n,t,btn('Save karein',()=>{S.name=n.value;S.tagline=t.value;save()},'gold')));
adm.querySelectorAll('select').forEach(x=>{if([...x.options].some(o=>o.value==='moderator'))x.add(new Option('owner'))})};
// revenue aur 6 mahine ka graph
const graph=el('div');people.before(graph);
const prevPanel=panel;panel=async function(){await prevPanel();const paid=list.filter(b=>PAID.includes(b.status)),sum=r=>r.reduce((a,b)=>a+ +b.amount,0),now=new Date();
const months=[5,4,3,2,1,0].map(k=>{const d=new Date(now.getFullYear(),now.getMonth()-k,1);return[d.toLocaleString('en',{month:'short'}),sum(paid.filter(b=>new Date(b.created_at).toDateString().slice(4,7)===d.toDateString().slice(4,7)&&new Date(b.created_at).getFullYear()===d.getFullYear()))]});
const max=Math.max(1,...months.map(m=>m[1])),bars=el('div','','bars');months.forEach(([m,v])=>{const c=el('div'),i=el('i');i.style.height=v/max*110+'px';c.append(el('span','₹'+v),i,el('span',m));bars.append(c)});
graph.textContent='';graph.append(card('Revenue',el('p',`Kul ₹${sum(paid)} | Cash ₹${sum(paid.filter(b=>b.utr==='CASH'))} | Online ₹${sum(paid.filter(b=>b.utr!=='CASH'))}`),bars))};
