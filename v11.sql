alter table bookings drop constraint if exists bookings_pay_type_check;
alter table bookings add constraint bookings_pay_type_check check(pay_type in('Daily','Monthly','Yearly'));
create or replace function set_amount() returns trigger language plpgsql set search_path=public as $$
declare s numeric:=extract(epoch from new.exit_at-new.entry_at);
begin
 select case new.pay_type when 'Daily' then daily*ceil(s/86400) when 'Monthly' then monthly*ceil(s/2592000) else monthly*12*ceil(s/31536000) end into new.amount from rates where category=new.category;
 new.status:='Pending'; new.note:=null; return new;
end $$;
drop policy if exists b5 on bookings; create policy b5 on bookings for insert to authenticated with check(my_role() is not null);
alter table notes add column if not exists amount numeric check(amount>0);
create table if not exists attendance(mobile text, day date, present boolean not null, primary key(mobile,day));
alter table attendance enable row level security;
drop policy if exists h1 on attendance; create policy h1 on attendance for select to authenticated using(my_role() is not null or exists(select 1 from bookings b where b.mobile=attendance.mobile and b.user_id=auth.uid()));
drop policy if exists h2 on attendance; create policy h2 on attendance for all to authenticated using(my_role() is not null) with check(my_role() is not null);
grant select, insert, update, delete on attendance to authenticated;
create or replace function all_profiles() returns table(user_id uuid,email text,data jsonb) language sql security definer set search_path=public as
$$ select id, email::text, raw_user_meta_data from auth.users where public.my_role() is not null $$;
revoke execute on function all_profiles() from public, anon; grant execute on function all_profiles() to authenticated;
