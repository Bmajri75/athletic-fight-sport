-- supabase/migrations/001_bookings.sql
-- À exécuter UNE fois dans Supabase : Dashboard > SQL Editor > New query > coller > Run.
--
-- Crée :
--   • bookings       : les réservations (une ligne par personne)
--   • stripe_events  : les événements Stripe déjà traités (évite de compter 2 fois un paiement)
--   • reserve_seat() : réserve une place SANS risque de surréservation (verrou)
--   • seats_taken()  : nombre de places occupées pour un stage
--
-- Sécurité : RLS activé SANS aucune règle → personne ne peut lire/écrire ces tables
-- avec la clé publique (anon). Seul le serveur, avec la clé "service_role", y accède.

create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id                        uuid primary key default gen_random_uuid(),
  stage_slug                text not null,
  formule                   text not null check (formule in ('pack', 'entrainement_seul')),
  locale                    text not null check (locale in ('fr', 'en')),

  first_name                text not null,
  last_name                 text not null,
  email                     text not null,
  phone                     text not null,
  level                     text not null,
  discipline                text not null,
  adult_confirmed           boolean not null,
  cgv_version               text not null,   -- version des CGV acceptées

  -- Montants en centimes, calculés par le SERVEUR (jamais envoyés par le navigateur)
  price_cents               integer not null check (price_cents > 0),
  first_payment_cents       integer not null check (first_payment_cents > 0),
  amount_paid_cents         integer not null default 0,
  balance_due_date          date,            -- null si les dates du stage ne sont pas encore fixées

  -- pending       : formulaire envoyé, paiement en cours (place bloquée jusqu'à hold_expires_at)
  -- deposit_paid  : acompte payé
  -- paid_in_full  : tout est payé
  -- expired       : paiement abandonné, place libérée
  -- cancelled     : annulée (à la main par l'association)
  status                    text not null default 'pending'
                            check (status in ('pending', 'deposit_paid', 'paid_in_full', 'expired', 'cancelled')),
  hold_expires_at           timestamptz not null,

  stripe_first_session_id   text unique,
  stripe_balance_session_id text unique,
  balance_token             uuid not null unique default gen_random_uuid(), -- lien secret de paiement du solde

  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

create index if not exists bookings_stage_status_idx on public.bookings (stage_slug, status);

create table if not exists public.stripe_events (
  id          text primary key,      -- identifiant de l'événement Stripe (evt_...)
  type        text not null,
  received_at timestamptz not null default now()
);

alter table public.bookings      enable row level security;
alter table public.stripe_events enable row level security;

-- Places occupées = payées + paiements en cours non expirés
create or replace function public.seats_taken(p_stage_slug text)
returns integer
language sql
stable
as $$
  select count(*)::integer
  from public.bookings
  where stage_slug = p_stage_slug
    and (
      status in ('deposit_paid', 'paid_in_full')
      or (status = 'pending' and hold_expires_at > now())
    );
$$;

-- Réserve une place. Renvoie l'id de la réservation, ou NULL si le stage est complet.
-- Le verrou (pg_advisory_xact_lock) fait passer les réservations du même stage
-- une par une : deux personnes ne peuvent pas prendre la dernière place en même temps.
create or replace function public.reserve_seat(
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
  p_cgv_version         text,
  p_price_cents         integer,
  p_first_payment_cents integer,
  p_balance_due_date    date,
  p_hold_minutes        integer
)
returns uuid
language plpgsql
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
    adult_confirmed, cgv_version, price_cents, first_payment_cents, balance_due_date, hold_expires_at
  ) values (
    p_stage_slug, p_formule, p_locale, p_first_name, p_last_name, p_email, p_phone, p_level, p_discipline,
    p_adult_confirmed, p_cgv_version, p_price_cents, p_first_payment_cents, p_balance_due_date,
    now() + make_interval(mins => p_hold_minutes)
  )
  returning id into v_id;

  return v_id;
end;
$$;

-- Ces fonctions ne sont appelables que par le serveur (service_role)
revoke all on function public.seats_taken(text) from public, anon, authenticated;
revoke all on function public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, text, integer, integer, date, integer) from public, anon, authenticated;
grant execute on function public.seats_taken(text) to service_role;
grant execute on function public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, text, integer, integer, date, integer) to service_role;
