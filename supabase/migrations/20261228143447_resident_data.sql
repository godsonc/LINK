-- Pathway session, bookings and in-app messages for signed-in residents.
-- Guests continue to use localStorage only.

create table if not exists public.resident_sessions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  reference text not null,
  service_id text not null,
  service_name text not null,
  organisation text not null,
  channel text not null,
  date text not null,
  time text not null default '',
  place text not null default '',
  full_name text not null default '',
  email text not null default '',
  phone text not null default '',
  contact_method text not null default 'email',
  notes text not null default '',
  access_needs text not null default '',
  status text not null,
  created_at timestamptz not null default now()
);

create index if not exists appointments_user_id_idx
  on public.appointments (user_id);

create table if not exists public.message_threads (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  sender text not null,
  preview text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists message_threads_user_id_idx
  on public.message_threads (user_id);

alter table public.resident_sessions enable row level security;
alter table public.appointments enable row level security;
alter table public.message_threads enable row level security;

create policy "resident_sessions_select_own"
on public.resident_sessions
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "resident_sessions_insert_own"
on public.resident_sessions
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "resident_sessions_update_own"
on public.resident_sessions
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "appointments_select_own"
on public.appointments
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "appointments_insert_own"
on public.appointments
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "appointments_update_own"
on public.appointments
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "appointments_delete_own"
on public.appointments
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "message_threads_select_own"
on public.message_threads
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "message_threads_insert_own"
on public.message_threads
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "message_threads_update_own"
on public.message_threads
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "message_threads_delete_own"
on public.message_threads
for delete
to authenticated
using ((select auth.uid()) = user_id);

revoke all on table public.resident_sessions from anon, authenticated;
revoke all on table public.appointments from anon, authenticated;
revoke all on table public.message_threads from anon, authenticated;

grant select, insert, update on table public.resident_sessions to authenticated;
grant select, insert, update, delete on table public.appointments to authenticated;
grant select, insert, update, delete on table public.message_threads to authenticated;
