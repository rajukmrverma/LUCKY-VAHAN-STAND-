// ===== 1. Top broadcast: ab chalta hua (marquee) =====
const bcWrap=el('div','','bcw');bcText.className='bcm';bcBar.insertBefore(bcWrap,bcX);bcWrap.append(bcText);

// ===== 2. Gaana: fixed gol button, tap par square control, pakad kar kahin bhi le jayein =====
const oldPlayer=document.querySelector('.player');if(oldPlayer)oldPlayer.style.display='none';
const MPS=62;
const mp=el('div');mp.id='mp';
const mpBtn=el('button','♪','mpb');mpBtn.type='button';mpBtn.setAttribute('aria-label','Music control: tap karke kholein, pakad kar kahin bhi le jayein');
const mpBox=el('div','','mpbox');mpBox.hidden=true;
const mpTitle=el('div','♪ Gaana nahi','mptitle');
const mpPlay=btn('▶',()=>{if(audio.paused)audio.play().catch(()=>log('SOUND: play dabayein'));else audio.pause()},'mpc mpbig');
const mpPrev=btn('⏮',()=>playAt(curIdx()-1),'mpc');
const mpNext=btn('⏭',()=>playAt(curIdx()+1),'mpc');
const mpRow=el('div','','mprow');mpRow.append(mpPrev,mpPlay,mpNext);
const mpVol=el('input','','mpvol');mpVol.type='range';mpVol.min='0';mpVol.max='1';mpVol.step='0.05';mpVol.setAttribute('aria-label','Volume');
const mpSel=el('select','','mpsel');mpSel.setAttribute('aria-label','Gaana chunein');
const mpNote=el('small','','mpnote');
mpBox.append(mpTitle,mpRow,mpVol,mpSel,mpNote);mp.append(mpBox,mpBtn);document.body.append(mp);
const curIdx=()=>{const v=parseInt($('track').value,10);return Number.isFinite(v)?v:0};
function playAt(i){const n=CONFIG.MUSIC.length;if(!n)return log('GAANA: list khali hai');i=((i%n)+n)%n;const t=CONFIG.MUSIC[i];
 $('track').value=i;localStorage.setItem('t',i);audio.src=t[1];audio.loop=false;audio.volume=+(localStorage.getItem('v'+i)??t[2]??0.5);
 audio.play().catch(()=>log('SOUND: play dabayein'));paintMp()}
$('track').onchange=()=>playAt(curIdx());
function fillSel(){mpSel.textContent='';CONFIG.MUSIC.forEach((t,i)=>mpSel.add(new Option(t[0],i)));mpSel.value=curIdx()}
mpSel.onchange=()=>playAt(+mpSel.value);
function paintMp(){const i=curIdx(),t=CONFIG.MUSIC[i],on=!audio.paused;mpBtn.classList.toggle('spin',on);mpPlay.textContent=on?'❚❚':'▶';
 mpTitle.textContent='♪ '+(t?t[0]:'Gaana nahi');mpVol.value=audio.volume;mpNote.textContent=`${i+1} / ${CONFIG.MUSIC.length} · khatam hone par agla bajega`;
 if(mpSel.options.length!==CONFIG.MUSIC.length)fillSel();mpSel.value=i}
