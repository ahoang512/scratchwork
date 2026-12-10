-- Scratchwork: accounts, practice results and saved work
-- Run this once in the Supabase SQL editor (Dashboard > SQL Editor > New query).
-- Safe to read top to bottom: tables first, then the privacy rules (row level security).

-- ---------------------------------------------------------------------------
-- Settings that must stay private (not exposed through the public API)
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
create table if not exists private.settings (key text primary key, value text not null);
revoke all on private.settings from public;

-- ---------------------------------------------------------------------------
-- Profiles: one row per signed-in person
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  role         text not null check (role in ('student', 'tutor')),
  display_name text not null check (char_length(display_name) between 1 and 80),
  tutor_id     uuid references public.profiles (id) on delete set null,
  invite_code  text unique,
  created_at   timestamptz not null default now(),
  constraint only_tutors_have_codes check ((role = 'tutor') = (invite_code is not null)),
  constraint only_students_have_tutors check (role = 'student' or tutor_id is null)
);
create index if not exists profiles_tutor_idx on public.profiles (tutor_id);

-- ---------------------------------------------------------------------------
-- Practice attempts: one row each time a student presses Check
-- ---------------------------------------------------------------------------
create table if not exists public.attempts (
  id         bigint generated always as identity primary key,
  student_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  topic      text not null check (char_length(topic) between 1 and 60),
  tool       text not null check (char_length(tool) between 1 and 60),
  correct    boolean not null,
  detail     jsonb not null default '{}'::jsonb check (pg_column_size(detail) < 8192),
  created_at timestamptz not null default now()
);
create index if not exists attempts_student_time_idx on public.attempts (student_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Saved work: the latest state of each tool, per student
-- ---------------------------------------------------------------------------
create table if not exists public.saved_work (
  student_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  key        text not null check (char_length(key) between 1 and 40),
  data       jsonb not null check (pg_column_size(data) < 300000),
  updated_at timestamptz not null default now(),
  primary key (student_id, key)
);

-- ---------------------------------------------------------------------------
-- Helper functions (security definer so the privacy rules can ask questions
-- about other rows without looping back through those same rules)
-- ---------------------------------------------------------------------------
create or replace function public.my_tutor_id() returns uuid
language sql stable security definer set search_path = public as
$$ select tutor_id from public.profiles where id = auth.uid() $$;

create or replace function public.is_my_student(student uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = student and tutor_id = auth.uid()) $$;

-- ---------------------------------------------------------------------------
-- Creating a profile when someone signs up
--   Students: optional tutor invite code.
--   Tutors:   need the tutor key stored in private.settings (set it yourself, see SETUP.md).
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public, private as
$$
declare
  meta   jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  r      text  := coalesce(nullif(meta ->> 'role', ''), 'student');
  nm     text  := nullif(trim(coalesce(meta ->> 'display_name', '')), '');
  code   text  := upper(trim(coalesce(meta ->> 'invite_code', '')));
  tkey   text  := coalesce(meta ->> 'tutor_key', '');
  want   text;
  t      uuid;
begin
  if r not in ('student', 'tutor') then r := 'student'; end if;
  if nm is null then nm := split_part(coalesce(new.email, 'student'), '@', 1); end if;
  nm := left(nm, 80);

  if r = 'tutor' then
    select value into want from private.settings where key = 'tutor_signup_key';
    if want is null or want = '' or tkey <> want then
      raise exception 'Tutor accounts need a tutor key from the site owner.';
    end if;
  elsif code <> '' then
    select id into t from public.profiles where invite_code = code and role = 'tutor';
    if t is null then raise exception 'That tutor code was not found. Check it and try again.'; end if;
  end if;

  insert into public.profiles (id, role, display_name, tutor_id, invite_code)
  values (new.id, r, nm, t,
          case when r = 'tutor' then upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)) end);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Linking and unlinking. Students are always in control of who can see their work.
-- ---------------------------------------------------------------------------
create or replace function public.link_to_tutor(code text) returns void
language plpgsql security definer set search_path = public as
$$
declare t uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'student') then
    raise exception 'Only student accounts can join a tutor.';
  end if;
  select id into t from public.profiles where invite_code = upper(trim(code)) and role = 'tutor';
  if t is null then raise exception 'That tutor code was not found. Check it and try again.'; end if;
  update public.profiles set tutor_id = t where id = auth.uid();
end;
$$;

create or replace function public.unlink_tutor() returns void
language sql security definer set search_path = public as
$$ update public.profiles set tutor_id = null where id = auth.uid() and role = 'student' $$;

