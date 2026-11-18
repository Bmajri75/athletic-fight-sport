-- supabase/migrations/002_bookings_hardening.sql
-- Renforcement suite au "Security Advisor" de Supabase.
--
-- 1. Les clés publiques (anon / authenticated) n'ont plus AUCUN droit sur les tables
--    de réservation : elles ne peuvent même plus voir qu'elles existent (GraphQL).
--    Le RLS bloquait déjà les données ; ceci est une deuxième barrière.
-- 2. Les fonctions utilisent un search_path fixe : personne ne peut leur faire
--    utiliser une fausse table "bookings" placée dans un autre schéma.

revoke all on table public.bookings      from anon, authenticated;
revoke all on table public.stripe_events from anon, authenticated;

alter function public.seats_taken(text) set search_path = '';
alter function public.reserve_seat(text, integer, text, text, text, text, text, text, text, text, boolean, text, integer, integer, date, integer) set search_path = '';
