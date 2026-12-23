-- VITRA initial profile schema. Apply with Supabase CLI or SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length check (char_length(display_name) <= 80)
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_profile_updated_at();

grant select, insert, update on public.profiles to authenticated;

create table if not exists public.activity_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_kind text not null,
  started_at timestamptz not null default now(),
  duration_seconds integer not null check (duration_seconds >= 0),
  distance_km numeric(9,3) not null default 0 check (distance_km >= 0),
  note text not null default '',
  created_at timestamptz not null default now(),
  constraint activity_kind_length check (char_length(activity_kind) between 1 and 40),
  constraint activity_note_length check (char_length(note) <= 1000)
);

create index if not exists activity_sessions_user_started_idx
  on public.activity_sessions (user_id, started_at desc);

alter table public.activity_sessions enable row level security;

create policy "activity_sessions_select_own"
  on public.activity_sessions for select
  to authenticated using (auth.uid() = user_id);

create policy "activity_sessions_insert_own"
  on public.activity_sessions for insert
  to authenticated with check (auth.uid() = user_id);

create policy "activity_sessions_delete_own"
  on public.activity_sessions for delete
  to authenticated using (auth.uid() = user_id);

grant select, insert, delete on public.activity_sessions to authenticated;