['play','pause','ended','volumechange','loadedmetadata'].forEach(e=>audio.addEventListener(e,paintMp));
mpVol.addEventListener('input',()=>{audio.volume=+mpVol.value;localStorage.setItem('v'+curIdx(),mpVol.value)});
function placeMp(l,t){l=Math.max(4,Math.min(l,innerWidth-MPS-4));t=Math.max(4,Math.min(t,innerHeight-MPS-4));mp.style.left=l+'px';mp.style.top=t+'px';mpBox.classList.toggle('down',t<280);mpBox.classList.toggle('left',l<220)}
const savedPos=JSON.parse(localStorage.getItem('mp_pos')||'null');
placeMp(savedPos?savedPos.l:innerWidth-MPS-10,savedPos?savedPos.t:innerHeight-MPS-90);
addEventListener('resize',()=>placeMp(parseInt(mp.style.left)||0,parseInt(mp.style.top)||0));
let dg=null,mv=false;
mpBtn.addEventListener('pointerdown',e=>{dg={x:e.clientX,y:e.clientY,l:parseInt(mp.style.left)||0,t:parseInt(mp.style.top)||0};mv=false;try{mpBtn.setPointerCapture(e.pointerId)}catch(_){}});
mpBtn.addEventListener('pointermove',e=>{if(!dg)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y;if(!mv&&Math.hypot(dx,dy)<6)return;mv=true;placeMp(dg.l+dx,dg.t+dy)});
mpBtn.addEventListener('pointerup',()=>{if(!dg)return;const moved=mv;dg=null;
 if(moved){localStorage.setItem('mp_pos',JSON.stringify({l:parseInt(mp.style.left),t:parseInt(mp.style.top)}))}
 else{mpBox.hidden=!mpBox.hidden;if(!mpBox.hidden){fillSel();paintMp()}}});
mpBtn.addEventListener('pointercancel',()=>{dg=null});
document.addEventListener('pointerdown',e=>{if(!mp.contains(e.target))mpBox.hidden=true},true);
paintMp();

