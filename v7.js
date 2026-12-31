info.id='info';
const ICON={Home:'🏠',Book:'🚗',Suvidha:'🛡️',Prices:'💰',Gallery:'🖼️',Team:'👥',Feedback:'⭐',Contact:'📞'};
const SHOW={Home:[quick,notice,info],Book:PAGES.Book[1],Suvidha:[info],Prices:[info],Gallery:PAGES.Gallery[1],Team:[team],Feedback:PAGES.Feedback[1],Contact:[foot]};
['Suvidha','Prices','Team'].forEach(p=>quick.append(btn(ICON[p]+' '+p,()=>go(p))));
let tabName='Dashboard',open=false;
const drawer=el('div','','drawer'),menu=el('div','','menu'),tog=btn('☰',()=>{open=!open;draw7()});tog.setAttribute('aria-label','Menu kholein ya band karein');drawer.append(tog,menu);document.body.append(drawer);
const inAdmin=()=>!$('admin').hidden;
function draw7(){tog.textContent=open?'✕':'☰';menu.textContent='';if(!open)return;
const names=!inAdmin()?Object.keys(ICON):role==='moderator'?['Dashboard','Customers','Bookings']:['Dashboard','Customers','Bookings','Rates','Website','Photos','Music','Access'];
names.forEach(n=>menu.append(btn((ICON[n]?ICON[n]+' ':'')+n,()=>{open=false;if(inAdmin()){tabName=n;tabs7();log('ADMIN_PAGE: '+n)}else go(n);draw7();scrollTo(0,0)},(inAdmin()?tabName:page)===n?'on':'')))}
go=function(p){page=p;document.body.dataset.p=p;new Set(Object.values(SHOW).flat()).forEach(x=>x.classList.toggle('off',!SHOW[p].includes(x)));log('PAGE: '+p)};
const CARD={'Category jodein':'Rates','Naam aur tagline':'Website','Website content':'Website','Links':'Website','Parking photos':'Photos','Team, logo, rang, WhatsApp':'Photos','Gaane':'Music','Access dein':'Access'};
function tabs7(){const set=(x,t)=>x.classList.toggle('off',t!==tabName);[$('who'),$('switch'),$('day').closest('.row'),graph].forEach(x=>set(x,'Dashboard'));set(people,'Customers');set($('search'),'Bookings');set($('all'),'Bookings');set($('rates'),'Rates');[...adm.children].forEach(c=>set(c,CARD[c.querySelector('h2')?.textContent]))}
new MutationObserver(tabs7).observe(adm,{childList:true});
const view7=view;view=a=>{view7(a);nav.hidden=true;open=false;draw7();if(a)tabs7();else go(page)};
// customer data edit
const draw6=draw;draw=function(){draw6();[...$('all').children].forEach(c=>{const id=+c.textContent.match(/LVS-(\d+)/)?.[1],b=list.find(x=>x.id===id);if(!b)return;
c.append(btn('✎ Data edit karein',()=>{const F={name:'Naam',mobile:'Mobile',vehicle_no:'Gaadi number',category:'Category',pay_type:'Daily / Monthly',amount:'Amount'},box=el('div'),ins={};for(const k in F){ins[k]=inp(F[k],'text',String(b[k]??''));const l=el('label',F[k]);l.append(ins[k]);box.append(l)}
box.append(btn('Save karein',async()=>{const o={};for(const k in F)o[k]=ins[k].value.trim();o.amount=+o.amount;o.vehicle_no=o.vehicle_no.toUpperCase();const{error}=await db.from('bookings').update(o).eq('id',id);if(error)return fail(error);log('ADMIN: LVS-'+id+' edit hua');panel()},'gold'),btn('Cancel',()=>box.remove()));c.append(box)}))})};
$('search').oninput=()=>draw();
// parking photos
const PRE=[1,2,3].map(n=>({url:`parking/p${n}.svg`,caption:'Parking '+n,preset:true}));
const content7=content;content=async function(){await content7();const hide=S.hidden||[];[...gal.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());gal.querySelectorAll('img').forEach(i=>{if(hide.includes(i.getAttribute('src')))i.parentElement.remove()});PRE.filter(x=>!hide.includes(x.url)).forEach(x=>{const d=el('div'),i=el('img');i.src=x.url;i.alt=x.caption;d.append(i);gal.append(d)})};
const pubUrl=async f=>db.storage.from('gallery').getPublicUrl(await upload(f,'gallery')).data.publicUrl;
const addPhoto=async(url,caption)=>{const{error}=await db.from('gallery').insert({url,caption});if(error)throw error};
const admin7=adminUI;adminUI=function(){admin7();if(!['owner','admin'].includes(role))return;
adm.querySelectorAll('.card').forEach(c=>{const h=c.querySelector('h2').textContent;if(['Gallery photo jodein','Gallery me kaun si photo dikhe'].includes(h))c.remove();if(h.startsWith('Team'))[S.logo||'logo.svg',...(S.team||[]).map(m=>m.photo)].filter(Boolean).reverse().forEach(u=>{const i=el('img','','prev');i.src=u;i.alt='Abhi lagi photo';c.querySelector('h2').after(i)})});
const files=inp('','file');files.multiple=true;files.accept='.jpg,.jpeg,.png,.webp';const chosen=el('p','Koi photo nahi chuni'),thumbs=el('div','','grid');let picked=[];
const show=()=>{chosen.textContent=picked.length+' photo chuni hain';thumbs.textContent='';picked.forEach(f=>{const d=el('div'),i=el('img');i.src=URL.createObjectURL(f);i.alt=f.name;d.append(i,btn('✕ Hatayein',()=>{picked=picked.filter(x=>x!==f);show()}));thumbs.append(d)})};files.onchange=()=>{picked=[...files.files];show()};
const up=btn('Sab chuni photos Save karein',async()=>{if(!picked.length)return alert('Pehle photo chunein');up.disabled=true;try{for(const f of picked)await addPhoto(await pubUrl(f),'');log('PHOTOS: '+picked.length+' upload');await content()}catch(x){fail(x)}up.disabled=false},'gold');
const hidden=new Set(S.hidden||[]),old=el('div');
adm.append(card('Parking photos',el('p','Nayi photos (ek saath kai chunein)'),files,chosen,thumbs,up,el('h2','Pehle se lagi photos'),old,btn('Dikhane ka selection Save karein',()=>{S.hidden=[...hidden];save()},'gold')));
db.from('gallery').select().then(({data})=>[...(data||[]),...PRE].forEach(x=>{const r=el('div','','item'),c=inp('','checkbox'),i=el('img'),ch=inp('','file');c.checked=!hidden.has(x.url);c.setAttribute('aria-label','Dikhayein');c.onchange=()=>c.checked?hidden.delete(x.url):hidden.add(x.url);i.src=x.url;i.alt=x.caption||'Photo';ch.accept='.jpg,.jpeg,.png,.webp';
const change=btn('Badlein (Save)',async()=>{if(!ch.files[0])return alert('Pehle nayi photo chunein');try{await addPhoto(await pubUrl(ch.files[0]),x.caption||'');if(x.preset){S.hidden=[...hidden.add(x.url)];await save()}else{await db.from('gallery').delete().eq('id',x.id);await content()}}catch(e){fail(e)}});r.append(c,i,ch);old.append(r,change)}))};
go('Home');
