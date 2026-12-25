-- Keep the previous V54 client working until the updated frontend is deployed.
-- The dedicated public.site_news row remains authoritative for the repaired client.
update public.site_state s
set data = jsonb_set(
  s.data,
  '{news}',
  to_jsonb((select n.items::text from public.site_news n where n.id = 'main')),
  true
)
where s.id = 'main'
  and exists (select 1 from public.site_news n where n.id = 'main');
