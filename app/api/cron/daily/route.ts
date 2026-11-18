// app/api/cron/daily/route.ts
// GET /api/cron/daily : tâche à lancer UNE fois par jour (Tâche Cron o2switch).
//
// Ce qu'elle fait, pour chaque réservation payée :
//   • J-45 avant le départ        → e-mail « Solde à régler » avec le lien de paiement
//   • 7 jours avant la date limite → 1re relance (J-37 si la date limite est à J-30)
//   • la veille de la date limite  → 2e relance
//   • date limite dépassée         → alerte à l'association (PAS d'annulation automatique)
//   • J-7 avant le départ (payé)   → rappel « votre stage approche »
//   • réessaie les e-mails de confirmation qui auraient échoué
//
// Protégée par CRON_SECRET : sans le bon en-tête "Authorization: Bearer <secret>",
// la route répond 401 et ne fait rien.
import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { getStage } from '@/content/stages'
import {
  BOOKING_COLUMNS,
  sendBalanceReminder,
  sendBalanceRequest,
  sendBookingConfirmedEmails,
  sendDepartureReminder,
  sendOverdueAlert,
} from '@/lib/email/booking-emails'
import type { BookingRecord } from '@/lib/email/templates'
import { sendMemberEmails } from '@/lib/email/member-emails'
import { MEMBER_COLUMNS, type MemberRecord } from '@/lib/memberships'
import { minusDays, todayIso } from '@/lib/stages/booking'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

// Calendrier des e-mails (en jours) : à ajuster ici si besoin
const BALANCE_REQUEST_DAYS_BEFORE_START = 45
const REMINDER_DAYS_BEFORE_DUE = [7, 1] // 1re relance, 2e relance
const DEPARTURE_REMINDER_DAYS_BEFORE_START = 7

interface Row extends BookingRecord {
  confirmation_sent_at: string | null
  admin_notified_at: string | null
  balance_request_sent_at: string | null
  balance_reminders_sent: number
  overdue_alert_sent_at: string | null
  departure_reminder_sent_at: string | null
}

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret || secret.length < 16) return false // pas de secret = tâche désactivée
  const given = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  // Comparaison à temps constant (ne révèle pas le secret caractère par caractère)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const supabase = getSupabaseAdmin()
  const today = todayIso()
  const done = { memberEmailRetries: 0, retries: 0, balanceRequests: 0, reminders: 0, overdueAlerts: 0, departureReminders: 0, expiredHolds: 0 }

  // Ménage : les paiements abandonnés dont le blocage est dépassé passent en "expired"
  const { data: expired } = await supabase
    .from('bookings')
    .update({ status: 'expired', updated_at: new Date().toISOString() })
    .eq('status', 'pending')
    .lt('hold_expires_at', new Date().toISOString())
    .select('id')
  done.expiredHolds = expired?.length ?? 0

  const { data, error } = await supabase
    .from('bookings')
    .select(
      `${BOOKING_COLUMNS}, confirmation_sent_at, admin_notified_at, balance_request_sent_at, balance_reminders_sent, overdue_alert_sent_at, departure_reminder_sent_at`,
    )
    .in('status', ['deposit_paid', 'paid_in_full'])
  if (error) {
    console.error('[cron] lecture des réservations impossible :', error)
    return NextResponse.json({ error: 'server_error' }, { status: 500 })
  }

  for (const row of (data ?? []) as Row[]) {
    try {
      const stage = getStage(row.stage_slug)
      if (!stage) continue

      // 1. Réessai des e-mails de confirmation / notification ratés
      if (!row.confirmation_sent_at || !row.admin_notified_at) {
        await sendBookingConfirmedEmails(row)
        done.retries++
      }

      if (!stage.startDate) continue // dates pas encore fixées : rien à planifier
      const start = stage.startDate

      // 2. Solde (réservations avec acompte seulement)
      if (row.status === 'deposit_paid') {
        // Date limite : enregistrée à la réservation, sinon calculée (dates fixées après coup)
        let due = row.balance_due_date
        if (!due) {
          due = minusDays(start, stage.balanceDueDaysBeforeStart)
          await supabase.from('bookings').update({ balance_due_date: due }).eq('id', row.id)
        }
        const b = { ...row, balance_due_date: due }

        if (today > due) {
          // Date limite dépassée : on prévient l'association, sans rien annuler
          if (!row.overdue_alert_sent_at && (await sendOverdueAlert(b))) done.overdueAlerts++
        } else if (!row.balance_request_sent_at) {
          if (today >= minusDays(start, BALANCE_REQUEST_DAYS_BEFORE_START) && (await sendBalanceRequest(b))) {
            done.balanceRequests++
          }
        } else if (row.balance_request_sent_at.slice(0, 10) < today) {
          // Au plus une relance par jour, et jamais le jour de la 1re demande
          const n = row.balance_reminders_sent
          if (n < REMINDER_DAYS_BEFORE_DUE.length && today >= minusDays(due, REMINDER_DAYS_BEFORE_DUE[n])) {
            if (await sendBalanceReminder(b, n)) done.reminders++
          }
        }
      }

      // 3. Rappel avant le départ (stage entièrement payé)
      if (
        row.status === 'paid_in_full' &&
        !row.departure_reminder_sent_at &&
        today >= minusDays(start, DEPARTURE_REMINDER_DAYS_BEFORE_START) &&
        today < start
      ) {
        if (await sendDepartureReminder(row)) done.departureReminders++
      }
    } catch (err) {
      // Une réservation en erreur ne bloque pas les autres
      console.error('[cron] erreur sur la réservation', row.id, err)
    }
  }

  // Adhésions payées sur /adhesion dont un e-mail n'est pas parti : on réessaie
  const { data: members } = await supabase
    .from('members')
    .select(MEMBER_COLUMNS)
    .eq('status', 'paid')
    .eq('source', 'site')
    .is('booking_id', null)
    .or('confirmation_sent_at.is.null,admin_notified_at.is.null')
  for (const m of (members ?? []) as MemberRecord[]) {
    try {
      await sendMemberEmails(m)
      done.memberEmailRetries++
    } catch (err) {
      console.error('[cron] e-mails d’adhésion en erreur', m.id, err)
    }
  }

  console.log('[cron] terminé :', done)
  return NextResponse.json({ ok: true, date: today, ...done })
}
