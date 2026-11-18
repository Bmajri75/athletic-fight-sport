-- supabase/migrations/005_members.sql
-- Adhésions au club (payées sur le site ou ajoutées à la main par l'association).
--
-- Une adhésion est VALIDE si : status = 'paid' ET valid_from <= aujourd'hui <= valid_until.
-- Pour ajouter un adhérent existant (payé en espèces, avant le site…) :
--   Supabase > Table Editor > members > Insert row, avec
--   source = 'manuel', status = 'paid', membership_type, valid_from, valid_until, email.

create table if not exists public.members (
  id                   uuid primary key default gen_random_uuid(),
  email                text not null,
  first_name           text not null,
  last_name            text not null,
  phone                text,
  locale               text not null default 'fr' check (locale in ('fr', 'en')),
  membership_type      text not null check (membership_type in ('sejour', 'annuelle')),
  price_cents          integer not null default 0,
  -- pending : paiement en cours · paid : payée · abandoned : paiement abandonné · cancelled : annulée
  status               text not null default 'pending' check (status in ('pending', 'paid', 'abandoned', 'cancelled')),
  source               text not null default 'site' check (source in ('site', 'manuel')),
  valid_from           date,
  valid_until          date,
  booking_id           uuid references public.bookings (id), -- adhésion prise avec un séjour
  stripe_session_id    text unique,
  cgv_version          text,
  paid_at              timestamptz,
  confirmation_sent_at timestamptz,
  admin_notified_at    timestamptz,
  notes                text,
  created_at           timestamptz not null default now()
);

create index if not exists members_email_idx on public.members (lower(email));

alter table public.members enable row level security;
revoke all on table public.members from anon, authenticated;

-- Réservations de séjour : adhésion déjà en cours, ou adhésion séjour payée avec l'acompte
alter table public.bookings
  add column if not exists membership_option    text not null default 'existing'
                           check (membership_option in ('existing', 'sejour')),
  add column if not exists membership_fee_cents integer not null default 0;

-- reserve_seat : remplace le paramètre "membership_accepted" par l'option d'adhésion
drop function if exists public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, boolean, text, integer, integer, date, integer);

create function public.reserve_seat(
  p_stage_slug           text,
  p_capacity             integer,
  p_formule              text,
  p_locale               text,
  p_first_name           text,
  p_last_name            text,
  p_email                text,
  p_phone                text,
  p_level                text,
  p_discipline           text,
  p_adult_confirmed      boolean,
  p_membership_option    text,
  p_membership_fee_cents integer,
  p_cgv_version          text,
  p_price_cents          integer,
  p_first_payment_cents  integer,
  p_balance_due_date     date,
  p_hold_minutes         integer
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
    adult_confirmed, membership_accepted, membership_option, membership_fee_cents, cgv_version,
    price_cents, first_payment_cents, balance_due_date, hold_expires_at
  ) values (
    p_stage_slug, p_formule, p_locale, p_first_name, p_last_name, p_email, p_phone, p_level, p_discipline,
    p_adult_confirmed, true, p_membership_option, p_membership_fee_cents, p_cgv_version,
    p_price_cents, p_first_payment_cents, p_balance_due_date, now() + make_interval(mins => p_hold_minutes)
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, text, integer, text, integer, integer, date, integer) from public, anon, authenticated;
grant execute on function public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, text, integer, text, integer, integer, date, integer) to service_role;
