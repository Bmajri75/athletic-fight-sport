-- supabase/migrations/003_booking_emails.sql
-- Suivi des e-mails automatiques : chaque colonne indique QUAND un e-mail a été
-- envoyé (null = pas encore). Sert à ne jamais envoyer deux fois le même e-mail,
-- et à réessayer le lendemain si un envoi a échoué.

alter table public.bookings
  add column if not exists confirmation_sent_at       timestamptz, -- confirmation au client
  add column if not exists admin_notified_at          timestamptz, -- notification à l'association
  add column if not exists balance_request_sent_at    timestamptz, -- 1re demande de solde
  add column if not exists balance_reminders_sent     integer not null default 0, -- relances de solde envoyées
  add column if not exists balance_paid_email_sent_at timestamptz, -- reçu « solde payé »
  add column if not exists overdue_alert_sent_at      timestamptz, -- alerte à l'association : solde en retard
  add column if not exists departure_reminder_sent_at timestamptz; -- rappel avant le départ
