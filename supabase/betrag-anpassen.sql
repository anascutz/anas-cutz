-- ANAS CUTZ – tatsächlichen Betrag eines Termins anpassen (Trinkgeld, Extras, nicht erschienen)
alter table public.bookings add column if not exists paid numeric(8,2) check (paid is null or (paid >= 0 and paid <= 1000));

create or replace function public.admin_set_paid(p_id bigint, p_amount numeric) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.bookings set paid = p_amount where id = p_id;
  if not found then raise exception 'not_found'; end if;
end $$;
revoke execute on function public.admin_set_paid(bigint, numeric) from public, anon;
grant execute on function public.admin_set_paid(bigint, numeric) to authenticated;
