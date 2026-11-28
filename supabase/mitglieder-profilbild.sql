-- =====================================================================
--  ANAS CUTZ – Profilbilder & Mitglieder-Übersicht
--  In Supabase: SQL Editor -> "New query" -> alles einfügen -> "Run"
--  Nur EINMAL ausführen.
-- =====================================================================

-- Version des Profilbilds (leer = kein Bild). Das Bild selbst liegt im Speicher "avatars".
alter table public.profiles add column avatar_v bigint;
grant update (name, phone, avatar_v) on public.profiles to authenticated;

-- Speicherplatz für Profilbilder (max. 2 MB, nur Bilder)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Jeder darf nur sein eigenes Bild hochladen, ändern und löschen
create policy "avatar lesen eigenes" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar ändern" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Dein Name und Bild für die Startseite und den Chat (öffentlich, nur diese zwei Angaben)
create function public.owner_profile() returns table (id uuid, name text, avatar_v bigint)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.avatar_v
    from public.admins a join public.profiles p on p.id = a.user_id
   order by p.created_at limit 1;
$$;
grant execute on function public.owner_profile() to anon, authenticated;
