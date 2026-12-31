let list=[];
function view(admin){$('admin').hidden=!admin;$('user').hidden=admin;$('back').hidden=admin||!['owner','admin'].includes(role)}
$('switch').onclick=()=>view(false);$('back').onclick=()=>view(true);
async function panel(){const{data,error}=await db.from('bookings').select().order('id',{ascending:false});if(error)return fail(error);list=data;
const sum=n=>'₹'+list.filter(b=>['Verified','Completed'].includes(b.status)&&new Date(b.created_at).toDateString().slice(n)===new Date().toDateString().slice(n)&&(n===0||new Date(b.created_at).getMonth()===new Date().getMonth())).reduce((a,b)=>a+ +b.amount,0);
$('day').textContent=sum(0);$('month').textContent=sum(11);draw()}
async function open_(bucket,path){const{data,error}=await db.storage.from(bucket).createSignedUrl(path,60);if(error)return fail(error);location.assign(data.signedUrl)}
function draw(){const q=$('search').value.toLowerCase();$('all').textContent='';
list.filter(b=>[b.vehicle_no,b.name,b.status,b.category,b.mobile].join(' ').toLowerCase().includes(q)).forEach(b=>{const c=el('div','','card');c.append(el('p',`LVS-${b.id} | ${b.name} | ${b.mobile}`),el('p',`${b.category} ${b.vehicle_no} | ₹${b.amount} | UTR ${b.utr||'-'} | ${b.status}`));
for(const[k,t,bk]of[['proof','Payment proof','payment-proofs'],['vehicle_photo','Gaadi photo','vehicle-photos']])if(b[k]){const x=el('button',t);x.onclick=()=>open_(bk,b[k]);c.append(x)}
for(const s of['Verified','Rejected','Completed']){const x=el('button',s);x.onclick=async()=>{const note=s==='Rejected'?prompt('Wajah likhein')||'':null;const{error}=await db.from('bookings').update({status:s,note}).eq('id',b.id);if(error)return fail(error);log(`ADMIN: LVS-${b.id} ${s}`);panel()};c.append(x)}
$('all').append(c)})}
$('search').oninput=draw;
function rateUI(){$('rates').hidden=role==='moderator';$('rates').textContent='';$('rates').append(el('h2','Rates (daily, monthly)'));
for(const r of Object.values(rates)){const d=el('input'),m=el('input'),s=el('button',r.category+' save');d.type=m.type='number';d.value=r.daily;m.value=r.monthly;s.onclick=async()=>{const{error}=await db.from('rates').update({daily:+d.value,monthly:+m.value}).eq('category',r.category);if(error)return fail(error);r.daily=+d.value;r.monthly=+m.value;log('RATE_SAVED: '+r.category)};$('rates').append(el('p',r.category),d,m,s)}}
async function start(session){me=session?.user;$('auth').hidden=!!me;$('logout').hidden=!me;$('user').hidden=!me;if(!me)return log('WAITING_FOR_LOGIN...');
const{data}=await db.from('rates').select();rates=Object.fromEntries((data||[]).map(r=>[r.category,r]));$('cat').textContent='';Object.keys(rates).forEach(k=>$('cat').add(new Option(k)));
role=(await db.rpc('my_role')).data;log('SESSION: OK, ROLE: '+(role||'user'));mine();if(role){$('who').textContent=`${role.toUpperCase()} panel. ${CONFIG.ADMIN}`;view(true);rateUI();panel()}}
if(CONFIG.SUPABASE_URL.startsWith('http')){db=supabase.createClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_ANON_KEY);let last;addEventListener('load',()=>db.auth.onAuthStateChange((e,s)=>{const id=s?.user?.id||'';if(id!==last){last=id;setTimeout(()=>start(s))}}))}else log('CONFIG_PENDING: config.js bharein');
