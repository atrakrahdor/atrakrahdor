create table if not exists public.site_news (
  id text primary key check (id = 'main'),
  items jsonb not null default '[]'::jsonb
    check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 100),
  updated_at timestamptz not null default now()
);

alter table public.site_news enable row level security;
revoke all on table public.site_news from public;
grant select on table public.site_news to anon, authenticated;
grant insert, update on table public.site_news to authenticated;

drop policy if exists site_news_public_read on public.site_news;
create policy site_news_public_read on public.site_news
  for select to anon, authenticated using (id = 'main');

drop policy if exists site_news_admin_insert on public.site_news;
create policy site_news_admin_insert on public.site_news
  for insert to authenticated
  with check (id = 'main' and exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  ));

drop policy if exists site_news_admin_update on public.site_news;
create policy site_news_admin_update on public.site_news
  for update to authenticated
  using (id = 'main' and exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  ))
  with check (id = 'main' and exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  ));

create or replace function public.touch_site_news_updated_at()
returns trigger language plpgsql set search_path = pg_catalog as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.touch_site_news_updated_at() from public, anon, authenticated;

drop trigger if exists site_news_touch_updated_at on public.site_news;
create trigger site_news_touch_updated_at
before update on public.site_news
for each row execute function public.touch_site_news_updated_at();

insert into public.site_news (id, items, updated_at)
select 'main',
  case
    when jsonb_typeof(data->'news') = 'string' then coalesce((data->>'news')::jsonb, '[]'::jsonb)
    when jsonb_typeof(data->'news') = 'array' then data->'news'
    else '[]'::jsonb
  end,
  now()
from public.site_state
where id = 'main'
on conflict (id) do nothing;

-- Keep the main shared state row lean; site_news is now the source of truth.
update public.site_state
set data = jsonb_set(data, '{news}', to_jsonb('[]'::text), true)
where id = 'main' and data ? 'news';

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'site_news'
     ) then
    execute 'alter publication supabase_realtime add table public.site_news';
  end if;
end
$$;
