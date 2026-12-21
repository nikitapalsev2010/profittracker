-- Таблица авторизованных пользователей Profit Tracker.
-- Выполните этот SQL в Supabase: SQL Editor → New query → Run.

create table if not exists public.yandex_users (
  id uuid primary key default gen_random_uuid(),
  yandex_id text unique,
  login text not null,
  name text not null,
  email text,
  avatar text,
  sign_in_count integer not null default 1,
  last_sign_in_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.yandex_users enable row level security;

-- Функция записи входа: обходит RLS (security definer) и увеличивает счётчик.
create or replace function public.upsert_yandex_user(
  p_yandex_id text,
  p_login text,
  p_name text,
  p_email text,
  p_avatar text
) returns void
language sql
security definer
set search_path = public
as $$
  insert into public.yandex_users (yandex_id, login, name, email, avatar, last_sign_in_at)
  values (p_yandex_id, p_login, p_name, p_email, p_avatar, now())
  on conflict (yandex_id) do update set
    login = excluded.login,
    name = excluded.name,
    email = excluded.email,
    avatar = excluded.avatar,
    last_sign_in_at = now(),
    sign_in_count = public.yandex_users.sign_in_count + 1;
$$;

grant execute on function public.upsert_yandex_user(text, text, text, text, text) to anon;

-- Чтение списка для страницы «Пользователи» в приложении.
-- Внимание: политика открыта для анонимного ключа (anon). Если приложение
-- станет публичным, замените её на чтение через сервер с service_role.
drop policy if exists "Anyone can read yandex users" on public.yandex_users;
create policy "Anyone can read yandex users"
  on public.yandex_users for select
  to anon
  using (true);
