-- =====================================================================
--  ANAS CUTZ – Mitgliederzahl öffentlich anzeigen (nur die Zahl, keine Namen)
--  In Supabase: SQL Editor -> "New query" -> alles einfügen -> "Run"
-- =====================================================================

create or replace function public.member_count() returns bigint
language sql stable security definer set search_path = public as $$
  select count(*) from public.profiles p
   where not exists (select 1 from public.admins a where a.user_id = p.id);
$$;
grant execute on function public.member_count() to anon, authenticated;
