-- ANAS CUTZ – Slot wird immer frei, wenn seine Buchung verschwindet
-- (auch wenn ein Konto direkt in Supabase gelöscht wird) + einmalige Reparatur
create or replace function public.free_slot_on_booking_delete() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.slots set booked = false
   where id = old.slot_id and booked
     and not exists (select 1 from public.bookings where slot_id = old.slot_id);
  return null;
end $$;
drop trigger if exists free_slot_on_booking_delete on public.bookings;
create trigger free_slot_on_booking_delete after delete on public.bookings
  for each row execute function public.free_slot_on_booking_delete();

-- Einmalig: Slots freigeben, die als gebucht markiert sind, aber keine Buchung haben
with r as (
  update public.slots s set booked = false
   where s.booked and not exists (select 1 from public.bookings b where b.slot_id = s.id)
  returning 1
) select count(*) as freigegebene_slots from r;
