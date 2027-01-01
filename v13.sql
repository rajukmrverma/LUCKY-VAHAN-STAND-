-- v12.sql ke BAAD Run karein (ek baar; dobara chalana safe hai)
update storage.buckets set file_size_limit=52428800, allowed_mime_types=array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'] where id='gallery';
create table if not exists profile_edits(user_id uuid primary key references auth.users on delete cascade, name text check(length(name)<=60), age text check(length(age)<=3), place text check(length(place)<=60), work text check(length(work)<=60), photo text, updated_at timestamptz default now());
alter table profile_edits enable row level security;
drop policy if exists pe1 on profile_edits; create policy pe1 on profile_edits for select to authenticated using(user_id=auth.uid() or my_role() is not null);
drop policy if exists pe2 on profile_edits; create policy pe2 on profile_edits for insert to authenticated with check(user_id=auth.uid() or my_role() in('owner','admin'));
drop policy if exists pe3 on profile_edits; create policy pe3 on profile_edits for update to authenticated using(user_id=auth.uid() or my_role() in('owner','admin')) with check(user_id=auth.uid() or my_role() in('owner','admin'));
grant select, insert, update on profile_edits to authenticated;
alter table customers add column if not exists age text;
alter table customers add column if not exists place text;
alter table customers add column if not exists work text;
alter table customers add column if not exists photo text;
