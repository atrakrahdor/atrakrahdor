-- Atrak V54: separate announcement artwork for mobile and desktop.
-- Public visitors can read the five image assignments; only site admins can write.
create table if not exists public.announcement_media (
  slot smallint primary key check (slot between 1 and 5),
  desktop_url text null check (desktop_url is null or char_length(desktop_url) <= 2048),
  mobile_url text null check (mobile_url is null or char_length(mobile_url) <= 2048),
  updated_at timestamptz not null default now()
);

alter table public.announcement_media enable row level security;
revoke all on table public.announcement_media from public;
grant select on table public.announcement_media to anon, authenticated;
grant insert, update on table public.announcement_media to authenticated;

drop policy if exists announcement_media_public_read on public.announcement_media;
create policy announcement_media_public_read
  on public.announcement_media for select to anon, authenticated
  using (true);

drop policy if exists announcement_media_admin_insert on public.announcement_media;
create policy announcement_media_admin_insert
  on public.announcement_media for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists announcement_media_admin_update on public.announcement_media;
create policy announcement_media_admin_update
  on public.announcement_media for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

insert into public.announcement_media (slot)
values (1), (2), (3), (4), (5)
on conflict (slot) do nothing;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'announcement_media'
     ) then
    execute 'alter publication supabase_realtime add table public.announcement_media';
  end if;
end
$$;