-- Lets a person erase their own practice history and saved work.
create or replace function public.delete_my_data() returns void
language sql security definer set search_path = public as
$$
  delete from public.attempts   where student_id = auth.uid();
  delete from public.saved_work where student_id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Guards: keep saved_work timestamps honest and stop runaway logging
-- ---------------------------------------------------------------------------
create or replace function public.touch_saved_work() returns trigger
language plpgsql as $$ begin new.updated_at := now(); return new; end; $$;
drop trigger if exists saved_work_touch on public.saved_work;
create trigger saved_work_touch before update on public.saved_work
  for each row execute function public.touch_saved_work();

create or replace function public.limit_attempts() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  if (select count(*) from public.attempts
       where student_id = new.student_id and created_at > now() - interval '1 day') >= 1500 then
    raise exception 'Too many practice results saved today.';
  end if;
  return new;
end;
$$;
drop trigger if exists attempts_limit on public.attempts;
create trigger attempts_limit before insert on public.attempts
  for each row execute function public.limit_attempts();

-- ---------------------------------------------------------------------------
-- Tutor overview: one row per linked student (the row level rules below do the filtering)
-- ---------------------------------------------------------------------------
create or replace function public.tutor_overview()
returns table (student_id uuid, display_name text, attempts_total bigint, correct_total bigint,
               attempts_7d bigint, correct_7d bigint, last_active timestamptz)
language sql stable security invoker set search_path = public as
$$
  select p.id, p.display_name,
         count(a.id), count(a.id) filter (where a.correct),
         count(a.id) filter (where a.created_at > now() - interval '7 days'),
         count(a.id) filter (where a.correct and a.created_at > now() - interval '7 days'),
         max(a.created_at)
    from public.profiles p
    left join public.attempts a on a.student_id = p.id
   where p.tutor_id = auth.uid()
   group by p.id, p.display_name
   order by max(a.created_at) desc nulls last, p.display_name
$$;

-- ---------------------------------------------------------------------------
-- Privacy rules (row level security)
--   Students see and change only their own rows.
--   A tutor can READ the rows of students who joined with that tutor's code. Never write.
--   Anyone not signed in sees nothing.
-- ---------------------------------------------------------------------------
alter table public.profiles   enable row level security;
alter table public.attempts   enable row level security;
alter table public.saved_work enable row level security;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or tutor_id = auth.uid() or id = public.my_tutor_id());

drop policy if exists profiles_rename on public.profiles;
create policy profiles_rename on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists attempts_read on public.attempts;
create policy attempts_read on public.attempts for select to authenticated
  using (student_id = auth.uid() or public.is_my_student(student_id));

drop policy if exists attempts_add on public.attempts;
create policy attempts_add on public.attempts for insert to authenticated
  with check (student_id = auth.uid());

drop policy if exists work_read on public.saved_work;
create policy work_read on public.saved_work for select to authenticated
  using (student_id = auth.uid() or public.is_my_student(student_id));

drop policy if exists work_add on public.saved_work;
create policy work_add on public.saved_work for insert to authenticated
  with check (student_id = auth.uid());

drop policy if exists work_change on public.saved_work;
create policy work_change on public.saved_work for update to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());

drop policy if exists work_remove on public.saved_work;
create policy work_remove on public.saved_work for delete to authenticated
  using (student_id = auth.uid());

-- Table permissions: nothing for signed-out visitors; only what each table needs for signed-in users.
revoke all on public.profiles, public.attempts, public.saved_work from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;   -- role and tutor can't be changed this way
grant select, insert on public.attempts to authenticated;           -- results are append-only
grant select, insert, update, delete on public.saved_work to authenticated;

revoke all on function public.link_to_tutor(text), public.unlink_tutor(), public.delete_my_data(), public.tutor_overview() from public, anon;
grant execute on function public.link_to_tutor(text), public.unlink_tutor(), public.delete_my_data(), public.tutor_overview() to authenticated;
revoke all on function public.my_tutor_id(), public.is_my_student(uuid) from public, anon;
grant execute on function public.my_tutor_id(), public.is_my_student(uuid) to authenticated;

-- Lets the sign-up form tell a student right away if their tutor code is mistyped.
-- Returns only true or false, so it reveals nothing about the tutor.
create or replace function public.invite_code_exists(code text) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where invite_code = upper(trim(code)) and role = 'tutor') $$;
revoke all on function public.invite_code_exists(text) from public;
grant execute on function public.invite_code_exists(text) to anon, authenticated;
