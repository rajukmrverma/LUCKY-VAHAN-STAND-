create table if not exists notes(id bigint generated always as identity primary key, user_id uuid not null references auth.users on delete cascade, message text not null check(length(message) between 1 and 500), created_at timestamptz default now());
alter table notes enable row level security;
drop policy if exists n1 on notes; create policy n1 on notes for select to authenticated using(user_id=auth.uid() or my_role() is not null);
drop policy if exists n2 on notes; create policy n2 on notes for all to authenticated using(my_role() is not null) with check(my_role() is not null);
grant select, insert, update, delete on notes to authenticated;
