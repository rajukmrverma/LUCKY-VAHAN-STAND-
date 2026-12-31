const css=el('style',`#gate{position:fixed;right:6px;top:62px;z-index:8;width:48px;height:48px;border-radius:50%;padding:0;margin:0;font-size:11px}
.player.open>.skip,.skip{display:block;width:52px;height:44px;border-radius:50%;margin:0 0 6px auto;padding:0}
.toast{position:fixed;left:20px;right:20px;top:35%;z-index:30;text-align:center;font-size:20px;font-weight:800;pointer-events:none;animation:pop .5s}
.fall{position:fixed;top:-40px;z-index:29;font-size:30px;pointer-events:none;animation:fall 2.4s linear forwards}
.stick{display:flex;justify-content:space-around;font-size:38px}.stick span{animation:float 2.5s ease-in-out infinite}.stick span:nth-child(even){animation-delay:-1.2s}
.me{width:100px;height:100px;border-radius:50%;object-fit:cover;border:3px solid var(--a);display:block;margin:auto}
@keyframes pop{from{transform:scale(.4);opacity:0}}@keyframes fall{to{transform:translateY(110vh) rotate(360deg)}}
html{scroll-behavior:smooth}`);document.head.append(css);
// teesra gaana aur next button
const third={n:'Song 3',u:'music/song3.mp3',on:true};DEF.push(third);if(!CONFIG.MUSIC.some(m=>m[1]===third.u)){CONFIG.MUSIC.push([third.n,third.u,.5]);$('track').add(new Option(third.n,CONFIG.MUSIC.length-1))}
const skip=btn('⏭',()=>{$('track').value=(+$('track').value+1)%CONFIG.MUSIC.length;$('track').onchange()},'skip');skip.setAttribute('aria-label','Agla gaana');pl.insertBefore(skip,disc);
// login button admin button ke niche
gate.id='gate';document.body.append(gate);
const guest=()=>!me||me.is_anonymous;
function gateDraw(){gate.hidden=false;gate.textContent=guest()?'Login':'👤'}
gate.onclick=()=>{if(!guest()){if(inAdmin())view(false);go('Profile');return}$('auth').hidden=!$('auth').hidden;tab(false);scrollTo(0,0)};
const start10=start;start=async s=>{await start10(s);gateDraw()};gateDraw();
// success message aur stickers
function party(text){const t=el('div',text,'card toast');document.body.append(t);setTimeout(()=>t.remove(),2500);['🎉','🚗','✨','🅿️','🏍️','🎊','⭐','🚜'].forEach((x,i)=>{const s=el('span',x,'fall');s.style.left=i*12+4+'%';s.style.animationDelay=i*.12+'s';document.body.append(s);setTimeout(()=>s.remove(),4000)})}
const login10=$('login').onclick;$('login').onclick=async()=>{await login10();if(!guest()&&msg.textContent.startsWith('Login ho gaya')){party('✅ Successfully Login! 🎉');if(!role)go('Suvidha')}};
const stick=el('div','','card stick');['🚗','🏍️','🛡️','📹','🚿'].forEach(x=>stick.append(el('span',x)));$('user').append(stick);SHOW.Suvidha=[stick,info];
// profile
const pimg=el('img','','me');pimg.alt='Profile photo';const pfile=inp('','file');pfile.accept='image/*';
const F={name:'Poora naam',age:'Age (umar)',place:'Jagah (gaon / shehar)',work:'Aap kya kaam karte hain'},ins={};
for(const k in F)ins[k]=inp(F[k],k==='age'?'number':'text');
const psave=btn('💾 Profile Save karein',async()=>{const age=ins.age.value;if(age&&!(age>=1&&age<=120))return alert('Sahi umar likhein');psave.disabled=true;
try{await ensure();const data={};for(const k in F)data[k]=ins[k].value.trim().slice(0,60);if(pfile.files[0])data.photo=db.storage.from('feedback').getPublicUrl(await upload(pfile.files[0],'feedback')).data.publicUrl;
const r=await db.auth.updateUser({data});if(r.error)throw r.error;me=r.data.user;pfile.value='';pfile.prevbox?.remove();fill();party('✅ Profile Save ho gayi 😎')}catch(x){fail(x)}psave.disabled=false},'gold');
const prof=card('👤 Meri Profile',pimg,el('label','📸 Profile photo'),pfile,...Object.values(ins),psave);$('user').append(prof);
function fill(){const m=me?.user_metadata||{};for(const k in F)ins[k].value=m[k]||'';pimg.src=m.photo||'logo.svg'}
ICON.Profile='👤';SHOW.Profile=[prof];
const go10=go;go=p=>{if(p==='Profile')fill();go10(p)};
go('Home');
