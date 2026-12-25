-- Harden the responsive announcement-media table.
-- Uploaded URLs must point to this project's public site-media bucket only.
alter table public.announcement_media
  drop constraint if exists announcement_media_desktop_url_https_check,
  drop constraint if exists announcement_media_mobile_url_https_check;

alter table public.announcement_media
  add constraint announcement_media_desktop_url_https_check
  check (
    desktop_url is null or
    desktop_url ~ '^https://ynbtegberxjesxvjevoi\.supabase\.co/storage/v1/object/public/site-media/[A-Za-z0-9._-]+$'
  ),
  add constraint announcement_media_mobile_url_https_check
  check (
    mobile_url is null or
    mobile_url ~ '^https://ynbtegberxjesxvjevoi\.supabase\.co/storage/v1/object/public/site-media/[A-Za-z0-9._-]+$'
  );

create or replace function public.touch_announcement_media_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.touch_announcement_media_updated_at() from public, anon, authenticated;

drop trigger if exists announcement_media_touch_updated_at on public.announcement_media;
create trigger announcement_media_touch_updated_at
before update on public.announcement_media
for each row execute function public.touch_announcement_media_updated_at();
