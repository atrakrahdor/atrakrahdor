create table if not exists public.site_text_edits (
  id text primary key check (id = 'main'),
  edits jsonb not null default '{}'::jsonb check (jsonb_typeof(edits) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.site_text_edits enable row level security;
revoke all on table public.site_text_edits from public;
grant select on table public.site_text_edits to anon, authenticated;
grant insert, update on table public.site_text_edits to authenticated;

drop policy if exists site_text_edits_public_read on public.site_text_edits;
create policy site_text_edits_public_read on public.site_text_edits
for select to anon, authenticated using (id = 'main');

drop policy if exists site_text_edits_admin_insert on public.site_text_edits;
create policy site_text_edits_admin_insert on public.site_text_edits
for insert to authenticated
with check (id = 'main' and exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists site_text_edits_admin_update on public.site_text_edits;
create policy site_text_edits_admin_update on public.site_text_edits
for update to authenticated
using (id = 'main' and exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
with check (id = 'main' and exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

create or replace function public.touch_site_text_edits_updated_at()
returns trigger language plpgsql set search_path = pg_catalog as $$
begin new.updated_at := pg_catalog.now(); return new; end;
$$;
revoke all on function public.touch_site_text_edits_updated_at() from public, anon, authenticated;
drop trigger if exists site_text_edits_touch_updated_at on public.site_text_edits;
create trigger site_text_edits_touch_updated_at before update on public.site_text_edits
for each row execute function public.touch_site_text_edits_updated_at();

insert into public.site_text_edits (id, edits, updated_at)
select 'main', case
  when jsonb_typeof(data->'edits') = 'string' then coalesce((data->>'edits')::jsonb, '{}'::jsonb)
  when jsonb_typeof(data->'edits') = 'object' then data->'edits'
  else '{}'::jsonb end,
  now()
from public.site_state where id = 'main'
on conflict (id) do nothing;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
       and schemaname = 'public' and tablename = 'site_text_edits') then
    execute 'alter publication supabase_realtime add table public.site_text_edits';
  end if;
end $$;
