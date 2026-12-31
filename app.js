const $=id=>document.getElementById(id);
function log(m){const d=document.createElement('div');d.textContent=`[${new Date().toLocaleTimeString()}] ${m}`;$('term').append(d);$('term').scrollTop=1e6}
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text||'';if(cls)e.className=cls;return e}
let db,rates={},me=null,role=null;
log('LUCKY_BOOT: OK');
$('credits').textContent=`${CONFIG.ADMIN} | ${CONFIG.DEVELOPER} | WhatsApp ${CONFIG.CONTACT}`;
CONFIG.SOCIAL.forEach(([n,u])=>{const a=el('a',n);a.href=u;a.target='_blank';a.rel='noopener';$('social').append(a)});
const audio=new Audio();
CONFIG.MUSIC.forEach((t,i)=>$('track').add(new Option(t[0],i)));
function load(){const i=CONFIG.MUSIC[$('track').value]?$('track').value:0,t=CONFIG.MUSIC[i];$('track').value=i;if(!t)return;audio.src=t[1];audio.loop=true;audio.volume=$('vol').value=localStorage.getItem('v'+i)??t[2];localStorage.setItem('t',i)}
$('track').value=localStorage.getItem('t')||0;load();
$('track').onchange=()=>{load();audio.play();$('play').textContent='❚❚'};
$('vol').oninput=e=>{audio.volume=e.target.value;localStorage.setItem('v'+$('track').value,e.target.value)};
$('play').onclick=()=>{if(audio.paused){audio.play();$('play').textContent='❚❚'}else{audio.pause();$('play').textContent='▶'}};
const paint=c=>{document.documentElement.style.setProperty('--a',c);$('color').value=c};
paint(localStorage.getItem('c')||'#e9c46a');
$('color').oninput=e=>{paint(e.target.value);localStorage.setItem('c',e.target.value)};
if(localStorage.getItem('light')==='1')document.documentElement.classList.add('light');
$('mode').onclick=()=>localStorage.setItem('light',+document.documentElement.classList.toggle('light'));

function fail(e){const m=/Invalid login/.test(e.message)?'Email ya password galat hai':/already registered/.test(e.message)?'Email pehle se registered hai':/expired|invalid.*token/i.test(e.message)?'OTP galat ya expire ho gaya':e.message;log('ERROR: '+m);alert(m)}
const cred=()=>({email:$('email').value.trim(),password:$('pass').value});
let wait=0;
const guard=fn=>async()=>{if(!db)return alert('config.js me Supabase details daalein');if(Date.now()<wait)return alert('3 second ruk kar try karein');wait=Date.now()+3000;const r=await fn();if(r?.error)fail(r.error)};
$('login').onclick=guard(()=>db.auth.signInWithPassword(cred()));
$('signup').onclick=guard(async()=>{const r=await db.auth.signUp(cred());if(!r.error)alert('Account ban gaya. Email confirm karne ka mail aaye to confirm karein.');return r});
$('forgot').onclick=guard(async()=>{const r=await db.auth.resetPasswordForEmail(cred().email);if(!r.error)alert('OTP email par bheja gaya');return r});
$('reset').onclick=guard(async()=>{const{email,password}=cred();if(password.length<6)return alert('Naya password 6+ akshar ka daalein');let r=await db.auth.verifyOtp({email,token:$('otp').value,type:'recovery'});if(!r.error)r=await db.auth.updateUser({password});if(!r.error)alert('Password badal gaya');return r});
$('logout').onclick=async()=>{await db.auth.signOut();location.reload()};

function price(){const f=$('book').elements,r=rates[f.category.value],ms=new Date(f.exit_at.value)-new Date(f.entry_at.value);const d=f.pay_type.value==='Daily';const n=ms>0&&r?Math.ceil(ms/864e5/(d?1:30))*(d?r.daily:r.monthly):0;$('price').textContent='₹'+n;return n}
$('book').oninput=price;
async function upload(file,bucket){if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>5e6)throw Error('Sirf JPG/PNG/WEBP, max 5 MB');const img=await createImageBitmap(file),s=Math.min(1,1280/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.75));const path=`${me.id}/${Date.now()}.jpg`;const{error}=await db.storage.from(bucket).upload(path,blob);if(error)throw error;return path}
function showQR(b){$('paybox').hidden=false;$('bid').textContent=`LVS-${b.id}: ₹${b.amount}`;$('qr').textContent='';if(!CONFIG.UPI_ID.includes('@'))return $('qr').append('UPI ID abhi set nahi hai');new QRCode($('qr'),{width:180,height:180,text:`upi://pay?pa=${CONFIG.UPI_ID}&pn=LUCKY%20VAHAN%20STAND&am=${b.amount}&cu=INR&tn=LVS-${b.id}`})}
$('book').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button');if(!price())return alert('Exit time entry ke baad hona chahiye');btn.disabled=true;
try{const o=Object.fromEntries(new FormData(e.target));o.vehicle_no=o.vehicle_no.toUpperCase().replace(/[\s-]/g,'');o.entry_at=new Date(o.entry_at).toISOString();o.exit_at=new Date(o.exit_at).toISOString();o.vehicle_photo=await upload(o.vphoto,'vehicle-photos');delete o.vphoto;
const{data,error}=await db.from('bookings').insert(o).select().single();if(error)throw error;log('BOOKING_CREATED: LVS-'+data.id);showQR(data);e.target.reset();mine()}catch(x){fail(x)}btn.disabled=false};
// payment proof alag step: column update sirf is function se
async function sendProof(id,utr,file){try{const path=file?await upload(file,'payment-proofs'):null;const{error}=await db.rpc('add_proof',{bid:id,u:utr,p:path});if(error)throw error;log('PROOF_SENT: LVS-'+id);mine()}catch(x){fail(x)}}
async function mine(){const{data=[]}=await db.from('bookings').select().eq('user_id',me.id).order('id',{ascending:false});$('mine').textContent=data?.length?'':'Abhi koi booking nahi. Upar se pehli booking karein.';
(data||[]).forEach(b=>{const c=el('div','','card');c.append(el('p',`LVS-${b.id} | ${b.vehicle_no} | ₹${b.amount} | ${b.status} ${b.note||''}`));if(b.status==='Pending'){const u=el('input'),f=el('input'),s=el('button','Proof bhejein'),q=el('button','QR dikhayein');u.placeholder='UTR / Transaction ID';u.value=b.utr||'';f.type='file';f.accept='image/*';s.onclick=()=>sendProof(b.id,u.value,f.files[0]);q.onclick=()=>showQR(b);c.append(u,f,s,q)}$('mine').append(c)})}
