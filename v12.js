// ---------- madadgar ----------
const fmtT=d=>new Date(d).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:true});
const dur=ms=>{const m=Math.max(0,Math.round(ms/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;return [d&&d+' din',h&&h+' ghante',mi+' minute'].filter(Boolean).join(' ')};
const isIn=b=>b.status==='Verified'&&!b.left_at&&Date.now()>=new Date(b.entry_at);
function bkLines(b){const e=new Date(b.entry_at),x=new Date(b.exit_at);
 const l1=`LVS-${b.id} | ${b.category} ${b.vehicle_no} | ${b.pay_type} ₹${b.amount} | ${b.status}`;
 let l2=`Aaye: ${fmtT(e)} | Plan tak: ${fmtT(x)}`;
 if(b.left_at){const l=new Date(b.left_at);l2+=` | Gaye: ${fmtT(l)} | Kul samay: ${dur(l-e)}`;if(l>x)l2+=` | Extra: ${dur(l-x)}`}
 else if(isIn(b))l2+=` | 🅿️ Abhi andar: ${dur(Date.now()-e)}`;
 return [l1,l2]}
async function exitCar(id){const{error}=await db.from('bookings').update({left_at:new Date().toISOString()}).eq('id',id);if(error)return fail(error);log('EXIT: LVS-'+id+' gaadi nikli');party('🚪 Gaadi nikli, samay save ho gaya');panel()}
async function setSt(id,s){const note=s==='Rejected'?prompt('Wajah likhein')||'':null;const{error}=await db.from('bookings').update({status:s,note}).eq('id',id);if(error)return fail(error);log(`ADMIN: LVS-${id} ${s}`);panel()}
async function delBk(id){if(!confirm('Ye booking hatayein?'))return;const{error}=await db.from('bookings').delete().eq('id',id);if(error)return fail(error);log('ADMIN: LVS-'+id+' hata di');panel()}
async function delCustomer(c){if(!confirm(`${c.name} (${c.mobile}) aur uki ${c.bk.length} booking hatayein? Wapas nahi hoga.`))return;
 const r1=await db.from('bookings').delete().eq('mobile',c.mobile);if(r1.error)return fail(r1.error);
 await db.from('attendance').delete().eq('mobile',c.mobile);
 const r3=await db.from('customers').delete().eq('mobile',c.mobile);if(r3.error)return fail(r3.error);
 log('ADMIN: customer hataya '+c.mobile);party('🗑 Customer hata diya');panel()}
async function notify(c,message,amount){
 if(c.uid){const{error}=await db.from('notes').insert({user_id:c.uid,message,amount:amount||null});if(error)return fail(error);party('✅ App par bhej diya');return}
 const text=message+(amount?` Amount ₹${amount}. UPI: ${CONFIG.UPI_ID}`:'');
 window.open(`https://wa.me/91${c.mobile}?text=${encodeURIComponent(text)}`,'_blank','noopener')}
async function custMap(){const{data:cs}=await db.from('customers').select();const m=new Map();
 (cs||[]).forEach(c=>m.set(c.mobile,{mobile:c.mobile,name:c.name,uid:null,bk:[]}));
 list.forEach(b=>{if(!m.has(b.mobile))m.set(b.mobile,{mobile:b.mobile,name:b.name,uid:null,bk:[]});const c=m.get(b.mobile);c.bk.push(b);c.uid=c.uid||b.user_id||null});
 return m}

// ---------- bahar ka (top) broadcast ----------
let bcId=null;
const bcBar=el('div');bcBar.id='bcast';const bcText=el('span');
const bcX=btn('✕',()=>{if(bcId)localStorage.setItem('bc_seen',String(bcId));document.body.classList.remove('bc')});bcX.setAttribute('aria-label','Message band karein');
bcBar.append(el('b','📢'),bcText,bcX);document.body.prepend(bcBar);
async function loadBc(){if(!db)return;const{data,error}=await db.from('broadcasts').select().order('id',{ascending:false}).limit(1);if(error)return;const last=data?.[0];
 if(!last||localStorage.getItem('bc_seen')===String(last.id)){bcId=null;document.body.classList.remove('bc');return}
 bcId=last.id;bcText.textContent=last.message;document.body.classList.add('bc')}
if(db){loadBc();setInterval(loadBc,60000)}

// ---------- admin: exit button aur booking ki jaankari ----------
const draw12=draw;
draw=function(){draw12();[...$('all').children].forEach(c=>{const id=+c.textContent.match(/LVS-(\d+)/)?.[1],b=list.find(x=>x.id===id);if(!b)return;
 c.append(el('p',bkLines(b)[1]));if(!b.left_at&&b.status!=='Rejected')c.append(btn('🚪 Gaadi nikli (Exit)',()=>exitCar(id),'gold'))})};

// ---------- admin: hazri, sabhi customers (walk-in bhi) ----------
hazri=async function(){const m=await custMap();const{data}=await db.from('attendance').select(),a=data||[];
 const d=inp('','date',day);d.onchange=()=>{day=d.value;hazri()};hz.textContent='';hz.append(card('📅 Hazri',d));
 if(!m.size)hz.append(el('p','Abhi koi customer nahi.'));
 for(const[mob,c]of m){const t=a.find(x=>x.mobile===mob&&x.day===day),n=a.filter(x=>x.mobile===mob&&x.present&&x.day.startsWith(day.slice(0,7))).length,row=el('div','','row');
  for(const[v,label]of[[true,'✅ Present'],[false,'❌ Absent']])row.append(btn(label,async()=>{const{error}=await db.from('attendance').upsert({mobile:mob,day,present:v});if(error)return fail(error);log(`HAZRI: ${c.name} ${label}`);hazri()},t&&t.present===v?'gold':''));
  const amt=inp('Payment ₹','number');
  hz.append(card(c.name,el('p',`${mob} | Is mahine ${n} din present`),row,amt,btn('💸 Payment notice bhejein',()=>{if(!(amt.value>0))return alert('Amount likhein');notify(c,`${c.name} ji, ₹${amt.value} ka payment baaki hai.`,+amt.value)})))}};

// ---------- admin: nayi booking (customer ka record bhi banta hai) ----------
newBooking=function(){nb.textContent='';const n=inp('Customer ka naam'),m=inp('10 digit mobile','tel'),v=inp('Gaadi number'),c=el('select'),t=el('select'),q=inp('Kitne din/mahine/saal','number',1),st=el('select');
 Object.keys(rates).forEach(k=>c.add(new Option(k)));['Daily','Monthly','Yearly'].forEach(k=>t.add(new Option(k)));
 st.add(new Option('Pending (baad me verify)','Pending'));st.add(new Option('Verified (paisa mil gaya)','Verified'));
 nb.append(card('➕ Nayi booking jodein',n,m,v,c,t,q,st,btn('Booking jodein',async()=>{
  const mob=m.value.trim(),name=n.value.trim();if(!/^[0-9]{10}$/.test(mob))return alert('10 digit mobile likhein');if(name.length<2)return alert('Naam likhein');
  const known=list.find(b=>b.mobile===mob),now=new Date(),days=Math.max(1,+q.value||1)*({Daily:1,Monthly:30,Yearly:365})[t.value];
  const{data,error}=await db.from('bookings').insert({user_id:known?.user_id||null,name,mobile:mob,vehicle_no:v.value.toUpperCase().replace(/[\s-]/g,''),category:c.value,pay_type:t.value,entry_at:now.toISOString(),exit_at:new Date(+now+days*864e5).toISOString()}).select().single();
  if(error)return fail(error);
  if(st.value==='Verified'){const r=await db.from('bookings').update({status:'Verified'}).eq('id',data.id);if(r.error)return fail(r.error)}
  await db.from('customers').upsert({mobile:mob,name});
  party('✅ Booking jud gayi');panel()},'gold')))};

// ---------- admin: customers, har ek ka alag section ----------
async function custSection(){
 const m=await custMap();
 const[nt,at,pr]=await Promise.all([db.from('notes').select().order('id',{ascending:false}),db.from('attendance').select(),db.rpc('all_profiles')]);
 const notes=nt.data||[],att=at.data||[],prof=pr.error?[]:(pr.data||[]),mon=local(new Date()).slice(0,7);
 const box=el('div'),q=inp('Naam, mobile ya gaadi number se dhundhein');
 const nn=inp('Naya customer ka poora naam'),nmob=inp('10 digit mobile','tel');
 const addBtn=btn('➕ Customer jodein',async()=>{const mob=nmob.value.trim(),name=nn.value.trim();if(!/^[0-9]{10}$/.test(mob))return alert('10 digit mobile likhein');if(name.length<2)return alert('Naam likhein');
  const{error}=await db.from('customers').upsert({mobile:mob,name});if(error)return fail(error);party('✅ Customer jud gaya');panel()},'gold');
 people.textContent='';
 people.append(card('👥 Customers',el('p','Kisi bhi customer par tap karein, poora data khul jayega.'),q,card('➕ Naya customer',nn,nmob,addBtn),box));
 const rows=[...m.values()].sort((a,b)=>b.bk.length-a.bk.length||a.name.localeCompare(b.name));
 if(!rows.length)box.append(el('p','Abhi koi customer nahi.'));
 rows.forEach(c=>box.append(custCard(c,notes,att,prof,mon)));
 q.oninput=()=>[...box.children].forEach(d=>{if(d.dataset.k)d.hidden=!d.dataset.k.includes(q.value.trim().toLowerCase())})}

function custCard(c,notes,att,prof,mon){
 const d=el('details','','cust');const reg=c.bk.length>=3,inside=c.bk.filter(isIn).length,canDel=['owner','admin'].includes(role);
 d.dataset.k=`${c.name} ${c.mobile} ${c.bk.map(b=>b.vehicle_no).join(' ')}`.toLowerCase();
 d.append(el('summary',`${reg?'⭐ Regular: ':''}${c.name} | ${c.mobile} | ${c.bk.length} booking${inside?' | 🅿️ '+inside+' andar':''}`));
 const pf=prof.find(p=>c.uid&&p.user_id===c.uid);
 if(pf){const im=el('img','','me');im.src=pf.data?.photo||'logo.svg';im.alt='Profile photo';d.append(im,el('p',`Umar: ${pf.data?.age||'-'} | Jagah: ${pf.data?.place||'-'} | Kaam: ${pf.data?.work||'-'}`),el('p',`Email: ${pf.email||'-'}`))}
 else d.append(el('p',c.uid?'App profile abhi nahi bani':'Bina app account (walk-in customer)'));
 const call=el('a','📞 '+c.mobile);call.href='tel:'+c.mobile;const wa=el('a','💬 WhatsApp');wa.href='https://wa.me/91'+c.mobile;wa.target='_blank';wa.rel='noopener';
 d.append(el('p',`Hisaab: ${money(c.bk)}`),el('p',`📅 ${mon} mahine me ${att.filter(x=>x.mobile===c.mobile&&x.present&&x.day.startsWith(mon)).length} din present`),call,wa);
 c.bk.forEach(b=>{const bx=el('div','','bk'+(isIn(b)?' in':''));const[l1,l2]=bkLines(b);
  bx.append(el('p',l1),el('p',l2),el('p',`${b.vehicle_no} | ${b.name}${b.utr?' | UTR/Cash: '+b.utr:''}${b.note?' | Note: '+b.note:''}`));
  if(b.vehicle_photo)bx.append(btn('🖼 Gaadi ki photo',()=>open_('vehicle-photos',b.vehicle_photo)));
  if(b.proof)bx.append(btn('🧾 Payment proof',()=>open_('payment-proofs',b.proof)));
  ['Verified','Rejected','Completed'].forEach(s=>bx.append(btn(s,()=>setSt(b.id,s))));
  if(b.status!=='Rejected'&&!b.left_at)bx.append(btn('🚪 Gaadi nikli (Exit)',()=>exitCar(b.id),'gold'));
  if(canDel)bx.append(btn('🗑 Ye booking hatayein',()=>delBk(b.id),'danger'));
  d.append(bx)});
 const nt=el('textarea');nt.placeholder='Notice ya bill ka message';const am=inp('Amount ₹ (optional)','number');
 d.append(el('p','📩 Notice / bill bhejein'),nt,am,btn(c.uid?'📩 App par bhejein':'💬 WhatsApp par bhejein',()=>{const msg=nt.value.trim()||`${c.name} ji, ${am.value?'₹'+am.value+' ka payment baaki hai.':'aapke liye notice hai.'}`;notify(c,msg,+am.value||0)},'gold'));
 (c.uid?notes.filter(n=>n.user_id===c.uid):[]).slice(0,5).forEach(n=>{const w=el('div'),ta=el('textarea');ta.value=n.message;
  w.append(el('small',fmtT(n.created_at)+(n.amount?' | ₹'+n.amount:'')),ta,
   btn('Badlav Save karein',async()=>{const{error}=await db.from('notes').update({message:ta.value.trim()}).eq('id',n.id);if(error)return fail(error);party('✅ Notice badal gaya');panel()}),
   btn('🗑 Notice hatayein',async()=>{const{error}=await db.from('notes').delete().eq('id',n.id);if(error)return fail(error);panel()}));d.append(w)});
 if(canDel)d.append(btn('🗑 Customer aur uski saari bookings hatayein',()=>delCustomer(c),'danger'));
 return d}

// ---------- admin: tab, menu, broadcast ----------
const names12=()=>role==='moderator'?['Dashboard','Customers','Hazri','Profiles','Bookings','Nayi Booking']:['Dashboard','Customers','Hazri','Profiles','Bookings','Nayi Booking','Broadcast','Rates','Website','Photos','Music','Access'];
const chips11=chips8;
chips8=function(){if(!inAdmin())return chips11();bar.textContent='';
 names12().forEach(n=>bar.append(btn(n,()=>{tabName=n;tabs7();chips8();log('ADMIN_PAGE: '+n)},tabName===n?'on':'')));
 [...dock.children].forEach(b=>b.className='')};
CARD['📢 Broadcast']='Broadcast';
const admin12=adminUI;
adminUI=function(){admin12();if(!['owner','admin'].includes(role))return;
 const t=el('textarea');t.placeholder='Sabhi customers ke upar dikhne wala message';const hist=el('div');
 const show=async()=>{const{data}=await db.from('broadcasts').select().order('id',{ascending:false}).limit(8);hist.textContent='';
  (data||[]).forEach(x=>{const r=el('div','','item'),p=el('span',`${fmtT(x.created_at)}: ${x.message}`);p.style.flex='1';
   r.append(p,btn('🗑',async()=>{const{error}=await db.from('broadcasts').delete().eq('id',x.id);if(error)return fail(error);show();loadBc()}));hist.append(r)})};
 adm.append(card('📢 Broadcast',el('p','Ye message website ke sabse upar sabhi ko dikhega. Customer ✕ dabakar band kar sakta hai.'),t,
  btn('📢 Sab ko bhejein',async()=>{const msg=t.value.trim();if(!msg)return alert('Message likhein');const{error}=await db.from('broadcasts').insert({message:msg});if(error)return fail(error);t.value='';party('📢 Broadcast bhej diya');show();loadBc()},'gold'),
  el('h2','Purane messages'),hist));
 show()};

// ---------- panel: customers section ----------
const panel12=panel;
panel=async function(){await panel12();await custSection();tabs7()};
