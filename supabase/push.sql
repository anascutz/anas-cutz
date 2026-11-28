-- =====================================================================
--  ANAS CUTZ – Push-Benachrichtigungen
--  __PROJECT_URL__ wird beim Einrichten durch die Supabase-Adresse ersetzt.
--  Der geheime Schlüssel "push_hook_secret" liegt im Supabase Vault.
-- =====================================================================

create extension if not exists pg_net;

-- Welche Geräte Benachrichtigungen bekommen
create table if not exists public.push_subscriptions (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  endpoint   text not null unique check (endpoint ~ '^https://' and char_length(endpoint) <= 1000),
  p256dh     text not null check (char_length(p256dh) <= 200),
  auth       text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "push lesen eigene" on public.push_subscriptions;
create policy "push lesen eigene" on public.push_subscriptions for select using (user_id = auth.uid());
revoke insert, update, delete on public.push_subscriptions from anon, authenticated;

-- Gerät anmelden / abmelden
create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  delete from public.push_subscriptions where endpoint = p_endpoint;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth) values (auth.uid(), p_endpoint, p_p256dh, p_auth);
  -- höchstens 10 Geräte pro Person
  delete from public.push_subscriptions where user_id = auth.uid() and id not in
    (select id from public.push_subscriptions where user_id = auth.uid() order by created_at desc limit 10);
end $$;

create or replace function public.delete_push_subscription(p_endpoint text) returns void
language sql security definer set search_path = public as $$
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id = auth.uid();
$$;

-- Versand anstoßen (nur intern, nie von außen aufrufbar)
create or replace function public.push_send(p_users uuid[], p_title text, p_body text, p_url text, p_tag text) returns void
language plpgsql security definer set search_path = public as $$
declare s jsonb; sec text;
begin
  select jsonb_agg(jsonb_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)) into s
    from public.push_subscriptions where user_id = any(p_users);
  if s is null then return; end if;
  select decrypted_secret into sec from vault.decrypted_secrets where name = 'push_hook_secret' limit 1;
  if sec is null then return; end if;
  perform net.http_post(
    url := '__PROJECT_URL__/functions/v1/push',
    body := jsonb_build_object('subs', s, 'title', p_title, 'body', left(p_body, 160), 'url', p_url, 'tag', p_tag),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', sec),
    timeout_milliseconds := 8000);
exception when others then
  null; -- eine Benachrichtigung darf niemals eine Buchung oder Nachricht blockieren
end $$;

-- Abgelaufene Geräte entfernen (ruft der Versanddienst auf)
create or replace function public.push_cleanup(p_secret text, p_endpoints text[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_secret is null or p_secret is distinct from
     (select decrypted_secret from vault.decrypted_secrets where name = 'push_hook_secret' limit 1) then
    raise exception 'forbidden';
  end if;
  delete from public.push_subscriptions where endpoint = any(p_endpoints);
end $$;

-- Test-Benachrichtigung an sich selbst
create or replace function public.push_test() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  perform public.push_send(array[auth.uid()], 'Anas Cutz', 'Benachrichtigungen funktionieren 🎉', './#konto', 'test');
end $$;

revoke execute on function public.push_send(uuid[], text, text, text, text) from public, anon, authenticated;
revoke execute on function public.save_push_subscription(text, text, text) from public, anon;
revoke execute on function public.delete_push_subscription(text) from public, anon;
revoke execute on function public.push_test() from public, anon;
grant execute on function public.save_push_subscription(text, text, text) to authenticated;
grant execute on function public.delete_push_subscription(text) to authenticated;
grant execute on function public.push_test() to authenticated;
grant execute on function public.push_cleanup(text, text[]) to anon, authenticated;

-- ---------- Auslöser ----------
-- Neue Chat-Nachricht
create or replace function public.push_on_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text;
begin
  if new.from_admin then
    perform public.push_send(array[new.customer_id], 'Anas Cutz', new.body, './#chat', 'chat');
  else
    select name into n from public.profiles where id = new.customer_id;
    perform public.push_send((select array_agg(user_id) from public.admins),
      'Nachricht von ' || coalesce(n, 'Kunde'), new.body, './#chat', 'chat-' || new.customer_id);
  end if;
  return null;
end $$;
drop trigger if exists push_on_message on public.messages;
create trigger push_on_message after insert on public.messages
  for each row execute function public.push_on_message();

-- Neue Buchung -> an Anas
create or replace function public.push_on_booking() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text; s public.slots;
begin
  select name into n from public.profiles where id = new.user_id;
  select * into s from public.slots where id = new.slot_id;
  perform public.push_send((select array_agg(user_id) from public.admins),
    'Neue Buchung 💈',
    coalesce(n, 'Kunde') || ': ' || new.service || ' am ' || to_char(s.day, 'DD.MM.') || ' um ' || to_char(s.time, 'HH24:MI') || ' Uhr',
    './#admin', 'booking-' || new.id);
  return null;
end $$;
drop trigger if exists push_on_booking on public.bookings;
create trigger push_on_booking after insert on public.bookings
  for each row execute function public.push_on_booking();

-- Stornierung -> an die jeweils andere Seite
create or replace function public.push_on_cancel() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text; s public.slots; w text;
begin
  select * into s from public.slots where id = old.slot_id;
  if not found then return null; end if;                                    -- Slot gelöscht / alte Termine
  if (s.day + s.time) < (now() at time zone 'Europe/Berlin') then return null; end if;  -- vergangene Termine
  w := to_char(s.day, 'DD.MM.') || ' um ' || to_char(s.time, 'HH24:MI') || ' Uhr';
  if auth.uid() is not null and auth.uid() = old.user_id or auth.uid() is null then
    select name into n from public.profiles where id = old.user_id;
    perform public.push_send((select array_agg(user_id) from public.admins),
      'Termin storniert', coalesce(n, 'Ein Kunde') || ' hat den Termin am ' || w || ' storniert. Der Slot ist wieder frei.',
      './#admin', 'cancel-' || old.id);
  else
    perform public.push_send(array[old.user_id], 'Termin storniert',
      'Dein Termin am ' || w || ' wurde storniert. Schreib mir im Chat für einen neuen Termin.', './#chat', 'cancel-' || old.id);
  end if;
  return null;
end $$;
drop trigger if exists push_on_cancel on public.bookings;
create trigger push_on_cancel after delete on public.bookings
  for each row execute function public.push_on_cancel();
