-- Passwort zurücksetzen durch den Admin (ohne E-Mail-Dienst)
-- Anas setzt in der Verwaltung ein neues Passwort für ein Mitglied.
-- Beim nächsten Anmelden wird das Mitglied gebeten, es selbst zu ändern.
create or replace function public.admin_set_password(p_user uuid, p_password text)
returns void
language plpgsql security definer
set search_path = public, extensions
as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_password is null or char_length(p_password) < 8 or char_length(p_password) > 72 then
    raise exception 'password_length';
  end if;
  if exists (select 1 from public.admins where user_id = p_user) then
    raise exception 'not_for_admins';
  end if;
  update auth.users
     set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')),
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"temp_pw": true}'::jsonb,
         updated_at = now()
   where id = p_user;
  if not found then raise exception 'not_found'; end if;
  -- alte Anmeldungen auf anderen Geräten beenden
  delete from auth.sessions where user_id = p_user;
end $$;

revoke all on function public.admin_set_password(uuid, text) from public, anon;
grant execute on function public.admin_set_password(uuid, text) to authenticated;
