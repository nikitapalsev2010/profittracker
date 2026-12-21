-- Хранилище аватарок пользователей Profit Tracker.
-- Выполните в Supabase → SQL Editor → New query → Run.

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Публичное чтение аватарок (нужно для отображения img по URL).
drop policy if exists "Avatar public read" on storage.objects;
create policy "Avatar public read"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Запись/замена/удаление по публичному ключу (демо-режим).
-- Для публичного сервиса замените на серверную загрузку с service_role.
drop policy if exists "Avatar anon insert" on storage.objects;
create policy "Avatar anon insert"
  on storage.objects for insert to anon
  with check (bucket_id = 'avatars');

drop policy if exists "Avatar anon update" on storage.objects;
create policy "Avatar anon update"
  on storage.objects for update to anon
  using (bucket_id = 'avatars')
  with check (bucket_id = 'avatars');

drop policy if exists "Avatar anon delete" on storage.objects;
create policy "Avatar anon delete"
  on storage.objects for delete to anon
  using (bucket_id = 'avatars');
