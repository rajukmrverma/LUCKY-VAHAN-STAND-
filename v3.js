const CATS=['Cars','Bikes','Cycles','Trucks','Tractors','E-Rickshaw','Pick-ups'];
const BRAND={telegram:'#26a5e4',instagram:'#e4405f',discord:'#5865f2',youtube:'#ff0000',x:'#111',facebook:'#0866ff',whatsapp:'#25d366'};
const TEAM=[{name:'Satish Singh',role:'Developer',photo:''},{name:'Mr. Manoj Kumar Singh',role:'Admin',photo:''}];
const f=$('book').elements;
adminBtn.remove();
// live terminal upar
const live=el('div','','live');live.append(el('i'),'LIVE');document.querySelector('header').after(live,$('term'));
// password dekhne ka button
const eye=btn('👁 Password dekhein',()=>{const s=$('pass').type==='password';$('pass').type=s?'text':'password';eye.textContent=s?'🙈 Password chhupayein':'👁 Password dekhein'});$('pass').after(eye);
// booking: entry time + kitne din/mahine
f.exit_at.closest('label').hidden=true;
const qty=inp('Kitne din / mahine','number',1);qty.min=1;qty.max=365;const ql=el('label','Kitne din / mahine');ql.append(qty);f.pay_type.after(ql);
const local=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
function sync(){if(!f.entry_at.value)f.entry_at.value=local(new Date());f.exit_at.value=local(new Date(+new Date(f.entry_at.value)+Math.max(1,qty.value)*(f.pay_type.value==='Daily'?1:30)*864e5));price()}
$('book').oninput=sync;$('book').onreset=()=>setTimeout(()=>{qty.value=1;chips();sync();document.querySelectorAll('.prevbox').forEach(x=>x.remove())});
const chipBox=el('div','','chips');$('cat').hidden=true;$('cat').before(el('p','Category chunein'),chipBox);
function chips(){const names=Object.keys(rates).length?Object.keys(rates):CATS,cur=$('cat').value||names[0];$('cat').textContent='';chipBox.textContent='';names.forEach(n=>{$('cat').add(new Option(n));const b=btn(n,()=>{$('cat').value=n;chips();sync();log('CATEGORY: '+n)},n===cur?'on':'');chipBox.append(b)});$('cat').value=cur}
chips();sync();
async function ensure(){if(!db)throw Error('config.js me Supabase details daalein');if(me)return;const{data,error}=await db.auth.signInAnonymously();if(error)throw error;me=data.user;log('AUTO_REGISTER: OK')}
const submit=$('book').onsubmit;$('book').onsubmit=async e=>{e.preventDefault();try{sync();await ensure();log('BOOKING: bhej rahe hain...');await submit(e)}catch(x){fail(x)}};
// photo select / hatana
document.addEventListener('change',e=>{const i=e.target;if(i.type!=='file'||!i.accept.startsWith('image'))return;i.prevbox?.remove();if(!i.files[0])return;const box=el('div','','prevbox'),img=el('img','','prev');img.src=URL.createObjectURL(i.files[0]);img.alt='Chuni hui photo';box.append(img,btn('✕ Photo hatayein',()=>{i.value='';box.remove()}));i.after(box);i.prevbox=box});
// feedback: stars + photo
const stars=el('div','','pick stars');function paintStars(n){fstar.value=n;[...stars.children].forEach((b,k)=>b.className=k<n?'on':'')}
for(let n=1;n<=5;n++){const b=btn('★',()=>paintStars(n));b.setAttribute('aria-label',n+' star');stars.append(b)}fstar.hidden=true;fstar.after(stars);paintStars(5);
const fphoto=inp('','file');fphoto.accept='image/*';stars.after(fphoto);
fb.previousElementSibling.onclick=async()=>{try{await ensure();let photo=null;if(fphoto.files[0])photo=db.storage.from('feedback').getPublicUrl(await upload(fphoto.files[0],'feedback')).data.publicUrl;const{error}=await db.from('feedback').insert({name:fname.value.trim(),message:fmsg.value.trim(),stars:+fstar.value,photo});if(error)throw error;fmsg.value=fphoto.value='';fphoto.prevbox?.remove();log('FEEDBACK: bhej diya');feed()}catch(x){fail(x)}};
feed=async function(){const{data}=await db.from('feedback').select().order('id',{ascending:false}).limit(20);fb.textContent=data?.length?'':'Pehla feedback aap dein.';(data||[]).forEach(x=>{const d=el('div');d.append(el('p',`${'★'.repeat(x.stars)} ${x.name}: ${x.message}`));if(x.photo){const i=el('img','','prev');i.src=x.photo;i.loading='lazy';i.alt='Feedback photo';d.append(i)}if(role)d.append(btn('Delete',async()=>{await db.from('feedback').delete().eq('id',x.id);feed()}));fb.append(d)})};
// team aur social
const team=el('div','','card');
function drawTeam(){team.textContent='';team.append(el('h2','Hamari team'));(S.team||TEAM).forEach(m=>{const r=el('div','','team'),t=el('div');let face;if(m.photo){face=el('img');face.src=m.photo;face.alt=m.name}else face=el('div',m.name.replace('Mr. ','')[0],'face');const h=el('b',m.name+' ');h.append(el('span','✔','badge'));t.append(h,el('div',(m.role==='Admin'?'👑 ':'💻 ')+m.role+' | Official'));r.append(face,t);team.append(r)})}
const allLinks=()=>S.seeded?S.links:[...CONFIG.SOCIAL.map(([n,u])=>({n,u})),...(S.links||[])];
links=function(){const box=$('social');box.textContent='';box.className='row links';const list=[...allLinks()];if(/^[0-9]{10}$/.test(S.whatsapp||''))list.push({n:'WhatsApp',u:'https://wa.me/91'+S.whatsapp});list.forEach(l=>{if(!/^https:\/\//.test(l.u))return;const k=l.n.toLowerCase(),a=el('a'),i=el('img');a.href=l.u;a.target='_blank';a.rel='noopener';i.alt='';i.style.background=BRAND[k]||'#7b5cff';if(l.i){i.src=l.i;i.style.filter='none'}else{i.src=`https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/${k}.svg`;i.onerror=()=>{i.onerror=null;i.src='logo.svg';i.style.filter='none'}}a.append(i,el('span',l.n));box.append(a)})};
// alag alag sections
const foot=document.querySelector('footer');foot.prepend(el('h2','Contact'));
const PAGES={Home:['🏠',[notice,info,team]],Book:['🚗',[$('book'),$('paybox'),$('mine').previousElementSibling,$('mine')]],Gallery:['🖼️',[gal.parentElement]],Feedback:['⭐',[fb.parentElement]],Contact:['📞',[foot]]};
$('user').append(team);
const nav=el('nav','','nav');let page='Home';
function go(p){page=p;Object.entries(PAGES).forEach(([k,[,els]])=>els.forEach(x=>x.classList.toggle('off',k!==p)));[...nav.children].forEach(b=>b.className=b.dataset.p===p?'on':'');scrollTo(0,0);log('PAGE: '+p)}
Object.entries(PAGES).forEach(([k,[icon]])=>{const b=btn(icon+' '+k,()=>go(k));b.dataset.p=k;nav.append(b)});document.body.append(nav);go('Home');
const oldView=view;view=a=>{oldView(a);nav.hidden=a;foot.hidden=a};
const gate=btn('🔐 Admin',()=>{if(role)return view(true);$('auth').hidden=!$('auth').hidden;tab(false)},'gold');document.querySelector('header').append(gate);
content=async function(){const{data:row,error}=await db.from('settings').select().single();if(error)log('DB_ERROR: '+error.message);else S=row.data;if(S.upi)CONFIG.UPI_ID=S.upi;notice.textContent=S.notice||'';links();drawTeam();
if(S.logo)document.querySelectorAll('.logo img').forEach(i=>i.src=S.logo);
(S.music||[]).forEach(u=>{if(!CONFIG.MUSIC.some(m=>m[1]===u)){CONFIG.MUSIC.push(['Track',u,.5]);$('track').add(new Option('Track',CONFIG.MUSIC.length-1))}});
const rs=await db.from('rates').select();if(rs.error)log('DB_ERROR: '+rs.error.message);rates=Object.fromEntries((rs.data||[]).map(r=>[r.category,r]));chips();sync();
const{data:n}=await db.rpc('parked_now');info.textContent='';const stat=card('Abhi parked gaadiyan',el('p',String(n??0),'price'));const lines=(t,i)=>(t||'').split('\n').map(x=>el('p',i+x));
info.append(stat,card('Parking features',...lines(S.features,'✓ ')),card('Security system',...lines(S.security,'🛡 ')),card('Prices',...Object.values(rates).map(r=>el('p',`${r.category}: ₹${r.daily}/din, ₹${r.monthly}/mahina`))));
const{data:g}=await db.from('gallery').select().order('id',{ascending:false});gal.textContent=g?.length?'':'Photos jald aayengi.';(g||[]).forEach(x=>{const d=el('div'),i=el('img');i.src=x.url;i.loading='lazy';i.alt=x.caption||'Parking photo';d.append(i,el('small',x.caption));if(['owner','admin'].includes(role))d.append(btn('Hatayein',async()=>{await db.from('gallery').delete().eq('id',x.id);content()}));gal.append(d)});feed()};
const baseAdmin=adminUI;adminUI=function(){baseAdmin();if(!['owner','admin'].includes(role))return;if(!S.seeded){S.links=allLinks();S.seeded=1;baseAdmin()}
const pub=async(file,b)=>db.storage.from(b).getPublicUrl(await upload(file,b)).data.publicUrl;
const file=(label,fn,accept='image/*')=>{const i=inp('','file');i.accept=accept;i.onchange=async()=>{try{if(i.files[0])await fn(i.files[0])}catch(x){fail(x)}};const l=el('label',label);l.append(i);return l};
const team_=(S.team||=TEAM.map(m=>({...m})));const wa=inp('WhatsApp 10 digit','tel',S.whatsapp);wa.oninput=()=>S.whatsapp=wa.value;
const rows=team_.flatMap(m=>{const n=inp('Naam','text',m.name);n.oninput=()=>m.name=n.value;return[n,file(m.role+' ki photo',async x=>{m.photo=await pub(x,'gallery');save().then(adminUI)})]});
adm.append(card('Team, logo, WhatsApp',...rows,file('Naya logo',async x=>{S.logo=await pub(x,'gallery');save().then(adminUI)}),wa,btn('Save karein',()=>save().then(adminUI),'gold')));
const cn=inp('Naya category naam'),cd=inp('Daily rate','number'),cm=inp('Monthly rate','number');
adm.append(card('Category jodein',cn,cd,cm,btn('Jodein',async()=>{const{error}=await db.from('rates').insert({category:cn.value.trim(),daily:+cd.value,monthly:+cm.value});if(error)return fail(error);await content();rateUI()})));
adm.append(card('Music',file('MP3 upload (max 10 MB)',async x=>{const path=`${Date.now()}.mp3`;const{error}=await db.storage.from('media').upload(path,x,{contentType:'audio/mpeg'});if(error)throw error;S.music=[...(S.music||[]),db.storage.from('media').getPublicUrl(path).data.publicUrl];save()},'audio/mpeg'),btn('Upload wale gaane hatayein',async()=>{S.music=[];await save();location.reload()})))};
start=async function(s){me=s?.user||null;$('user').hidden=false;$('auth').hidden=true;$('logout').hidden=!me||me.is_anonymous;role=me?(await db.rpc('my_role')).data:null;await content();if(me)mine();adminUI();if(role){$('who').textContent=`${role.toUpperCase()} panel`;view(true);rateUI();panel()}else view(false)};
$('user').hidden=false;$('auth').hidden=true;drawTeam();links();log('WEBSITE: LIVE');
