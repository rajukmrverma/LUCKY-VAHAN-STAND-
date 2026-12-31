create table if not exists admins(email text primary key, role text not null check(role in('owner','admin','moderator')), created_at timestamptz default now());
create table if not exists rates(category text primary key, daily numeric not null check(daily>0), monthly numeric not null check(monthly>0));
insert into rates values('Cars',100,2000),('Bikes',30,600),('Cycles',10,200),('Trucks',300,6000),('Tractors',200,4000),('E-Rickshaw',60,1200),('Pick-ups',150,3000) on conflict do nothing;
create table if not exists bookings(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users, name text not null check(length(name) between 2 and 60), mobile text not null check(mobile~'^[0-9]{10}$'), category text not null references rates, vehicle_no text not null check(vehicle_no~'^[A-Z0-9]{6,12}$'), entry_at timestamptz not null, exit_at timestamptz not null check(exit_at>entry_at), pay_type text not null check(pay_type in('Daily','Monthly')), amount numeric not null check(amount>0), utr text check(length(utr)<=40), vehicle_photo text, proof text, status text not null default 'Pending' check(status in('Pending','Verified','Rejected','Completed')), note text, created_at timestamptz default now());
create table if not exists settings(id int primary key check(id=1), data jsonb not null);
insert into settings values(1,'{"upi":"satishkeybot@naviaxis","notice":"Lucky Vahan Stand me aapka swagat hai","features":"","security":"","links":[]}') on conflict do nothing;
create table if not exists gallery(id bigint generated always as identity primary key, url text not null, caption text);
create table if not exists feedback(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users, name text not null check(length(name) between 2 and 40), message text not null check(length(message) between 2 and 300), stars int not null check(stars between 1 and 5), created_at timestamptz default now());
alter table feedback add column if not exists photo text check(photo like 'https://%.supabase.co/%');

create or replace function my_role() returns text language sql security definer set search_path=public stable as $$ select role from admins where lower(email)=lower(auth.jwt()->>'email') $$;
create or replace function set_amount() returns trigger language plpgsql set search_path=public as $$
begin
 select case when new.pay_type='Daily' then daily*ceil(extract(epoch from new.exit_at-new.entry_at)/86400) else monthly*ceil(extract(epoch from new.exit_at-new.entry_at)/2592000) end into new.amount from rates where category=new.category;
 new.status:='Pending'; new.note:=null; return new;
end $$;
drop trigger if exists t_amount on bookings;
create trigger t_amount before insert on bookings for each row execute function set_amount();
create or replace function add_proof(bid bigint,u text,p text) returns void language sql security definer set search_path=public as $$ update bookings set utr=u, proof=coalesce(p,proof) where id=bid and user_id=auth.uid() and status='Pending' $$;
create or replace function parked_now() returns bigint language sql security definer set search_path=public as $$ select count(*) from bookings where status='Verified' and now() between entry_at and exit_at $$;

alter table admins enable row level security;
alter table rates enable row level security;
alter table bookings enable row level security;
alter table settings enable row level security;
alter table gallery enable row level security;
alter table feedback enable row level security;

drop policy if exists a1 on admins;
drop policy if exists a2 on admins; create policy a2 on admins for all using(my_role()='owner') with check(my_role()='owner');
drop policy if exists r0 on rates; drop policy if exists r1 on rates; create policy r1 on rates for select using(true);
drop policy if exists r2 on rates; create policy r2 on rates for update using(my_role() in('owner','admin'));
drop policy if exists r3 on rates; create policy r3 on rates for insert with check(my_role() in('owner','admin'));
drop policy if exists b1 on bookings; create policy b1 on bookings for select using(user_id=auth.uid() or my_role() is not null);
drop policy if exists b2 on bookings; create policy b2 on bookings for insert with check(user_id=auth.uid());
drop policy if exists b3 on bookings; create policy b3 on bookings for update using(my_role() is not null);
drop policy if exists b4 on bookings; create policy b4 on bookings for delete using(my_role() in('owner','admin'));
drop policy if exists st1 on settings; create policy st1 on settings for select using(true);
drop policy if exists st2 on settings; create policy st2 on settings for update using(my_role() in('owner','admin'));
drop policy if exists g1 on gallery; create policy g1 on gallery for select using(true);
drop policy if exists g2 on gallery; create policy g2 on gallery for all to authenticated using(my_role() in('owner','admin')) with check(my_role() in('owner','admin'));
drop policy if exists f0 on feedback; drop policy if exists f1 on feedback; create policy f1 on feedback for select using(true);
drop policy if exists f2 on feedback; create policy f2 on feedback for insert to authenticated with check(user_id=auth.uid());
drop policy if exists f3 on feedback; create policy f3 on feedback for delete using(my_role() is not null);

grant usage on schema public to anon, authenticated;
grant select on rates, settings, gallery, feedback to anon, authenticated;
grant insert, update on rates to authenticated;
grant update on settings to authenticated;
grant insert, delete on gallery, feedback to authenticated;
grant select, insert, update, delete on admins, bookings to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
select b,b,b in('gallery','feedback'),5242880,array['image/jpeg','image/png','image/webp'] from unnest(array['vehicle-photos','payment-proofs','gallery','feedback']) b on conflict do nothing;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('media','media',true,10485760,array['audio/mpeg']) on conflict do nothing;
drop policy if exists s1 on storage.objects; create policy s1 on storage.objects for insert to authenticated with check(bucket_id in('vehicle-photos','payment-proofs','feedback') and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists s2 on storage.objects; create policy s2 on storage.objects for select to authenticated using(bucket_id in('vehicle-photos','payment-proofs') and ((storage.foldername(name))[1]=auth.uid()::text or public.my_role() is not null));
drop policy if exists s3 on storage.objects; create policy s3 on storage.objects for insert to authenticated with check(bucket_id in('gallery','media') and public.my_role() in('owner','admin'));
