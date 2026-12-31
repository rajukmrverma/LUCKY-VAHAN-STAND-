// gol loading animation
const ring=el('div','','ring');ring.append(enter.querySelector('img'));enter.prepend(ring);const go1=enter.querySelector('button');go1.hidden=true;setTimeout(()=>{go1.hidden=false;ring.classList.remove('ring')},1800);
// gaane ka naam aur badalne ka button
const song=el('div','','song'),sname=el('span','♪ Gaana band hai');song.append(sname,btn('⏭ Gaana badlein',()=>{$('track').value=(+$('track').value+1)%CONFIG.MUSIC.length;$('track').onchange()}));$('term').after(song);
audio.addEventListener('play',()=>sname.textContent='♪ '+(CONFIG.MUSIC.find(t=>t[1]===audio.getAttribute('src'))?.[0]||''));audio.addEventListener('pause',()=>sname.textContent='♪ Gaana band hai');
// location page
const ADDR='Mirzapur Manik Chhapra, New Sabji Mandi (Bibi Tola), Ballia, UP';
const locText=el('p',ADDR),map=el('a','🗺️ Google Map par raasta dekhein'),loc=card('Hum kahan hain',locText,map);map.target='_blank';map.rel='noopener';$('user').append(loc);
ICON.Location='📍';SHOW.Location=[loc];
// terminal ke niche floating buttons
const bar=el('div','','chipsbar');song.after(bar);
function chips8(){bar.textContent='';const a=inAdmin(),names=!a?Object.keys(ICON):role==='moderator'?['Dashboard','Customers','Bookings']:['Dashboard','Customers','Bookings','Rates','Website','Photos','Music','Access'];
names.forEach(n=>bar.append(btn((ICON[n]?ICON[n]+' ':'')+n,()=>{if(a){tabName=n;tabs7();log('ADMIN_PAGE: '+n)}else go(n);chips8()},(a?tabName:page)===n?'on':'')))}
const go8=go;go=p=>{go8(p);chips8()};const view8=view;view=a=>{view8(a);chips8()};
menu.addEventListener('click',()=>setTimeout(chips8));
// customer ke liye notice
const mynotes=el('div');$('user').prepend(mynotes);
async function loadNotes(){mynotes.textContent='';if(!me)return;const{data}=await db.from('notes').select().eq('user_id',me.id).order('id',{ascending:false});if(data?.length)mynotes.append(card('📩 Aapke liye notice',...data.map(n=>el('p',n.message))))}
// ek saath kai gaadi
const extra=el('div');$('price').before(extra,btn('+ Aur gaadi jodein',()=>{const r=el('div','','card'),c=el('select'),v=inp('Gaadi number');[...$('cat').options].forEach(o=>c.add(new Option(o.value)));r.append(c,v,btn('✕ Ye gaadi hatayein',()=>{r.remove();total()}));c.onchange=total;extra.append(r);total()}));
const each=c=>{const r=rates[c],d=f.pay_type.value==='Daily';return r?Math.max(1,qty.value)*(d?r.daily:r.monthly):0};
function total(){$('price').textContent='₹'+[$('cat').value,...[...extra.querySelectorAll('select')].map(s=>s.value)].reduce((a,c)=>a+each(c),0)}
$('book').addEventListener('input',total);chipBox.addEventListener('click',total);
$('book').onsubmit=async e=>{e.preventDefault();const form=$('book'),ok=form.querySelector('button.gold');if(ok.disabled)return;if(!db)return alert('config.js me Supabase URL aur anon key daalein');ok.disabled=true;const ids=[];let sum=0;
try{sync();await ensure();if(!rates[$('cat').value])await content();if(!rates[$('cat').value])throw Error('Rates load nahi hue. SQL block 1 Run karein.');
const o=Object.fromEntries(new FormData(form)),photo=o.vphoto,pay=when.value;delete o.vphoto;
const all=[[o.category,o.vehicle_no],...[...extra.children].map(r=>[r.querySelector('select').value,r.querySelector('input').value])].map(([c,v])=>[c,v.toUpperCase().replace(/[\s-]/g,'')]);
if(all.some(([,v])=>!/^[A-Z0-9]{6,12}$/.test(v)))throw Error('Har gaadi ka sahi number likhein');if(!photo?.size)throw Error('Gaadi ki photo chunein');
o.entry_at=new Date(o.entry_at).toISOString();o.exit_at=new Date(o.exit_at).toISOString();o.utr=pay==='cash'?'CASH':null;o.vehicle_photo=await upload(photo,'vehicle-photos');
for(const[category,vehicle_no]of all){const{data,error}=await db.from('bookings').insert({...o,category,vehicle_no}).select().single();if(error)throw error;ids.push(data.id);sum+=+data.amount;log('BOOKING_CREATED: LVS-'+data.id)}
form.reset();extra.textContent='';later=false;if(pay==='now')showQR({id:ids.join('-'),amount:sum});else{$('paybox').hidden=true;alert(`${ids.length} booking ho gayi: ₹${sum}`)}}catch(x){fail(ids.length?{message:`${ids.length} booking ho chuki, baaki nahi hui: ${x.message}`}:x)}if(ids.length)mine();ok.disabled=false};
// admin: har customer ka alag section
const panel8=panel;panel=async function(){await panel8();const{data:notes}=await db.from('notes').select().order('id',{ascending:false});const by={};list.forEach(b=>(by[b.mobile]||=[]).push(b));
const box=el('div'),q=inp('Customer ka naam, mobile ya gaadi number');people.textContent='';people.append(card('Customers',q,box));
for(const[m,r]of Object.entries(by).sort((a,b)=>b[1].length-a[1].length)){const d=el('details'),uid=r[0].user_id,call=el('a','📞 '+m);call.href='tel:'+m;d.dataset.k=(r[0].name+m+r.map(b=>b.vehicle_no).join()).toLowerCase();
d.append(el('summary',`${r.length>=3?'⭐ Regular: ':''}${r[0].name} (${r.length} booking)`),call,el('p',money(r)),...r.map(b=>el('p',`LVS-${b.id} | ${b.vehicle_no} | ${new Date(b.entry_at).toLocaleDateString('en-IN')} | ₹${b.amount} | ${b.status}`)));
const t=el('textarea');t.placeholder='Is customer ko notice ya bill message';d.append(t,btn('Notice bhejein',async()=>{const{error}=await db.from('notes').insert({user_id:uid,message:t.value.trim()});if(error)return fail(error);panel()},'gold'));
(notes||[]).filter(n=>n.user_id===uid&&!d.querySelector(`[data-n="${n.id}"]`)).forEach(n=>{const w=el('div'),a=el('textarea');w.dataset.n=n.id;a.value=n.message;w.append(a,btn('Badlav Save karein',async()=>{const{error}=await db.from('notes').update({message:a.value.trim()}).eq('id',n.id);if(error)return fail(error);panel()}),btn('Notice delete karein',async()=>{await db.from('notes').delete().eq('id',n.id);panel()}));d.append(w)});box.append(d)}
q.oninput=()=>[...box.children].forEach(d=>d.hidden=!d.dataset.k.includes(q.value.toLowerCase()))};
// content: pata, dhulai, notice, hataye gaye photo
const content8=content;content=async function(){await content8();(S.removed||[]).forEach(u=>{const k=PRE.findIndex(x=>x.url===u);if(k>=0){PRE.splice(k,1);gal.querySelector(`img[src="${u}"]`)?.parentElement.remove()}});
locText.textContent=S.address||ADDR;map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(locText.textContent);
if(!/dhulai/i.test(info.children[1]?.textContent))info.children[1]?.append(el('p','✓ Gaadi ki paani se dhulai'));await loadNotes();chips8()};
// admin: pata, gaana delete, photo delete
CARD['Parking ka pata']='Website';
const admin8=adminUI;adminUI=function(){admin8();if(!['owner','admin'].includes(role))return;const a=el('textarea');a.value=S.address||ADDR;
adm.append(card('Parking ka pata',a,btn('Save karein',()=>{S.address=a.value.trim();save()},'gold')));
const g=[...adm.children].find(c=>c.querySelector('h2').textContent==='Gaane');if(g)songs().forEach(s=>g.append(btn('🗑 Delete: '+s.n,async()=>{if(!confirm(s.n+' delete karein?'))return;S.songs=songs().filter(x=>x.u!==s.u);S.music=[];await save();adminUI()})))};
new MutationObserver(()=>adm.querySelectorAll('.item img').forEach(i=>{const r=i.parentElement;if(r.dataset.del||!r.querySelector('input[type=file]'))return;r.dataset.del=1;const u=i.getAttribute('src');r.append(btn('🗑',async()=>{if(!confirm('Ye photo delete karein?'))return;if(u.startsWith('parking/')){S.removed=[...(S.removed||[]),u];await save()}else{const{error}=await db.from('gallery').delete().eq('url',u);if(error)return fail(error);await content()}}))})).observe(adm,{childList:true,subtree:true});
go('Home');
