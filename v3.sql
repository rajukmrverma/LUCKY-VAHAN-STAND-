-- v2.sql ke BAAD Run karein (dobara Run karna safe hai)
alter table feedback add column if not exists photo text check(photo like 'https://%.supabase.co/%');
drop policy if exists r0 on rates; create policy r0 on rates for select to anon using(true);
drop policy if exists r3 on rates; create policy r3 on rates for insert to authenticated with check(my_role() in('owner','admin'));
drop policy if exists f0 on feedback; create policy f0 on feedback for select to anon using(true);
grant usage on schema public to anon, authenticated;
grant select on rates, feedback, settings, gallery to anon, authenticated;
grant insert, update on rates to authenticated;
grant insert, delete on feedback, gallery to authenticated;
grant update on settings to authenticated;
grant select, insert, update, delete on bookings, admins to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('feedback','feedback',true,5242880,array['image/jpeg','image/png','image/webp']),
('media','media',true,10485760,array['audio/mpeg']) on conflict do nothing;
drop policy if exists s4 on storage.objects; create policy s4 on storage.objects for insert to authenticated with check(bucket_id='feedback' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists s5 on storage.objects; create policy s5 on storage.objects for insert to authenticated with check(bucket_id='media' and public.my_role() in('owner','admin'));
