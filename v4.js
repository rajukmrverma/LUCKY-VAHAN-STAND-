// boarder wale round buttons
const row=document.querySelector('header .row'),tools=el('div','','tools'),[modeB,chip,fxB]=row.children;
modeB.textContent='🌓';modeB.setAttribute('aria-label','Light ya dark');fxB.textContent='❄';fxB.setAttribute('aria-label','Snow, rain ya off');
const colorInput=$('color');chip.textContent='';chip.title='Theme colour';chip.append(colorInput);tools.append(modeB,chip,fxB);document.body.append(tools);row.remove();
fxB.addEventListener('click',()=>log('EFFECT: '+fx));
// guest ko sirf account/login, staff ko round admin button
const fab=btn('⚙',()=>{view(true);scrollTo(0,0)},'fab');fab.setAttribute('aria-label','Admin panel');fab.hidden=true;document.body.append(fab);
gate.textContent='Create account / Login';gate.onclick=()=>{$('auth').hidden=!$('auth').hidden;tab(true)};
const oldStart=start;start=async s=>{await oldStart(s);if(me)localStorage.setItem('had',1);fab.hidden=!role;gate.hidden=!!me&&!me.is_anonymous};
// bina signup wali booking account banne par bani rahe
const signup=$('signup').onclick;$('signup').onclick=async()=>{if(!me?.is_anonymous)return signup();const{error}=await db.auth.updateUser(cred());if(error)return fail(error);alert('Account ban gaya. Email confirm ka mail aaye to confirm karein.');location.reload()};
// sound: terminal log aur agla gaana apne aap
audio.addEventListener('play',()=>{audio.loop=false;log('SOUND: PLAY #'+(+$('track').value+1))});
audio.addEventListener('pause',()=>log('SOUND: PAUSE'));
audio.addEventListener('ended',()=>{$('track').value=(+$('track').value+1)%CONFIG.MUSIC.length;$('track').onchange()});
// pay abhi ya baad me
const when=el('select');when.add(new Option('Abhi pay karein (QR)','now'));when.add(new Option('Baad me pay karein','later'));$('price').after(when);
let later=false;const qr=showQR;showQR=b=>{if(later){later=false;$('paybox').hidden=true;alert(`Booking LVS-${b.id} ho gayi. ₹${b.amount} baad me history se pay karein.`);return}qr(b)};
const book=$('book').onsubmit;$('book').onsubmit=e=>{later=when.value==='later';return book(e)};
// paise ka hisaab
const PAID=['Verified','Completed'];
function money(rows){const t=f=>rows.filter(b=>b.status!=='Rejected'&&f(b)).reduce((a,b)=>a+ +b.amount,0);return`Kul ₹${t(()=>true)} | Paid ₹${t(b=>PAID.includes(b.status))} | Baaki / verify hona ₹${t(b=>b.status==='Pending')} | Monthly plan ₹${t(b=>b.pay_type==='Monthly')}`}
const oldMine=mine;mine=async function(){await oldMine();const{data}=await db.from('bookings').select().eq('user_id',me.id);$('mine').prepend(card('Payment hisaab',el('p',money(data||[]))))};
const people=el('div');$('search').before(people);
const oldPanel=panel;panel=async function(){await oldPanel();const by={};list.forEach(b=>(by[b.mobile]||=[]).push(b));people.textContent='';people.append(card('Customers',...Object.entries(by).map(([m,r])=>el('p',`${r[0].name} (${m}), ${r.length} booking: ${money(r)}`))))};
// parking ki suvidhayein
const FEATURES='24x7 parking khuli\nCar, bike, cycle, truck, tractor, e-rickshaw aur pick-up parking\nEk customer ki ek se zyada gaadiyan\nCash aur online (UPI) payment\nAasaan online booking aur history\nDaily aur monthly pass\nGaadi ki paani se dhulai\nBathroom ki suvidha\nPaas me hotel\nPeene ka paani aur roshni'
const SECURITY='Level 1: Entry par gaadi number record\nLevel 2: Gaadi ki photo aur Booking ID\nLevel 3: 24x7 CCTV camera\nLevel 4: 24x7 security guard\nEmergency: aag bujhane ka saman, first aid box, emergency light aur phone'
const oldContent=content;content=async function(){await oldContent();if(!/^24x7 parking\nDaily aur/.test(S.features)&&S.features)return;const[,feat,sec]=info.children;S.features=FEATURES;S.security=SECURITY;for(const[box,text,icon]of[[feat,FEATURES,'✓ '],[sec,SECURITY,'🛡 ']]){box.querySelectorAll('p').forEach(p=>p.remove());box.append(...text.split('\n').map(x=>el('p',icon+x)))}adminUI()};
