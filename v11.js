addEventListener('unhandledrejection',e=>log('ERROR: '+(e.reason?.message||e.reason)));addEventListener('error',e=>log('ERROR: '+e.message));
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.closest('.dock'))log('TAP: '+b.textContent.trim().slice(0,30))},true);
const tick=el('div','','tick'),tt=el('span','Lucky Vahan Stand mein aapka swagat hai');tick.append(tt);document.body.prepend(tick);
// bottom tab bar
const dock=el('nav','','dock');[['🏠','Home'],['🚗','Book'],['🖼️','Gallery'],['👤','Profile'],['☰','More']].forEach(([i,n])=>{const b=btn(n,()=>{if(n==='More'){open=!open;draw7();return}if(inAdmin())view(false);open=false;draw7();go(n)});b.prepend(el('b',i));b.dataset.p=n;dock.append(b)});document.body.append(dock);
// chhota player
const step=n=>{$('track').value=(+$('track').value+n+CONFIG.MUSIC.length)%CONFIG.MUSIC.length;$('track').onchange()};
const prevb=btn('⏮',()=>step(-1),'prevb');prevb.setAttribute('aria-label','Pichla gaana');pl.insertBefore(prevb,$('play'));pl.insertBefore(skip,$('vol'));
// profile button par photo
gateDraw=function(){gate.hidden=false;gate.textContent=guest()?'Login':'👤';const p=me?.user_metadata?.photo;if(p){const i=el('img');i.src=p;i.alt='Meri profile';gate.textContent='';gate.append(i)}};
db?.auth.onAuthStateChange((ev,s)=>{if(ev==='USER_UPDATED'){me=s.user;gateDraw()}});
// yearly plan
f.pay_type.add(new Option('Yearly'));
const span=()=>({Daily:1,Monthly:30,Yearly:365})[f.pay_type.value],unit=(r,t)=>!r?0:t==='Daily'?+r.daily:t==='Monthly'?+r.monthly:r.monthly*12;
function cost(){const n=Math.max(1,+qty.value||1);$('price').textContent='₹'+[$('cat').value,...[...extra.querySelectorAll('select')].map(s=>s.value)].reduce((a,c)=>a+unit(rates[c],f.pay_type.value)*n,0)}
sync=function(){if(!f.entry_at.value)f.entry_at.value=local(new Date());f.exit_at.value=local(new Date(+new Date(f.entry_at.value)+Math.max(1,qty.value)*span()*864e5))};
$('book').oninput=()=>sync();['input','click'].forEach(t=>$('book').addEventListener(t,()=>setTimeout(cost)));
ql.firstChild.textContent='Kitne din / mahine / saal';
// customer: hisaab, hazri, QR wale notice
const mera=el('div');$('user').append(mera);SHOW.Book=[...SHOW.Book,mera];SHOW.Profile=[...SHOW.Profile,mera];
loadNotes=async function(){mynotes.textContent='';mera.textContent='';if(!me)return;
const{data:n}=await db.from('notes').select().eq('user_id',me.id).order('id',{ascending:false});if(n?.length)mynotes.append(card('📩 Aapke liye notice',...n.flatMap(x=>x.amount?[el('p',x.message),btn(`₹${x.amount} ka QR dekhein`,()=>{go('Book');later=false;showQR({id:'N'+x.id,amount:x.amount})},'gold')]:[el('p',x.message)])));
const{data:b}=await db.from('bookings').select().eq('user_id',me.id),rows=b||[];let days=0;if(rows.length){const{data:a}=await db.from('attendance').select().eq('mobile',rows[0].mobile);days=(a||[]).filter(x=>x.present&&x.day.startsWith(local(new Date()).slice(0,7))).length}
mera.append(card('💳 Mera hisaab',el('p',money(rows)),...['Daily','Monthly','Yearly'].map(t=>el('p',`${t} plan: ₹${rows.filter(x=>x.pay_type===t&&x.status!=='Rejected').reduce((a,x)=>a+ +x.amount,0)}`)),el('p',`📅 Is mahine hazri: ${days} din`)))};
// admin ke naye section
const hz=el('div'),pr=el('div'),nb=el('div');$('admin').append(hz,pr,nb);
const EXTRA={Hazri:hz,Profiles:pr,'Nayi Booking':nb};
const names=()=>role==='moderator'?['Dashboard','Customers','Hazri','Profiles','Bookings','Nayi Booking']:['Dashboard','Customers','Hazri','Profiles','Bookings','Nayi Booking','Rates','Website','Photos','Music','Access'];
const tabs10=tabs7;tabs7=function(){tabs10();Object.entries(EXTRA).forEach(([k,x])=>x.classList.toggle('off',k!==tabName))};
const chips10=chips8;chips8=function(){if(!inAdmin()){chips10();}else{bar.textContent='';names().forEach(n=>bar.append(btn(n,()=>{tabName=n;tabs7();chips8();log('ADMIN_PAGE: '+n)},tabName===n?'on':'')))}[...dock.children].forEach(b=>b.className=!inAdmin()&&b.dataset.p===page?'on':'')};
const send=async(uid,message,amount)=>{const{error}=await db.from('notes').insert({user_id:uid,message,amount});if(error)return fail(error);party('✅ Bhej diya')};
let day=local(new Date()).slice(0,10);
async function hazri(){const{data}=await db.from('attendance').select(),a=data||[],who=new Map(list.map(b=>[b.mobile,b]));const d=inp('','date',day);d.onchange=()=>{day=d.value;hazri()};hz.textContent='';hz.append(card('📅 Hazri',d));
for(const[m,b]of who){const t=a.find(x=>x.mobile===m&&x.day===day),n=a.filter(x=>x.mobile===m&&x.present&&x.day.startsWith(day.slice(0,7))).length,row=el('div','','row');
for(const[v,label]of[[true,'✅ Present'],[false,'❌ Absent']])row.append(btn(label,async()=>{const{error}=await db.from('attendance').upsert({mobile:m,day,present:v});if(error)return fail(error);log(`HAZRI: ${b.name} ${label}`);hazri()},t&&t.present===v?'gold':''));
const amt=inp('Payment ₹','number');hz.append(card(b.name,el('p',`${m} | Is mahine ${n} din present`),row,amt,btn('Payment notice + QR bhejein',()=>{if(!(amt.value>0))return alert('Amount likhein');send(b.user_id,`${b.name} ji, ₹${amt.value} ka payment baaki hai.`,+amt.value)})))}}
async function profiles(){const{data,error}=await db.rpc('all_profiles');pr.textContent='';if(error)return pr.append(card('Profiles',el('p','v11.sql Run karein: '+error.message)));
(data||[]).filter(u=>u.email||u.data?.name).forEach(u=>{const m=u.data||{},i=el('img','','me');i.src=m.photo||'logo.svg';i.alt=m.name||'';pr.append(card(m.name||u.email,i,el('p',u.email||'Bina signup customer'),el('p',`Umar: ${m.age||'-'} | Jagah: ${m.place||'-'} | Kaam: ${m.work||'-'}`)))})}
function newBooking(){nb.textContent='';const n=inp('Customer ka naam'),m=inp('10 digit mobile','tel'),v=inp('Gaadi number'),c=el('select'),t=el('select'),q=inp('Kitne din/mahine/saal','number',1);Object.keys(rates).forEach(k=>c.add(new Option(k)));['Daily','Monthly','Yearly'].forEach(k=>t.add(new Option(k)));
nb.append(card('➕ Nayi booking jodein',n,m,v,c,t,q,btn('Booking jodein',async()=>{const old=list.find(b=>b.mobile===m.value),now=new Date();const{error}=await db.from('bookings').insert({user_id:old?.user_id||me.id,name:n.value.trim(),mobile:m.value.trim(),vehicle_no:v.value.toUpperCase().replace(/[\s-]/g,''),category:c.value,pay_type:t.value,entry_at:now.toISOString(),exit_at:new Date(+now+Math.max(1,q.value)*({Daily:1,Monthly:30,Yearly:365})[t.value]*864e5).toISOString()});if(error)return fail(error);party('✅ Booking jud gayi');newBooking();panel()},'gold')))}
const panel10=panel;panel=async function(){await panel10();await hazri();await profiles();newBooking();tabs7()};
const draw10=draw;draw=function(){draw10();[...$('all').children].forEach(c=>{const id=+c.textContent.match(/LVS-(\d+)/)?.[1];if(id&&role!=='moderator')c.append(btn('🗑 Booking hatayein',async()=>{if(!confirm('LVS-'+id+' hatayein?'))return;const{error}=await db.from('bookings').delete().eq('id',id);if(error)return fail(error);panel()}))})};
// gaane ka naam badlein
CARD['Gaane ka naam badlein']='Music';
const admin10=adminUI;adminUI=function(){admin10();if(!['owner','admin'].includes(role))return;const l=songs().map(s=>({...s}));adm.append(card('Gaane ka naam badlein',...l.map(s=>{const i=inp('Naam','text',s.n);i.oninput=()=>s.n=i.value;return i}),btn('Naam Save karein',async()=>{S.songs=l;await save();adminUI()},'gold')))};
// FAQ
const faq=card('❓ FAQ',...[['Booking kaise karein?','Book dabayein, gaadi ki jaankari aur photo daalein, phir Booking karein.'],['Payment kaise karein?','QR scan karke pay karein aur UTR ya screenshot bhejein, ya stand par cash dein.'],['Payment kab verify hota hai?','Admin check karke Verified karta hai.'],['Ek se zyada gaadi?','Booking form me + Aur gaadi jodein dabayein.'],['Hazri kahan dikhti hai?','Profile page par Mera hisaab me.'],['Password bhool gaye?','Login par OTP wala option use karein.']].map(([q,a])=>{const d=el('details');d.append(el('summary',q),el('p',a));return d}));
$('user').append(faq);ICON.FAQ='❓';SHOW.FAQ=[faq];
const content10=content;content=async function(){await content10();tt.textContent=`📣 ${S.notice||''}   •   🚗 Abhi parked: ${info.querySelector('.price')?.textContent||0}   •   📍 ${locText.textContent}`;cost()};
gateDraw();go('Home');
