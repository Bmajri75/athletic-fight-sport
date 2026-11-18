// lib/email/booking-emails.ts
// Envoie les e-mails d'une réservation, chacun UNE SEULE fois.
//
// Principe du "claim" : avant d'envoyer, on écrit la date d'envoi en base
// uniquement si elle est encore vide. Si deux processus (webhook et tâche
// quotidienne) essaient en même temps, un seul gagne. Si l'envoi échoue, on
// remet la date à vide : la tâche quotidienne réessaiera le lendemain.
import 'server-only'
import { getStage, type Stage } from '@/content/stages'
import { getSiteUrl } from '@/lib/site-url'
import { getRemainingSeats } from '@/lib/stages/booking'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { getAdminEmail, sendEmail, type Email } from './send'
import {
  adminBalancePaidEmail,
  adminNewBookingEmail,
  adminOverdueEmail,
  balancePaidEmail,
  balanceRequestEmail,
  confirmationEmail,
  departureReminderEmail,
  type BookingRecord,
} from './templates'

type SentColumn =
  | 'confirmation_sent_at'
  | 'admin_notified_at'
  | 'balance_request_sent_at'
  | 'balance_paid_email_sent_at'
  | 'overdue_alert_sent_at'
  | 'departure_reminder_sent_at'

export const BOOKING_COLUMNS =
  'id, stage_slug, formule, locale, first_name, last_name, email, phone, level, discipline, cgv_version, membership_option, membership_fee_cents, status, price_cents, amount_paid_cents, balance_due_date, balance_token, created_at'

export async function loadBooking(id: string): Promise<BookingRecord | null> {
  const { data, error } = await getSupabaseAdmin().from('bookings').select(BOOKING_COLUMNS).eq('id', id).maybeSingle()
  if (error) throw error
  return data as BookingRecord | null
}

export function balanceLink(b: BookingRecord): string {
  return `${getSiteUrl()}/${b.locale}/stages/solde?token=${b.balance_token}`
}

// Réserve le droit d'envoyer (true = c'est à nous d'envoyer)
async function claim(id: string, column: SentColumn): Promise<boolean> {
  const { data, error } = await getSupabaseAdmin()
    .from('bookings')
    .update({ [column]: new Date().toISOString() })
    .eq('id', id)
    .is(column, null)
    .select('id')
  if (error) throw error
  return (data?.length ?? 0) > 0
}

async function release(id: string, column: SentColumn) {
  await getSupabaseAdmin().from('bookings').update({ [column]: null }).eq('id', id)
}

// Envoie l'e-mail une seule fois ; renvoie true s'il vient d'être envoyé
async function sendOnce(id: string, column: SentColumn, build: () => Email | null): Promise<boolean> {
  const message = build()
  if (!message) return false
  if (!(await claim(id, column))) return false // déjà envoyé (ou en cours ailleurs)
  const ok = await sendEmail(message)
  if (!ok) await release(id, column)
  return ok
}

function stageOf(b: BookingRecord): Stage | null {
  const stage = getStage(b.stage_slug)
  if (!stage) console.error('[email] stage introuvable pour la réservation', b.id, b.stage_slug)
  return stage ?? null
}

// ─── Appelé par le webhook ──────────────────────────────────────────────────

// Après l'acompte (ou le paiement total) : confirmation au client + notification à l'association
export async function sendBookingConfirmedEmails(b: BookingRecord) {
  const stage = stageOf(b)
  if (!stage) return
  await sendOnce(b.id, 'confirmation_sent_at', () => confirmationEmail(stage, b))
  const admin = getAdminEmail()
  if (admin) {
    const seats = await getRemainingSeats(stage)
    await sendOnce(b.id, 'admin_notified_at', () => adminNewBookingEmail(stage, b, admin, seats))
  }
}

// Après le paiement du solde : reçu au client + notification à l'association
export async function sendBalancePaidEmails(b: BookingRecord) {
  const stage = stageOf(b)
  if (!stage) return
  const sent = await sendOnce(b.id, 'balance_paid_email_sent_at', () => balancePaidEmail(stage, b))
  const admin = getAdminEmail()
  if (sent && admin) await sendEmail(adminBalancePaidEmail(stage, b, admin))
}

// ─── Appelé par la tâche quotidienne ────────────────────────────────────────

export async function sendBalanceRequest(b: BookingRecord): Promise<boolean> {
  const stage = stageOf(b)
  if (!stage) return false
  return sendOnce(b.id, 'balance_request_sent_at', () => balanceRequestEmail(stage, b, balanceLink(b), 0))
}

// Relance n° `next` (1 ou 2). Le compteur en base sert de "claim".
export async function sendBalanceReminder(b: BookingRecord, alreadySent: number): Promise<boolean> {
  const stage = stageOf(b)
  if (!stage) return false
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('bookings')
    .update({ balance_reminders_sent: alreadySent + 1 })
    .eq('id', b.id)
    .eq('balance_reminders_sent', alreadySent)
    .select('id')
  if (error) throw error
  if (!data?.length) return false
  const ok = await sendEmail(balanceRequestEmail(stage, b, balanceLink(b), alreadySent + 1))
  if (!ok) await supabase.from('bookings').update({ balance_reminders_sent: alreadySent }).eq('id', b.id)
  return ok
}

export async function sendOverdueAlert(b: BookingRecord): Promise<boolean> {
  const stage = stageOf(b)
  const admin = getAdminEmail()
  if (!stage || !admin) return false
  return sendOnce(b.id, 'overdue_alert_sent_at', () => adminOverdueEmail(stage, b, admin))
}

export async function sendDepartureReminder(b: BookingRecord): Promise<boolean> {
  const stage = stageOf(b)
  if (!stage) return false
  return sendOnce(b.id, 'departure_reminder_sent_at', () => departureReminderEmail(stage, b))
}
