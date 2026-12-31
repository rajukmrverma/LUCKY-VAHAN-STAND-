(window.ERRS||[]).forEach(m=>log('FILE_ERROR: '+m));
// booking: ek hi poora handler
$('book').onsubmit=async e=>{e.preventDefault();const form=$('book'),ok=form.querySelector('button.gold');if(ok.disabled)return;if(!db)return alert('config.js me Supabase URL aur anon key daalein');ok.disabled=true;
try{sync();await ensure();if(!rates[$('cat').value])await content();if(!rates[$('cat').value])throw Error('Rates load nahi hue. SQL block 1 Run karein.');
const o=Object.fromEntries(new FormData(form)),photo=o.vphoto,pay=when.value;delete o.vphoto;if(!photo?.size)throw Error('Gaadi ki photo chunein');
o.vehicle_no=o.vehicle_no.toUpperCase().replace(/[\s-]/g,'');o.entry_at=new Date(o.entry_at).toISOString();o.exit_at=new Date(o.exit_at).toISOString();o.utr=pay==='cash'?'CASH':null;
o.vehicle_photo=await upload(photo,'vehicle-photos');const{data,error}=await db.from('bookings').insert(o).select().single();if(error)throw error;
log('BOOKING_CREATED: LVS-'+data.id);form.reset();later=false;if(pay==='now')showQR(data);else{$('paybox').hidden=true;alert(`Booking LVS-${data.id} ho gayi: ₹${data.amount}. ${pay==='cash'?'Cash stand par dein.':'History se baad me pay karein.'}`)}mine()}catch(x){fail(x)}ok.disabled=false};
// gaane: list, naam terminal me, pehle tap par awaaz
const DEF=CONFIG.MUSIC.slice(0,2).map(([n,u])=>({n,u,on:true}));
const songs=()=>S.songs||[...DEF,...(S.music||[]).map((u,k)=>({n:'Upload '+(k+1),u,on:true}))];
function useSongs(){const on=songs().filter(s=>s.on);const list=(on.length?on:DEF).map(s=>[s.n,s.u,.5]);const cur=audio.getAttribute('src');CONFIG.MUSIC.splice(0,CONFIG.MUSIC.length,...list);$('track').textContent='';list.forEach((t,i)=>$('track').add(new Option(t[0],i)));const i=list.findIndex(t=>t[1]===cur);if(i>=0)$('track').value=i;else{const was=!audio.paused;$('track').value=0;audio.src=list[0][1];if(was)audio.play()}}
audio.addEventListener('play',()=>log('GAANA: '+(CONFIG.MUSIC.find(t=>t[1]===audio.getAttribute('src'))?.[0]||'?')));
const enter=el('div','','enter'),logo=el('img');logo.src='logo.svg';logo.alt='';enter.append(logo,el('h2','LUCKY VAHAN STAND'),btn('▶ Website kholein',()=>{audio.play().catch(()=>log('SOUND: gaana load nahi hua'));enter.remove()},'gold'));document.body.append(enter);
// sirf staff badlav kare
const start6=start;start=async s=>{await start6(s);document.body.classList.toggle('staff',!!role)};
const content6=content;content=async function(){await content6();paint(S.color||'#e9c46a');useSongs();gal.querySelectorAll('img').forEach(i=>{if((S.hidden||[]).includes(i.getAttribute('src'))&&!role)i.parentElement.remove()})};
// admin: chunein, phir Save dabane par hi save
const admin6=adminUI;adminUI=function(){admin6();if(!['owner','admin'].includes(role))return;
adm.querySelectorAll('.card').forEach(c=>{if(['Music','Team, logo, WhatsApp'].includes(c.querySelector('h2').textContent))c.remove()});
const pub=async(file,b)=>db.storage.from(b).getPublicUrl(await upload(file,b)).data.publicUrl;
const pick=(label,accept)=>{const i=inp('','file');i.accept=accept;const l=el('label',label);l.append(i);return[l,i]};
const row=(on,text,change,img)=>{const r=el('label','','item'),c=inp('','checkbox');c.checked=on;c.onchange=()=>change(c.checked);r.append(c);if(img){const p=el('img');p.src=img;p.alt='';r.append(p)}r.append(el('span',text));return r};
// gaane
const list=songs().map(s=>({...s})),box=el('div'),count=el('p');const tell=()=>count.textContent=`${list.filter(s=>s.on).length} / ${list.length} gaane chune hain (Save tak lagu nahi)`;
list.forEach(s=>{box.append(row(s.on,s.n,v=>{s.on=v;tell()}),btn('▶ Sunein: '+s.n,()=>{audio.src=s.u;audio.play()}))});tell();
const[ml,mi]=pick('Naya MP3 (max 10 MB)','audio/mpeg'),mname=inp('Gaane ka naam');
adm.append(card('Gaane',count,box,ml,mname,btn('Gaane Save karein',async()=>{try{const f=mi.files[0];if(f){const path=`${Date.now()}.mp3`;const{error}=await db.storage.from('media').upload(path,f,{contentType:'audio/mpeg'});if(error)throw error;list.push({n:mname.value.trim()||f.name,u:db.storage.from('media').getPublicUrl(path).data.publicUrl,on:true})}S.songs=list;await save();adminUI()}catch(x){fail(x)}},'gold')));
// gallery chunna
const hidden=new Set(S.hidden||[]),photos=el('div'),pc=el('p');adm.append(card('Gallery me kaun si photo dikhe',pc,photos,btn('Photo selection Save karein',()=>{S.hidden=[...hidden];save()},'gold')));
db.from('gallery').select().then(({data})=>{const show=()=>pc.textContent=`${(data||[]).filter(x=>!hidden.has(x.url)).length} / ${(data||[]).length} photo chuni hain`;(data||[]).forEach(x=>photos.append(row(!hidden.has(x.url),x.caption||'Photo '+x.id,v=>{v?hidden.delete(x.url):hidden.add(x.url);show()},x.url)));show()});
// team, logo, rang
const team=(S.team||TEAM).map(m=>({...m})),files=[],wa=inp('WhatsApp 10 digit','tel',S.whatsapp),color=inp('','color',S.color||'#e9c46a');
const rows=team.flatMap(m=>{const n=inp('Naam','text',m.name),[l,i]=pick(m.role+' ki photo','image/*');n.oninput=()=>m.name=n.value;files.push([i,u=>m.photo=u]);return[n,l]});
const[ll,li]=pick('Naya logo','image/*'),cl=el('label','Website ka rang');cl.append(color);
adm.append(card('Team, logo, rang, WhatsApp',...rows,ll,cl,wa,btn('Save karein',async()=>{try{for(const[i,set]of files)if(i.files[0])set(await pub(i.files[0],'gallery'));if(li.files[0])S.logo=await pub(li.files[0],'gallery');S.team=team;S.whatsapp=wa.value;S.color=color.value;await save();adminUI()}catch(x){fail(x)}},'gold')))};
