-- Mitgliederzahl nicht mehr öffentlich abrufbar (Anas sieht sie in der Verwaltung)
revoke execute on function public.member_count() from public, anon, authenticated;
