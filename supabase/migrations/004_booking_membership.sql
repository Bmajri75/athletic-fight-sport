-- supabase/migrations/004_booking_membership.sql
-- Le séjour est organisé par l'association POUR SES ADHÉRENTS :
-- chaque réservation enregistre que le participant est (ou devient) adhérent.

alter table public.bookings
  add column if not exists membership_accepted boolean not null default false;

-- reserve_seat reçoit un paramètre de plus : on remplace l'ancienne version
drop function if exists public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, text, integer, integer, date, integer);

create function public.reserve_seat(
  p_stage_slug          text,
  p_capacity            integer,
  p_formule             text,
  p_locale              text,
  p_first_name          text,
  p_last_name           text,
  p_email               text,
  p_phone               text,
  p_level               text,
  p_discipline          text,
  p_adult_confirmed     boolean,
  p_membership_accepted boolean,
  p_cgv_version         text,
  p_price_cents         integer,
  p_first_payment_cents integer,
  p_balance_due_date    date,
  p_hold_minutes        integer
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('stage:' || p_stage_slug));

  if public.seats_taken(p_stage_slug) >= p_capacity then
    return null;
  end if;

  insert into public.bookings (
    stage_slug, formule, locale, first_name, last_name, email, phone, level, discipline,
    adult_confirmed, membership_accepted, cgv_version, price_cents, first_payment_cents,
    balance_due_date, hold_expires_at
  ) values (
    p_stage_slug, p_formule, p_locale, p_first_name, p_last_name, p_email, p_phone, p_level, p_discipline,
    p_adult_confirmed, p_membership_accepted, p_cgv_version, p_price_cents, p_first_payment_cents,
    p_balance_due_date, now() + make_interval(mins => p_hold_minutes)
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, boolean, text, integer, integer, date, integer) from public, anon, authenticated;
grant execute on function public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, boolean, text, integer, integer, date, integer) to service_role;
