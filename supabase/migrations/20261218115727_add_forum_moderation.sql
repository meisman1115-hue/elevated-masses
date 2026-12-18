-- Already applied to the live Supabase project as migration version
-- 20261218115727 (name: add_forum_moderation).
--
-- Checked in so the repo matches the database. Do not run this again on that
-- project: supabase_migrations.schema_migrations already records this version.
-- supabase/schema.sql is the original accounts + forum schema and is left
-- intact; this file is the moderation delta on top of it.

-- add_forum_moderation: backwards-compatible moderation support for the Elevated Masses forum.

-- 1. Columns ---------------------------------------------------------------
alter table public.profiles
  add column if not exists is_banned boolean not null default false,
  add column if not exists ban_reason text,
  add column if not exists banned_at timestamptz,
  add column if not exists warning_count integer not null default 0;

alter table public.threads
  add column if not exists status text not null default 'published',
  add column if not exists moderation_note text,
  add column if not exists moderated_at timestamptz,
  add column if not exists reviewed_at timestamptz;

alter table public.replies
  add column if not exists status text not null default 'published',
  add column if not exists moderation_note text,
  add column if not exists moderated_at timestamptz,
  add column if not exists reviewed_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'threads_status_check' and conrelid = 'public.threads'::regclass) then
    alter table public.threads add constraint threads_status_check check (status in ('published', 'hidden', 'removed'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'replies_status_check' and conrelid = 'public.replies'::regclass) then
    alter table public.replies add constraint replies_status_check check (status in ('published', 'hidden', 'removed'));
  end if;
end $$;

-- 2. Reports table ---------------------------------------------------------
create table if not exists public.forum_reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('thread', 'reply')),
  target_id uuid not null,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason text not null check (char_length(trim(reason)) between 3 and 500),
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);
alter table public.forum_reports enable row level security;

-- 3. Helper: is the current user banned? (security invoker; profiles are publicly readable)
create or replace function public.forum_current_user_is_banned()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_banned = true
  );
$$;
revoke all on function public.forum_current_user_is_banned() from public;
grant execute on function public.forum_current_user_is_banned() to anon, authenticated, service_role;

-- 4. Guard triggers: API roles (anon/authenticated) cannot touch moderation fields.
create or replace function public.forum_guard_profile_moderation_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      if new.is_banned is distinct from false
         or new.ban_reason is not null
         or new.banned_at is not null
         or new.warning_count is distinct from 0 then
        raise exception 'Moderation fields on profiles can only be changed by moderators'
          using errcode = '42501';
      end if;
    elsif tg_op = 'UPDATE' then
      if new.is_banned is distinct from old.is_banned
         or new.ban_reason is distinct from old.ban_reason
         or new.banned_at is distinct from old.banned_at
         or new.warning_count is distinct from old.warning_count then
        raise exception 'Moderation fields on profiles can only be changed by moderators'
          using errcode = '42501';
      end if;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.forum_guard_profile_moderation_fields() from public;

drop trigger if exists profiles_guard_moderation_fields on public.profiles;
create trigger profiles_guard_moderation_fields
  before insert or update on public.profiles
  for each row execute function public.forum_guard_profile_moderation_fields();

create or replace function public.forum_guard_post_moderation_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      if new.status is distinct from 'published'
         or new.moderation_note is not null
         or new.moderated_at is not null
         or new.reviewed_at is not null then
        raise exception 'Moderation fields on posts can only be changed by moderators'
          using errcode = '42501';
      end if;
    elsif tg_op = 'UPDATE' then
      if new.status is distinct from old.status
         or new.moderation_note is distinct from old.moderation_note
         or new.moderated_at is distinct from old.moderated_at
         or new.reviewed_at is distinct from old.reviewed_at then
        raise exception 'Moderation fields on posts can only be changed by moderators'
          using errcode = '42501';
      end if;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.forum_guard_post_moderation_fields() from public;

drop trigger if exists threads_guard_moderation_fields on public.threads;
create trigger threads_guard_moderation_fields
  before insert or update on public.threads
  for each row execute function public.forum_guard_post_moderation_fields();

drop trigger if exists replies_guard_moderation_fields on public.replies;
create trigger replies_guard_moderation_fields
  before insert or update on public.replies
  for each row execute function public.forum_guard_post_moderation_fields();

-- 5. RLS policies ----------------------------------------------------------
-- profiles
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- threads
drop policy if exists "Threads are viewable by everyone" on public.threads;
create policy "Threads are viewable by everyone"
  on public.threads for select
  using (status = 'published');

drop policy if exists "Authenticated users can create threads" on public.threads;
create policy "Authenticated users can create threads"
  on public.threads for insert
  to authenticated
  with check (
    (select auth.uid()) = author_id
    and status = 'published'
    and not public.forum_current_user_is_banned()
  );

drop policy if exists "Authors can update their own threads" on public.threads;
create policy "Authors can update their own threads"
  on public.threads for update
  to authenticated
  using (
    (select auth.uid()) = author_id
    and status = 'published'
    and not public.forum_current_user_is_banned()
  )
  with check (
    (select auth.uid()) = author_id
    and status = 'published'
    and not public.forum_current_user_is_banned()
  );

-- replies
drop policy if exists "Replies are viewable by everyone" on public.replies;
create policy "Replies are viewable by everyone"
  on public.replies for select
  using (status = 'published');

drop policy if exists "Authenticated users can reply" on public.replies;
create policy "Authenticated users can reply"
  on public.replies for insert
  to authenticated
  with check (
    (select auth.uid()) = author_id
    and status = 'published'
    and not public.forum_current_user_is_banned()
  );

drop policy if exists "Authors can update their own replies" on public.replies;
create policy "Authors can update their own replies"
  on public.replies for update
  to authenticated
  using (
    (select auth.uid()) = author_id
    and status = 'published'
    and not public.forum_current_user_is_banned()
  )
  with check (
    (select auth.uid()) = author_id
    and status = 'published'
    and not public.forum_current_user_is_banned()
  );

-- forum_reports: users may file reports and see only their own; no anon access; no user update/delete.
revoke all on public.forum_reports from anon;
revoke update, delete, truncate on public.forum_reports from authenticated;

drop policy if exists "Users can report posts" on public.forum_reports;
create policy "Users can report posts"
  on public.forum_reports for insert
  to authenticated
  with check (
    (select auth.uid()) = reporter_id
    and status = 'open'
    and not public.forum_current_user_is_banned()
  );

drop policy if exists "Users can view their own reports" on public.forum_reports;
create policy "Users can view their own reports"
  on public.forum_reports for select
  to authenticated
  using ((select auth.uid()) = reporter_id);

-- 6. Indexes for moderation polling ----------------------------------------
create index if not exists threads_moderation_idx on public.threads (status, reviewed_at, created_at desc);
create index if not exists replies_moderation_idx on public.replies (status, reviewed_at, created_at desc);
create index if not exists forum_reports_status_idx on public.forum_reports (status, created_at desc);
create index if not exists forum_reports_reporter_id_idx on public.forum_reports (reporter_id);