// ===== 3. Links: brand icon ya photo; photo na ho to letter (logo nahi) =====
const tileColor=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))%360;return`hsl(${h} 55% 42%)`};
const letterOf=n=>el('span',String(n||'?').trim().charAt(0).toUpperCase()||'?','lletter');
links=function(){const box=$('social');box.textContent='';box.className='row links';
 const list=[...allLinks()];if(/^[0-9]{10}$/.test(S.whatsapp||''))list.push({n:'WhatsApp',u:'https://wa.me/91'+S.whatsapp,k:'whatsapp'});
 list.forEach(l=>{if(!/^https:\/\//.test(l.u||''))return;
  const key=String(l.k||l.n||'').toLowerCase().replace(/\s+/g,''),brand=!l.i&&BRAND_ICON[key];
  const a=el('a');a.href=l.u;a.target='_blank';a.rel='noopener';a.className='lk';
  const ico=el('span','','ico');
  const fallback=()=>{ico.textContent='';ico.style.background=tileColor(l.n);ico.append(letterOf(l.n))};
  if(l.i){const im=el('img','','pic');im.src=l.i;im.alt=l.n||'';im.onerror=()=>{im.remove();fallback()};ico.append(im)}
  else if(brand){const im=el('img','','brand');im.src=BRAND_ICON[key];im.alt=l.n||'';im.onerror=()=>{im.remove();fallback()};ico.style.background=BRAND[key]||tileColor(l.n);ico.append(im)}
  else fallback();
  a.append(ico,el('span',l.n||''));box.append(a)})};
links();

// ===== 4. Gallery helpers: photo aur video =====
const isVid=u=>/\.(mp4|webm|mov)(\?|$)/i.test(String(u||''));
function mediaEl(url,cap,cls){
 if(isVid(url)){const v=el('video','',cls||'gmedia');v.src=url;v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-label',cap||'Video');return v}
 const i=el('img','',cls||'gmedia');i.src=url;i.loading='lazy';i.alt=cap||'Photo';return i}
async function pubPhoto(file){const path=await upload(file,'gallery');return db.storage.from('gallery').getPublicUrl(path).data.publicUrl}
const uploadImg=upload;
upload=async function(file,bucket){
 if(/^video\//.test(file.type)||/\.(mp4|webm|mov)$/i.test(file.name)){
  if(bucket!=='gallery')throw Error('Video sirf gallery me daal sakte hain');
  if(file.size>50*1024*1024)throw Error('Video 50 MB se chhota hona chahiye');
  const ext=((file.name.match(/\.(mp4|webm|mov)$/i)||[,'mp4'])[1]).toLowerCase();
  const ct=ext==='webm'?'video/webm':ext==='mov'?'video/quicktime':'video/mp4';
  const path=`${me.id}/${Date.now()}.${ext}`;
  const{error}=await db.storage.from(bucket).upload(path,file,{contentType:ct});if(error)throw error;return path}
 return uploadImg(file,bucket)};
async function renderGal(){const{data:g}=await db.from('gallery').select().order('id',{ascending:false});gal.textContent='';const hide=S.hidden||[];
 const items=[...(g||[]).map(x=>({url:x.url,cap:x.caption,id:x.id})),...PRE.map(x=>({url:x.url,cap:x.caption,id:null}))].filter(x=>!hide.includes(x.url));
 if(!items.length)gal.append(el('p','Photos aur videos jald aayenge.'));
 items.forEach(x=>{const d=el('div');d.append(mediaEl(x.url,x.cap),el('small',x.cap||''));
  if(x.id&&['owner','admin'].includes(role))d.append(btn('Hatayein',async()=>{const{error}=await db.from('gallery').delete().eq('id',x.id);if(error)return fail(error);renderGal()}));
  gal.append(d)})}
const content13=content;content=async function(){await content13();await renderGal()};

// ===== 5. Profiles: admin edit kar sake =====
let EDITS=new Map();
const PKEYS=['name','age','place','work','photo'];
const pickP=o=>{const r={};PKEYS.forEach(k=>{if(o&&o[k]!==null&&o[k]!==undefined&&o[k]!=='')r[k]=o[k]});return r};
async function loadEdits(){const{data}=await db.from('profile_edits').select();EDITS=new Map((data||[]).map(x=>[x.user_id,x]))}
const mergeProf=prof=>prof.map(p=>({...p,data:{...(p.data||{}),...pickP(EDITS.get(p.user_id))}}));
function profForm(seed,save){
 const f={name:inp('Poora naam','text',seed.name||''),age:inp('Umar','number',seed.age||''),place:inp('Jagah (gaon / shehar)','text',seed.place||''),work:inp('Kaam','text',seed.work||'')};
 let photo=seed.photo||'';const pv=el('img','','me');pv.src=photo||'logo.svg';pv.alt='Profile photo';
 const pf=inp('','file');pf.accept='image/*';
 pf.onchange=async()=>{if(!pf.files[0])return;try{photo=await pubPhoto(pf.files[0]);pv.src=photo;log('PROFILE: photo chuni gayi')}catch(x){fail(x)}};
 const box=el('div','','card pform');
 box.append(pv,el('p','📸 Photo badlein'),pf,f.name,f.age,f.place,f.work,btn('💾 Save karein',async()=>{
  const d={name:f.name.value.trim(),age:f.age.value.trim(),place:f.place.value.trim(),work:f.work.value.trim(),photo};
  if(d.name.length<2)return alert('Naam likhein');
  try{await save(d);party('✅ Profile save ho gayi');profiles()}catch(x){fail(x)}},'gold'));
 return box}
async function editCard(box,seed,save){box.querySelector('.pform')?.remove();box.append(profForm(seed,save))}
profiles=async function(){await loadEdits();pr.textContent='';
 const{data,error}=await db.rpc('all_profiles');
 if(error)pr.append(card('Profiles',el('p','v13.sql Run karein: '+error.message)));
 const users=error?[]:mergeProf(data||[]).filter(u=>u.email||u.data?.name);
 const appBox=card('👤 App wale customers');pr.append(appBox);
 if(!users.length)appBox.append(el('p','Abhi koi app customer nahi.'));
 users.forEach(u=>{const m=u.data||{};const i=el('img','','me');i.src=m.photo||'logo.svg';i.alt=m.name||'';
  const c=card(m.name||u.email||'Customer',i,el('p',u.email||''),el('p',`Umar: ${m.age||'-'} | Jagah: ${m.place||'-'} | Kaam: ${m.work||'-'}`));
  c.append(btn('✎ Profile edit karein',()=>editCard(c,m,async d=>{const{error:e}=await db.from('profile_edits').upsert({user_id:u.user_id,...d});if(e)throw e})));
  appBox.append(c)});
 const{data:cs,error:ce}=await db.from('customers').select();
 const wBox=card('🧾 Walk-in customers (bina app)');pr.append(wBox);
 if(ce)wBox.append(el('p','Error: '+ce.message));
 if(!(cs||[]).length&&!ce)wBox.append(el('p','Abhi koi walk-in customer nahi.'));
 (cs||[]).forEach(w=>{const i=el('img','','me');i.src=w.photo||'logo.svg';i.alt=w.name||'';
  const c=card(w.name,i,el('p',w.mobile),el('p',`Umar: ${w.age||'-'} | Jagah: ${w.place||'-'} | Kaam: ${w.work||'-'}`));
  c.append(btn('✎ Profile edit karein',()=>editCard(c,w,async d=>{const{error:e}=await db.from('customers').update(d).eq('mobile',w.mobile);if(e)throw e})));
  wBox.append(c)})};
const panel13=panel;panel=async function(){await loadEdits();await panel13()};
const custCard13=custCard;custCard=function(c,notes,att,prof,mon){return custCard13(c,notes,att,mergeProf(prof),mon)};
// customer apni profile kholta hai to admin ka edit dikhe
const fill13=fill;
fill=async function(){fill13();if(!me||me.is_anonymous)return;const{data}=await db.from('profile_edits').select().eq('user_id',me.id);const e=pickP(data?.[0]);
 ['name','age','place','work'].forEach(k=>{if(e[k])ins[k].value=e[k]});if(e.photo)pimg.src=e.photo};
// customer profile save hone par wahi data profile_edits me bhi
db?.auth.onAuthStateChange(async(ev,s)=>{if(ev!=='USER_UPDATED'||!s?.user||s.user.is_anonymous)return;const m=s.user.user_metadata||{};
 const{error}=await db.from('profile_edits').upsert({user_id:s.user.id,name:m.name||null,age:m.age||null,place:m.place||null,work:m.work||null,photo:m.photo||null});
 if(error)log('PROFILE_SYNC: '+error.message)});

// ===== 6. Hazri: har customer ka alag section, mahina aur saal ka calendar =====
const MON_S=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const WEEK_S=['Ra','So','Ma','Bu','Gu','Sh','Sa'];
const ymKey=(y,m)=>`${y}-${String(m).padStart(2,'0')}`;
function hzCard(c,A){
 let y=new Date().getFullYear(),mo=new Date().getMonth()+1;
 const d=el('details','','cust'),sum=el('summary',''),lab=el('b',''),cal=el('div','','cal'),info=el('p'),yrInfo=el('p'),yr=el('div','','yrb');
 const cnt=pre=>{let p=0,a=0;for(const[k,v]of A){const i=k.indexOf('|');if(k.slice(0,i)!==c.mobile||!k.slice(i+1).startsWith(pre))continue;v?p++:a++}return{p,a}};
 const setDay=async(day,v)=>{const mob=c.mobile,key=`${mob}|${day}`;let error=null;
  if(v===undefined){({error}=await db.from('attendance').upsert({mobile:mob,day,present:true}));if(!error)A.set(key,true)}
  else if(v===true){({error}=await db.from('attendance').upsert({mobile:mob,day,present:false}));if(!error)A.set(key,false)}
  else{({error}=await db.from('attendance').delete().eq('mobile',mob).eq('day',day));if(!error)A.delete(key)}
  if(error)return fail(error);paint()};
 const paint=()=>{const pre=ymKey(y,mo),days=new Date(y,mo,0).getDate(),first=new Date(y,mo-1,1).getDay(),t=cnt(pre),ty=cnt(String(y));
  lab.textContent=`${MON_S[mo-1]} ${y}`;
  sum.textContent=`${c.name} | ${c.mobile} | ${MON_S[mo-1]} ${y}: ✅ ${t.p} | ❌ ${t.a}`;
  cal.textContent='';WEEK_S.forEach(w=>cal.append(el('span',w,'dw')));
  for(let i=0;i<first;i++)cal.append(el('span','','dc blank'));
  for(let dd=1;dd<=days;dd++){const day=`${pre}-${String(dd).padStart(2,'0')}`,v=A.get(`${c.mobile}|${day}`);
   const b=btn(String(dd),()=>setDay(day,v),'dc'+(v===true?' pr':v===false?' ab':''));b.title=day;cal.append(b)}
  info.textContent=`${MON_S[mo-1]}: ✅ ${t.p} present | ❌ ${t.a} absent | ⬜ ${days-t.p-t.a} khali`;
  yrInfo.textContent=`${y} saal: ✅ ${ty.p} present | ❌ ${ty.a} absent`;
  yr.textContent='';for(let k=1;k<=12;k++){const r=cnt(ymKey(y,k));yr.append(btn(`${MON_S[k-1]} ✅${r.p} ❌${r.a}`,()=>{mo=k;paint()}))}};
 const nav1=el('div','','navrow'),nav2=el('div','','navrow');
 nav1.append(btn('‹ Pichla',()=>{mo--;if(mo<1){mo=12;y--}paint()}),lab,btn('Agla ›',()=>{mo++;if(mo>12){mo=1;y++}paint()}));
 nav2.append(btn('‹ Pichla saal',()=>{y--;paint()}),btn('Agla saal ›',()=>{y++;paint()}));
 const amt=inp('Payment ₹','number');
 d.append(sum,nav1,cal,info,nav2,yrInfo,yr,el('p','Din par tap karein: khali → ✅ Present → ❌ Absent → khali. Neeche mahine par tap karke wo mahina khulega.'),
  amt,btn('💸 Payment notice bhejein',()=>{if(!(amt.value>0))return alert('Amount likhein');notify(c,`${c.name} ji, ₹${amt.value} ka payment baaki hai.`,+amt.value)}));
 paint();return d}
hazri=async function(){const m=await custMap();const{data}=await db.from('attendance').select();const A=new Map((data||[]).map(x=>[x.mobile+'|'+x.day,x.present]));
 hz.textContent='';hz.append(card('📅 Hazri',el('p','Customer ke naam par tap karein. Uska mahina aur saal ka present/absent dikhega.')));
 if(!m.size)hz.append(el('p','Abhi koi customer nahi.'));
 for(const c of [...m.values()].sort((a,b)=>a.name.localeCompare(b.name)))hz.append(hzCard(c,A))};

// ===== 7. Admin: Links (photo ke saath) aur Gallery (photo + video) =====
function linksCard(){
 const L=(S.seeded?(S.links||[]):[...allLinks()]).map(l=>({n:l.n||'',u:l.u||'',i:l.i||''}));
 const box=el('div');
 const drawL=()=>{box.textContent='';L.forEach((l,idx)=>{const r=el('div','','lrow'),pv=el('img','','lpv'),nm=inp('Naam','text',l.n),ur=inp('https:// link','text',l.u),fi=inp('','file');
  fi.accept='image/*';pv.alt='';if(l.i)pv.src=l.i;else pv.style.display='none';
  nm.oninput=()=>{l.n=nm.value};ur.oninput=()=>{l.u=ur.value.trim()};
  fi.onchange=async()=>{if(!fi.files[0])return;try{l.i=await pubPhoto(fi.files[0]);pv.src=l.i;pv.style.display=''}catch(x){fail(x)}};
  r.append(pv,nm,ur,fi,btn('✕ Photo hatayein',()=>{l.i='';drawL()}),btn('🗑 Link hatayein',()=>{L.splice(idx,1);drawL()}));
  box.append(r)})};
 drawL();
 const nn=inp('Naya naam (jaise Facebook Page)'),nu=inp('https:// poora link'),nf=inp('','file');nf.accept='image/*';let np='';
 nf.onchange=async()=>{if(!nf.files[0])return;try{np=await pubPhoto(nf.files[0]);log('LINK: photo upload ho gayi')}catch(x){fail(x)}};
 const add=btn('➕ Link jodein',()=>{const u=nu.value.trim();if(!/^https:\/\//.test(u))return alert('https:// se shuru karein');L.push({n:nn.value.trim()||'Link',u,i:np});np='';nn.value='';nu.value='';nf.value='';drawL()});
 const sv=btn('💾 Links Save karein',async()=>{S.links=L.filter(l=>/^https:\/\//.test(l.u)).map(l=>({n:l.n,u:l.u,i:l.i||''}));S.seeded=1;await save();adminUI()},'gold');
 return card('🔗 Links (naam, link, photo)',box,nn,nu,nf,add,sv)}
function galCard(){
 const files=inp('','file'),cap=inp('Caption (optional)'),list=el('div'),hideSet=new Set(S.hidden||[]);
 files.multiple=true;files.accept='image/*,video/*';
 const drawG=async()=>{const{data}=await db.from('gallery').select().order('id',{ascending:false});list.textContent='';
  const all=[...(data||[]).map(x=>({url:x.url,cap:x.caption,id:x.id})),...PRE.map(x=>({url:x.url,cap:x.caption,id:null}))];
  all.forEach(x=>{const r=el('div','','item'),c=inp('','checkbox');c.checked=!hideSet.has(x.url);c.setAttribute('aria-label','Dikhayein');
   c.onchange=()=>{c.checked?hideSet.delete(x.url):hideSet.add(x.url)};
   const mv=mediaEl(x.url,x.cap);mv.style.width='70px';mv.style.height='70px';mv.style.objectFit='cover';mv.style.borderRadius='12px';
   r.append(c,mv,el('span',x.cap||(x.id?'Upload':'Parking (pehle se)')));
   if(x.id)r.append(btn('🗑',async()=>{if(!confirm('Ye photo/video hatayein?'))return;const{error}=await db.from('gallery').delete().eq('id',x.id);if(error)return fail(error);drawG();renderGal()}));
   list.append(r)})};
 const up=btn('⬆ Chuni photo/video upload karein',async()=>{const fl=[...files.files];if(!fl.length)return alert('Pehle photo ya video chunein');up.disabled=true;
  try{for(const f of fl){const path=await upload(f,'gallery');const url=db.storage.from('gallery').getPublicUrl(path).data.publicUrl;const{error}=await db.from('gallery').insert({url,caption:cap.value.trim()});if(error)throw error;log('GALLERY: '+f.name+' upload')}
   files.value='';cap.value='';party('📸 Upload ho gaya');await drawG();renderGal()}catch(x){fail(x)}up.disabled=false},'gold');
 const sv=btn('💾 Dikhane ka selection Save karein',async()=>{S.hidden=[...hideSet];await save();adminUI()},'gold');
 drawG();
 return card('🖼 Gallery: photo aur video',el('p','Ek saath kai photo ya video chunein. Video 50 MB tak.'),files,cap,up,el('h2','Sab items'),list,sv)}
const admin13=adminUI;
adminUI=function(){admin13();if(!['owner','admin'].includes(role))return;
 adm.querySelectorAll(':scope > .card').forEach(c=>{const h=c.querySelector('h2')?.textContent||'';if(h==='Parking photos'||h==='Links')c.remove()});
 adm.append(linksCard(),galCard())};
CARD['🔗 Links (naam, link, photo)']='Website';
CARD['🖼 Gallery: photo aur video']='Photos';
