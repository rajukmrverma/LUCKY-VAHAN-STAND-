-- Supabase > SQL Editor me poora paste karke ek baar Run karein
create table admins(email text primary key, role text not null check(role in('owner','admin','moderator')), created_at timestamptz default now());
create table rates(category text primary key, daily numeric not null check(daily>0), monthly numeric not null check(monthly>0));
insert into rates values('Cars',100,2000),('Bikes',30,600),('Cycles',10,200),('Trucks',300,6000),('Tractors',200,4000),('E-Rickshaw',60,1200),('Pick-ups',150,3000);
create table bookings(
 id bigint generated always as identity primary key,
 user_id uuid not null default auth.uid() references auth.users,
 name text not null check(length(name) between 2 and 60),
 mobile text not null check(mobile~'^[0-9]{10}$'),
 category text not null references rates,
 vehicle_no text not null check(vehicle_no~'^[A-Z0-9]{6,12}$'),
 entry_at timestamptz not null, exit_at timestamptz not null check(exit_at>entry_at),
 pay_type text not null check(pay_type in('Daily','Monthly')),
 amount numeric not null check(amount>0),
 utr text check(length(utr)<=40), vehicle_photo text, proof text,
 status text not null default 'Pending' check(status in('Pending','Verified','Rejected','Completed')),
 note text, created_at timestamptz default now());

create function my_role() returns text language sql security definer set search_path=public stable as
$$ select role from admins where lower(email)=lower(auth.jwt()->>'email') $$;

-- amount server par banta hai, user badal nahi sakta
create function set_amount() returns trigger language plpgsql set search_path=public as $$
begin
 select case when new.pay_type='Daily' then daily*ceil(extract(epoch from new.exit_at-new.entry_at)/86400)
 else monthly*ceil(extract(epoch from new.exit_at-new.entry_at)/2592000) end
 into new.amount from rates where category=new.category;
 new.status:='Pending'; new.note:=null; return new;
end $$;
create trigger t_amount before insert on bookings for each row execute function set_amount();

alter table admins enable row level security;
alter table rates enable row level security;
alter table bookings enable row level security;
create policy a1 on admins for select using(my_role()='owner');
create policy a2 on admins for all using(my_role()='owner') with check(my_role()='owner');
create policy r1 on rates for select to authenticated using(true);
create policy r2 on rates for update using(my_role() in('owner','admin'));
create policy b1 on bookings for select using(user_id=auth.uid() or my_role() is not null);
create policy b2 on bookings for insert with check(user_id=auth.uid());
create policy b3 on bookings for update using(my_role() is not null);
create policy b4 on bookings for delete using(my_role() in('owner','admin'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
select b,b,false,5242880,array['image/jpeg','image/png','image/webp'] from unnest(array['vehicle-photos','payment-proofs']) b;
create policy s1 on storage.objects for insert to authenticated with check(bucket_id in('vehicle-photos','payment-proofs') and (storage.foldername(name))[1]=auth.uid()::text);
create policy s2 on storage.objects for select to authenticated using(bucket_id in('vehicle-photos','payment-proofs') and ((storage.foldername(name))[1]=auth.uid()::text or public.my_role() is not null));

-- Apni Gmail daal kar -- hata dein
-- insert into admins(email,role) values('OWNER_GMAIL_HERE','owner');
-- insert into admins(email,role) values('MANOJ_GMAIL_HERE','admin');

create function add_proof(bid bigint,u text,p text) returns void language sql security definer set search_path=public as
$$ update bookings set utr=u, proof=coalesce(p,proof) where id=bid and user_id=auth.uid() and status='Pending' $$;
