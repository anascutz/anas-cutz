-- ANAS CUTZ – Termine für Mitglieder eintragen + Push bei freien Terminen
-- ===================== TEIL 1 =====================
alter table public.profiles add column if not exists notify_slots boolean not null default true;
grant update (name, phone, avatar_v, lang, notify_slots) on public.profiles to authenticated;

-- Anas trägt einem Mitglied einen Termin ein (legt den Slot bei Bedarf an)
create or replace function public.admin_book(p_user uuid, p_day date, p_time time, p_service text) returns bigint
language plpgsql security definer set search_path = public as $$
declare s public.services; sid bigint; sl public.slots; bid bigint;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into s from public.services where id = p_service;
  if not found then raise exception 'bad_service'; end if;
  if not exists (select 1 from public.profiles where id = p_user) then raise exception 'not_found'; end if;
  insert into public.slots (day, time, booked) values (p_day, p_time, true)
    on conflict (day, time) do nothing returning id into sid;
  if sid is null then
    select * into sl from public.slots where day = p_day and time = p_time for update;
    if sl.booked then raise exception 'slot_taken'; end if;
    update public.slots set booked = true where id = sl.id;
    sid := sl.id;
  end if;
  insert into public.bookings (slot_id, user_id, service, price, minutes)
  values (sid, p_user, s.name, s.price, s.minutes) returning id into bid;
  return bid;
end $$;
revoke execute on function public.admin_book(uuid, date, time, text) from public, anon;
grant execute on function public.admin_book(uuid, date, time, text) to authenticated;

-- Wer bekommt Push bei freien Terminen: Mitglieder (nicht Anas), die es nicht abgeschaltet haben
create or replace function public.slot_watchers(p_except uuid, p_except2 uuid default null) returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(p.id), '{}') from public.profiles p
   where p.notify_slots and p.id is distinct from p_except and p.id is distinct from p_except2
     and not exists (select 1 from public.admins a where a.user_id = p.id);
$$;
revoke execute on function public.slot_watchers(uuid, uuid) from public, anon, authenticated;

-- Stornieren merkt sich, wessen Termin es war (der bekommt dann keine „Termin frei“-Nachricht)
create or replace function public.cancel_booking(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  select * into b from public.bookings where id = p_id;
  if not found then raise exception 'not_found'; end if;
  if b.user_id <> auth.uid() and not public.is_admin() then raise exception 'forbidden'; end if;
  perform set_config('app.freed_user', b.user_id::text, true);
  delete from public.bookings where id = p_id;
  update public.slots set booked = false where id = b.slot_id;
end $$;

-- ===================== TEIL 2 =====================
-- Neue Buchung: bucht Anas selbst für ein Mitglied, bekommt das Mitglied die Nachricht
create or replace function public.push_on_booking() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text; s public.slots;
begin
  select name into n from public.profiles where id = new.user_id;
  select * into s from public.slots where id = new.slot_id;
  if public.is_admin() and auth.uid() is distinct from new.user_id then
    perform public.push_send_i18n(array[new.user_id],
      'Neuer Termin für dich 💈', 'Anas hat dir einen Termin eingetragen: ' || new.service || ' am ' || to_char(s.day, 'DD.MM.') || ' um ' || to_char(s.time, 'HH24:MI') || ' Uhr.',
      'New appointment for you 💈', 'Anas booked an appointment for you: ' || public.svc_en(new.service) || ' on ' || to_char(s.day, 'FMDD Mon') || ' at ' || to_char(s.time, 'HH24:MI') || '.',
      './#konto', 'booking-' || new.id);
  else
    perform public.push_send_i18n((select array_agg(user_id) from public.admins),
      'Neue Buchung 💈', coalesce(n, 'Kunde') || ': ' || new.service || ' am ' || to_char(s.day, 'DD.MM.') || ' um ' || to_char(s.time, 'HH24:MI') || ' Uhr',
      'New booking 💈', coalesce(n, 'Customer') || ': ' || public.svc_en(new.service) || ' on ' || to_char(s.day, 'FMDD Mon') || ' at ' || to_char(s.time, 'HH24:MI'),
      './#admin', 'booking-' || new.id);
  end if;
  return null;
end $$;

-- Neue freie Slots (eine Nachricht pro Freischaltung, nicht pro Slot)
create or replace function public.push_on_new_slots() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; d date; t time; jetzt timestamp := now() at time zone 'Europe/Berlin';
begin
  select count(*), min(day) into n, d from new_rows where not booked and (day + time) > jetzt;
  if n = 0 then return null; end if;
  if n = 1 then
    select day, time into d, t from new_rows where not booked and (day + time) > jetzt limit 1;
    perform public.push_send_i18n(public.slot_watchers(null),
      'Neuer Termin frei 💈', 'Am ' || to_char(d, 'DD.MM.') || ' um ' || to_char(t, 'HH24:MI') || ' Uhr ist ein Termin frei – jetzt buchen!',
      'New slot available 💈', 'A slot is available on ' || to_char(d, 'FMDD Mon') || ' at ' || to_char(t, 'HH24:MI') || ' – book now!',
      './#buchen', 'slots');
  else
    perform public.push_send_i18n(public.slot_watchers(null),
      'Neue Termine frei 💈', n || ' neue Termine frei ab ' || to_char(d, 'DD.MM.') || ' – jetzt buchen!',
      'New slots available 💈', n || ' new slots available from ' || to_char(d, 'FMDD Mon') || ' – book now!',
      './#buchen', 'slots');
  end if;
  return null;
end $$;
drop trigger if exists push_on_new_slots on public.slots;
create trigger push_on_new_slots after insert on public.slots
  referencing new table as new_rows for each statement execute function public.push_on_new_slots();

-- Ein gebuchter Slot wird wieder frei (Stornierung)
create or replace function public.push_on_slot_freed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.booked and not new.booked and (new.day + new.time) > (now() at time zone 'Europe/Berlin') + interval '30 minutes' then
    perform public.push_send_i18n(public.slot_watchers(auth.uid(), nullif(current_setting('app.freed_user', true), '')::uuid),
      'Termin frei geworden 💈', 'Am ' || to_char(new.day, 'DD.MM.') || ' um ' || to_char(new.time, 'HH24:MI') || ' Uhr ist wieder ein Termin frei – schnell sein!',
      'Slot just opened up 💈', 'A slot opened up on ' || to_char(new.day, 'FMDD Mon') || ' at ' || to_char(new.time, 'HH24:MI') || ' – be quick!',
      './#buchen', 'slotfree-' || new.id);
  end if;
  return null;
end $$;
drop trigger if exists push_on_slot_freed on public.slots;
create trigger push_on_slot_freed after update of booked on public.slots
  for each row execute function public.push_on_slot_freed();
