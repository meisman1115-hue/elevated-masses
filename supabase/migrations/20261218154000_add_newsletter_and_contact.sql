-- Already applied to the live Supabase project as migration version
-- 20261218153910 (name: add_newsletter_and_contact).
--
-- Checked in so the repo matches the database. Do not run this again on that
-- project: supabase_migrations.schema_migrations already records version
-- 20261218153910. This file documents that applied migration (tables, indexes,
-- and insert-only RLS). supabase/schema.sql is the original accounts + forum
-- schema and is left intact.
--
-- Visitors may INSERT only. There is no SELECT, UPDATE, or DELETE policy, so
-- newsletter emails and contact messages stay private. Client inserts must
-- not request the new row back (no RETURNING / .select() after insert).

-- ---------------------------------------------------------------------------
-- Newsletter subscribers
-- ---------------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status text not null default 'active',
  source text not null default 'footer',
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  constraint newsletter_subscribers_email_check check (
    char_length(trim(email)) between 5 and 254
    and position('@' in email) > 1
  ),
  constraint newsletter_subscribers_status_check check (
    status in ('active', 'unsubscribed')
  ),
  constraint newsletter_subscribers_source_check check (
    char_length(trim(source)) between 1 and 60
  )
);

alter table public.newsletter_subscribers enable row level security;

-- Case-insensitive uniqueness on the stored address.
create unique index if not exists newsletter_subscribers_email_lower_idx
  on public.newsletter_subscribers (lower(trim(email)));

create index if not exists newsletter_subscribers_status_idx
  on public.newsletter_subscribers (status, subscribed_at desc);

drop policy if exists "Anyone can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (status = 'active' and unsubscribed_at is null);

-- ---------------------------------------------------------------------------
-- Contact messages
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null default 'General question',
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  constraint contact_messages_name_check check (
    char_length(trim(name)) between 1 and 120
  ),
  constraint contact_messages_email_check check (
    char_length(trim(email)) between 5 and 254
    and position('@' in email) > 1
  ),
  constraint contact_messages_topic_check check (
    char_length(trim(topic)) between 1 and 100
  ),
  constraint contact_messages_message_check check (
    char_length(trim(message)) between 3 and 5000
  ),
  constraint contact_messages_status_check check (
    status in ('new', 'read', 'replied', 'archived')
  )
);

alter table public.contact_messages enable row level security;

create index if not exists contact_messages_status_created_idx
  on public.contact_messages (status, created_at desc);

drop policy if exists "Anyone can submit a contact message" on public.contact_messages;
create policy "Anyone can submit a contact message"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (status = 'new');

-- Data API exposure. The live project also has Supabase's default table
-- privileges for anon, authenticated, and service_role. RLS is what keeps
-- rows private: public roles have no policy except INSERT. These grants are
-- the minimum a project needs when new tables are not auto-exposed.
grant insert on table public.newsletter_subscribers to anon, authenticated;
grant insert on table public.contact_messages to anon, authenticated;
grant select, insert, update, delete on table public.newsletter_subscribers to service_role;
grant select, insert, update, delete on table public.contact_messages to service_role;
