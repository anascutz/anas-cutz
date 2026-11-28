-- ANAS CUTZ – Push-Benachrichtigungen in der Sprache des Empfängers (Deutsch/Englisch)
alter table public.profiles add column if not exists lang text not null default 'de' check (lang in ('de', 'en'));
grant update (name, phone, avatar_v, lang) on public.profiles to authenticated;

create or replace function public.push_send_i18n(p_users uuid[], p_title_de text, p_body_de text, p_title_en text, p_body_en text, p_url text, p_tag text) returns void
language plpgsql security definer set search_path = public as $$
declare s jsonb; sec text; l text;
begin
  select decrypted_secret into sec from vault.decrypted_secrets where name = 'push_hook_secret' limit 1;
  if sec is null then return; end if;
  foreach l in array array['de', 'en'] loop
    select jsonb_agg(jsonb_build_object('endpoint', ps.endpoint, 'p256dh', ps.p256dh, 'auth', ps.auth)) into s
      from public.push_subscriptions ps join public.profiles p on p.id = ps.user_id
     where ps.user_id = any(p_users) and p.lang = l;
    if s is not null then
      perform net.http_post(
        url := 'https://grnpodeijxjksjqhpjcj.supabase.co/functions/v1/push',
        body := jsonb_build_object('subs', s,
          'title', case when l = 'en' then p_title_en else p_title_de end,
          'body', left(case when l = 'en' then p_body_en else p_body_de end, 160),
          'url', p_url, 'tag', p_tag),
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', sec),
        timeout_milliseconds := 8000);
    end if;
  end loop;
exception when others then
  null;
end $$;
revoke execute on function public.push_send_i18n(uuid[], text, text, text, text, text, text) from public, anon, authenticated;

create or replace function public.svc_en(s text) returns text language sql immutable as $$
  select replace(s, 'Haircut + Bart', 'Haircut + Beard');
$$;

create or replace function public.push_test() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  perform public.push_send_i18n(array[auth.uid()], 'Anas Cutz', 'Benachrichtigungen funktionieren 🎉',
    'Anas Cutz', 'Notifications are working 🎉', './#konto', 'test');
end $$;

create or replace function public.push_on_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text;
begin
  if new.from_admin then
    perform public.push_send_i18n(array[new.customer_id], 'Anas Cutz', new.body, 'Anas Cutz', new.body, './#chat', 'chat');
  else
    select name into n from public.profiles where id = new.customer_id;
    perform public.push_send_i18n((select array_agg(user_id) from public.admins),
      'Nachricht von ' || coalesce(n, 'Kunde'), new.body,
      'Message from ' || coalesce(n, 'customer'), new.body, './#chat', 'chat-' || new.customer_id);
  end if;
  return null;
end $$;

create or replace function public.push_on_booking() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text; s public.slots;
begin
  select name into n from public.profiles where id = new.user_id;
  select * into s from public.slots where id = new.slot_id;
  perform public.push_send_i18n((select array_agg(user_id) from public.admins),
    'Neue Buchung 💈',
    coalesce(n, 'Kunde') || ': ' || new.service || ' am ' || to_char(s.day, 'DD.MM.') || ' um ' || to_char(s.time, 'HH24:MI') || ' Uhr',
    'New booking 💈',
    coalesce(n, 'Customer') || ': ' || public.svc_en(new.service) || ' on ' || to_char(s.day, 'FMDD Mon') || ' at ' || to_char(s.time, 'HH24:MI'),
    './#admin', 'booking-' || new.id);
  return null;
end $$;

create or replace function public.push_on_cancel() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text; s public.slots; w text; we text;
begin
  select * into s from public.slots where id = old.slot_id;
  if not found then return null; end if;
  if (s.day + s.time) < (now() at time zone 'Europe/Berlin') then return null; end if;
  w := to_char(s.day, 'DD.MM.') || ' um ' || to_char(s.time, 'HH24:MI') || ' Uhr';
  we := to_char(s.day, 'FMDD Mon') || ' at ' || to_char(s.time, 'HH24:MI');
  if auth.uid() is not null and auth.uid() = old.user_id or auth.uid() is null then
    select name into n from public.profiles where id = old.user_id;
    perform public.push_send_i18n((select array_agg(user_id) from public.admins),
      'Termin storniert', coalesce(n, 'Ein Kunde') || ' hat den Termin am ' || w || ' storniert. Der Slot ist wieder frei.',
      'Appointment cancelled', coalesce(n, 'A customer') || ' cancelled the appointment on ' || we || '. The slot is free again.',
      './#admin', 'cancel-' || old.id);
  else
    perform public.push_send_i18n(array[old.user_id],
      'Termin storniert', 'Dein Termin am ' || w || ' wurde storniert. Schreib mir im Chat für einen neuen Termin.',
      'Appointment cancelled', 'Your appointment on ' || we || ' was cancelled. Message me in the chat to book a new one.',
      './#chat', 'cancel-' || old.id);
  end if;
  return null;
end $$;

create or replace function public.send_reminders() returns integer
language plpgsql security definer set search_path = public as $$
declare r record; jetzt timestamp := now() at time zone 'Europe/Berlin'; tag text; tag_en text; n integer := 0;
begin
  for r in
    select b.id, b.user_id, b.service, b.created_at, s.day, s.time, (s.day + s.time) as beginn
      from public.bookings b join public.slots s on s.id = b.slot_id
     where b.reminded_at is null
       and (s.day + s.time) > jetzt
       and (s.day + s.time) <= jetzt + interval '24 hours'
     for update of b skip locked
  loop
    update public.bookings set reminded_at = now() where id = r.id;
    if (r.created_at at time zone 'Europe/Berlin') <= r.beginn - interval '24 hours' then
      tag := case when r.day = jetzt::date then 'Heute' when r.day = jetzt::date + 1 then 'Morgen' else 'Am ' || to_char(r.day, 'DD.MM.') end;
      tag_en := case when r.day = jetzt::date then 'Today' when r.day = jetzt::date + 1 then 'Tomorrow' else 'On ' || to_char(r.day, 'FMDD Mon') end;
      perform public.push_send_i18n(array[r.user_id],
        'Terminerinnerung 💈',
        tag || ' um ' || to_char(r.time, 'HH24:MI') || ' Uhr: ' || r.service || '. Bis dann! Falls du nicht kannst, storniere bitte in der App.',
        'Appointment reminder 💈',
        tag_en || ' at ' || to_char(r.time, 'HH24:MI') || ': ' || public.svc_en(r.service) || '. See you then! If you can''t make it, please cancel in the app.',
        './#konto', 'reminder-' || r.id);
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;
revoke execute on function public.send_reminders() from public, anon, authenticated;
