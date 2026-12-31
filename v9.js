// gaana badalne ka button sirf music button ke andar
song.querySelector('button').remove();pl.querySelector('.next').textContent='⏭ Gaana badlein';
// login: har nateeja form ke neeche dikhe
const msg=el('p','','notice');$('login').after(msg);
const say=t=>{msg.textContent=t;log('LOGIN: '+t)};
$('login').onclick=async()=>{if(!db)return say('config.js me Supabase URL aur anon key khali hai');const c=cred();if(!c.email||!c.password)return say('Email aur password dono likhein');const asked=document.body.classList.contains('alog');say('Login ho raha hai...');
try{const{data,error}=await db.auth.signInWithPassword(c);if(error)return say(/Invalid login/.test(error.message)?'Email ya password galat hai, ya is email ka account nahi bana':/not confirmed/i.test(error.message)?'Email confirm nahi hai. Gmail me link dabayein':error.message);
const r=await db.rpc('my_role');if(r.error)return say('Role check fail: '+r.error.message);
await start(data.session);say(r.data?'Login ho gaya: '+r.data:'Login ho gaya');if(r.data)view(true);else if(asked)say(c.email+' ko admin role nahi mila. SQL wali admins table check karein')}catch(x){say(x.message)}};
