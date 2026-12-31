-- supabase-setup.sql ke BAAD, ek baar Run karein
create table settings(id int primary key check(id=1), data jsonb not null);
insert into settings values(1,'{"upi":"satishkeybot@naviaxis","notice":"Lucky Vahan Stand me aapka swagat hai","features":"24x7 parking\nDaily aur monthly plan\nSabhi gaadiyon ke liye jagah","security":"Gaadi number se entry\nBooking record aur gaadi ki photo","links":[]}');
create table gallery(id bigint generated always as identity primary key, url text not null, caption text);
create table feedback(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users, name text not null check(length(name) between 2 and 40), message text not null check(length(message) between 2 and 300), stars int not null check(stars between 1 and 5), created_at timestamptz default now());
alter table settings enable row level security;
alter table gallery enable row level security;
alter table feedback enable row level security;
create policy st1 on settings for select using(true);
create policy st2 on settings for update using(my_role() in('owner','admin'));
create policy g1 on gallery for select using(true);
create policy g2 on gallery for all to authenticated using(my_role() in('owner','admin')) with check(my_role() in('owner','admin'));
create policy f1 on feedback for select to authenticated using(true);
create policy f2 on feedback for insert to authenticated with check(user_id=auth.uid());
create policy f3 on feedback for delete using(my_role() is not null);
create function parked_now() returns bigint language sql security definer set search_path=public as $$ select count(*) from bookings where status='Verified' and now() between entry_at and exit_at $$;
grant usage on schema public to anon, authenticated;
grant select on settings, gallery to anon, authenticated;
grant update on settings to authenticated;
grant insert, delete on gallery to authenticated;
grant select, insert, delete on feedback to authenticated;
grant select, insert, update, delete on admins, bookings to authenticated;
grant select, update on rates to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('gallery','gallery',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy s3 on storage.objects for insert to authenticated with check(bucket_id='gallery' and public.my_role() in('owner','admin'));

-- Booking par owner ko Telegram message
create extension if not exists pg_net;
create table tg(id int primary key check(id=1), token text not null, chat_id text not null);
alter table tg enable row level security; -- koi policy nahi: website se koi nahi padh sakta
create function tg_notify() returns trigger language plpgsql security definer set search_path=public as $$
declare t tg;
begin
 select * into t from tg where id=1;
 if found then perform net.http_post(url:='https://api.telegram.org/bot'||t.token||'/sendMessage',
  body:=jsonb_build_object('chat_id',t.chat_id,'text',format('Nayi booking LVS-%s | %s | %s %s | Rs %s | %s',new.id,new.name,new.category,new.vehicle_no,new.amount,new.mobile))); end if;
 return new;
exception when others then return new;
end $$;
create trigger t_tg after insert on bookings for each row execute function tg_notify();
-- insert into tg values(1,'BOT_TOKEN_YAHAN','CHAT_ID_YAHAN');
