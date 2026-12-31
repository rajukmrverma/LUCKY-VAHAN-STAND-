document.querySelectorAll('.logo').forEach(d=>{d.textContent='';const i=el('img');i.src='logo.svg';i.alt='Lucky Vahan Stand';d.append(i)});
const fav=el('link');fav.rel='icon';fav.href='logo.svg';document.head.append(fav);
const btn=(t,f,c)=>{const b=el('button',t,c);b.type='button';b.onclick=f;return b};
const card=(title,...kids)=>{const c=el('div','','card');c.append(el('h2',title),...kids);return c};
const inp=(ph,type,val)=>{const i=el('input');i.placeholder=ph;i.type=type||'text';i.value=val||'';return i};
// login / signup tabs
const tabs=el('div','','tabs');
function tab(n){$('signup').hidden=!n;$('login').hidden=$('forgot').hidden=n;$('otp').hidden=$('reset').hidden=true;tabs.children[0].className=n?'on':'';tabs.children[1].className=n?'':'on'}
tabs.append(btn('Account banayein',()=>tab(true)),btn('Login',()=>tab(false)));$('auth').prepend(tabs);tab(!localStorage.getItem('had'));
$('forgot').addEventListener('click',()=>$('otp').hidden=$('reset').hidden=false);
// round music disc
const pl=document.querySelector('.player'),disc=btn('♪',()=>pl.classList.toggle('open'),'disc');disc.setAttribute('aria-label','Music');
pl.append(btn('Next ⏭',()=>{$('track').value=(+$('track').value+1)%CONFIG.MUSIC.length;$('track').onchange()},'next'),disc);
audio.onplay=()=>disc.classList.add('go');audio.onpause=()=>disc.classList.remove('go');
// snow / rain
const cv=el('canvas');cv.id='fx';document.body.append(cv);const cx=cv.getContext('2d');
let fx=localStorage.getItem('fx')||(matchMedia('(prefers-reduced-motion:reduce)').matches?'off':'snow');
const P=Array.from({length:60},()=>[Math.random(),Math.random(),1+Math.random()*2]);
(function tick(){if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}cx.clearRect(0,0,cv.width,cv.height);
if(fx!=='off')for(const p of P){const rain=fx==='rain';p[1]=(p[1]+p[2]*(rain?.007:.0007))%1;cx.fillStyle=rain?'#9cf8':'#fffb';const x=p[0]*cv.width,y=p[1]*cv.height;if(rain)cx.fillRect(x,y,1,p[2]*6);else{cx.beginPath();cx.arc(x+Math.sin(y/40)*8,y,p[2],0,7);cx.fill()}}
requestAnimationFrame(tick)})();
document.querySelector('header .row').append(btn('Snow / Rain / Off',()=>{fx={snow:'rain',rain:'off',off:'snow'}[fx];localStorage.setItem('fx',fx)}));
// links with logos
let S={links:[]};
function links(){const box=$('social');box.textContent='';box.className='row links';
[...CONFIG.SOCIAL.map(([n,u])=>({n,u})),...(S.links||[])].forEach(l=>{if(!/^https:\/\//.test(l.u))return;const a=el('a'),i=el('img');a.href=l.u;a.target='_blank';a.rel='noopener';i.src=l.i||`https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/${l.n.toLowerCase()}.svg`;i.onerror=()=>{i.onerror=null;i.src='logo.svg'};a.append(i,el('span',l.n));box.append(a)})}
links();
const notice=el('div','','card notice'),info=el('div'),gal=el('div','','grid'),fb=el('div'),adm=el('div');
$('user').prepend(notice);$('user').append(info,card('Gallery',gal));
const fname=inp('Aapka naam'),fmsg=el('textarea'),fstar=el('select');fmsg.placeholder='Website ya parking kaisi lagi?';[5,4,3,2,1].forEach(n=>fstar.add(new Option('★'.repeat(n),n)));
$('user').append(card('Feedback',fname,fmsg,fstar,btn('Feedback bhejein',async()=>{const{error}=await db.from('feedback').insert({name:fname.value.trim(),message:fmsg.value.trim(),stars:+fstar.value});if(error)return fail(error);fmsg.value='';feed()},'gold'),fb));
$('admin').append(adm);
async function feed(){const{data}=await db.from('feedback').select().order('id',{ascending:false}).limit(20);fb.textContent='';(data||[]).forEach(f=>{const d=el('p',`${'★'.repeat(f.stars)} ${f.name}: ${f.message}`);if(role)d.append(btn('Delete',async()=>{await db.from('feedback').delete().eq('id',f.id);feed()}));fb.append(d)})}
async function content(){
const{data:row,error}=await db.from('settings').select().single();if(error)return fail(error);S=row.data;CONFIG.UPI_ID=S.upi;notice.textContent=S.notice;links();
const{data:n}=await db.rpc('parked_now'),{data:rs}=await db.from('rates').select();
info.textContent='';const stat=card('Abhi parked gaadiyan');stat.append(el('p',String(n??0),'price'));
info.append(stat,card('Parking features',...S.features.split('\n').map(t=>el('p','✓ '+t))),card('Security system',...S.security.split('\n').map(t=>el('p','🛡 '+t))),card('Prices',...(rs||[]).map(r=>el('p',`${r.category}: ₹${r.daily}/din, ₹${r.monthly}/mahina`))));
const{data:g}=await db.from('gallery').select().order('id',{ascending:false});gal.textContent='';(g||[]).forEach(x=>{const d=el('div'),i=el('img');i.src=x.url;i.loading='lazy';i.alt=x.caption||'Parking photo';d.append(i,el('small',x.caption));if(['owner','admin'].includes(role))d.append(btn('Hatayein',async()=>{await db.from('gallery').delete().eq('id',x.id);content()}));gal.append(d)});feed()}
const save=async()=>{const{error}=await db.from('settings').update({data:S}).eq('id',1);if(error)return fail(error);alert('Save ho gaya');content()};
function adminUI(){adm.textContent='';if(!['owner','admin'].includes(role))return;
const area=(label,key)=>{const t=el('textarea');t.value=S[key]||'';t.oninput=()=>S[key]=t.value;return[el('p',label),t]};
adm.append(card('Website content',...area('Notice / announcement','notice'),...area('Parking features (har line alag)','features'),...area('Security system','security'),...area('UPI ID','upi'),btn('Save karein',save,'gold')));
const n=inp('Website ka naam'),u=inp('https:// link'),i=inp('Logo image link (optional)');
adm.append(card('Links',n,u,i,btn('Link jodein',()=>{if(!/^https:\/\//.test(u.value))return alert('https:// se shuru karein');S.links=[...(S.links||[]),{n:n.value,u:u.value,i:i.value}];save().then(adminUI)}),...(S.links||[]).map((l,k)=>btn('Hatayein: '+l.n,()=>{S.links.splice(k,1);save().then(adminUI)}))));
const f=inp('','file'),c=inp('Photo ka caption');f.accept='image/*';
adm.append(card('Gallery photo jodein',f,c,btn('Upload',async()=>{try{const path=await upload(f.files[0],'gallery');const{error}=await db.from('gallery').insert({url:db.storage.from('gallery').getPublicUrl(path).data.publicUrl,caption:c.value});if(error)throw error;content()}catch(x){fail(x)}})));
if(role==='owner'){const e=inp('Email','email'),r=el('select'),list=el('div');r.add(new Option('admin'));r.add(new Option('moderator'));
const show=async()=>{const{data}=await db.from('admins').select();list.textContent='';(data||[]).forEach(a=>{const p=el('p',`${a.email} (${a.role})`);if(a.role!=='owner')p.append(btn('Access hatayein',async()=>{await db.from('admins').delete().eq('email',a.email);show()}));list.append(p)})};
adm.append(card('Access dein',el('p','Pehle wo apna account banaye, phir yahan email jodein.'),e,r,btn('Access dein',async()=>{const{error}=await db.from('admins').insert({email:e.value.trim().toLowerCase(),role:r.value});if(error)return fail(error);show()}),list));show()}}
const adminBtn=btn('⚙ Admin panel',()=>{view(true);scrollTo(0,0)},'gold');adminBtn.hidden=true;document.querySelector('header').append(adminBtn);
