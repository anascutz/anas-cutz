-- Services "nur auf Anfrage" (z. B. Anas After Hour Special): keine Online-Buchung, nur Anfrage im Chat
alter table public.services add column if not exists request_only boolean not null default false;
update public.services set request_only = true where name ilike '%after hour%';

create or replace function public.block_request_only() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.services where name = new.service and request_only) and not public.is_admin() then
    raise exception 'request_only';
  end if;
  return new;
end $$;
create or replace trigger block_request_only before insert on public.bookings
  for each row execute function public.block_request_only();
