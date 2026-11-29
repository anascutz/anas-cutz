-- Rabatt / Sonderpreis für einen Termin schon vorher festlegen (z. B. Kollege)
alter table public.bookings add column if not exists discount_note text
  check (discount_note is null or char_length(discount_note) <= 40);

create or replace function public.admin_set_discount(p_id bigint, p_amount numeric, p_note text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_amount is not null and (p_amount < 0 or p_amount > 1000) then raise exception 'amount'; end if;
  update public.bookings
     set paid = p_amount,
         discount_note = case when p_amount is null then null else nullif(left(trim(coalesce(p_note, '')), 40), '') end
   where id = p_id;
  if not found then raise exception 'not_found'; end if;
end $$;
revoke execute on function public.admin_set_discount(bigint, numeric, text) from public, anon;
grant execute on function public.admin_set_discount(bigint, numeric, text) to authenticated;
