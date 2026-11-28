-- =====================================================================
--  ANAS CUTZ – Terminerinnerung einen Tag vorher (Push)
--  Läuft stündlich. Erinnert Kunden mit aktivierten Benachrichtigungen
--  ca. 24 Stunden vor ihrem Termin. Wer kurzfristig (weniger als 24 h
--  vorher) bucht, bekommt keine Erinnerung.
-- =====================================================================

alter table public.bookings add column if not exists reminded_at timestamptz;

create or replace function public.send_reminders() returns integer
language plpgsql security definer set search_path = public as $$
declare r record; jetzt timestamp := now() at time zone 'Europe/Berlin'; tag text; n integer := 0;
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
    -- nur wenn mindestens 24 Stunden vor dem Termin gebucht wurde
    if (r.created_at at time zone 'Europe/Berlin') <= r.beginn - interval '24 hours' then
      tag := case when r.day = jetzt::date then 'Heute'
                  when r.day = jetzt::date + 1 then 'Morgen'
                  else 'Am ' || to_char(r.day, 'DD.MM.') end;
      perform public.push_send(array[r.user_id], 'Terminerinnerung 💈',
        tag || ' um ' || to_char(r.time, 'HH24:MI') || ' Uhr: ' || r.service || '. Bis dann! Falls du nicht kannst, storniere bitte in der App.',
        './#konto', 'reminder-' || r.id);
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;
revoke execute on function public.send_reminders() from public, anon, authenticated;

-- Stündlich ausführen (zur vollen Stunde)
create extension if not exists pg_cron;
select cron.unschedule('termin-erinnerung') where exists (select 1 from cron.job where jobname = 'termin-erinnerung');
select cron.schedule('termin-erinnerung', '0 * * * *', 'select public.send_reminders()');
