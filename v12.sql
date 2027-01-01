-- v11.sql ke BAAD Run karein (dobara chalana safe hai)
alter table bookings alter column user_id drop not null;
alter table bookings add column if not exists left_at timestamptz;
create table if not exists customers(mobile text primary key check(mobile~'^[0-9]{10}$'), name text not null check(length(name) between 2 and 60), created_at timestamptz default now());
alter table customers enable row level security;
drop policy if exists c1 on customers; create policy c1 on customers for select to authenticated using(my_role() is not null);
drop policy if exists c2 on customers; create policy c2 on customers for all to authenticated using(my_role() in('owner','admin')) with check(my_role() in('owner','admin'));
grant select, insert, update, delete on customers to authenticated;
create table if not exists broadcasts(id bigint generated always as identity primary key, message text not null check(length(message) between 1 and 300), created_at timestamptz default now());
alter table broadcasts enable row level security;
drop policy if exists bc1 on broadcasts; create policy bc1 on broadcasts for select to anon, authenticated using(true);
drop policy if exists bc2 on broadcasts; create policy bc2 on broadcasts for all to authenticated using(my_role() in('owner','admin')) with check(my_role() in('owner','admin'));
grant select on broadcasts to anon;
grant select, insert, update, delete on broadcasts to authenticated;
create or replace function parked_now() returns bigint language sql security definer set search_path=public as $$ select count(*) from bookings where status='Verified' and left_at is null and now()>=entry_at $$;
