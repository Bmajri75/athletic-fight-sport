// lib/stages/booking.ts
// Règles de réservation, calculées UNIQUEMENT côté serveur.
// Le navigateur envoie seulement : quel stage, quelle formule, et les coordonnées.
// Le prix, l'acompte, la date du solde et les places sont recalculés ici,
// à partir de content/stages.ts et de la base de données.
import 'server-only'
import { depositCents, type FormuleId, type Stage } from '@/content/stages'
import { isStripeTestMode } from '@/lib/stripe'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

// Version des CGV acceptées, enregistrée avec chaque réservation.
// À changer à chaque modification des CGV (étape 7).
export const CGV_VERSION = 'brouillon-2026-11'

// Durée pendant laquelle une place reste bloquée pendant le paiement.
// Stripe impose au moins 30 min de validité pour une session de paiement ;
// on garde 5 min de marge pour que la place ne soit jamais libérée avant.
export const CHECKOUT_MINUTES = 31
export const HOLD_MINUTES = 36

// Réservations ouvertes ? (ou mode test explicitement autorisé avec une clé de test)
export function bookingAllowed(stage: Stage): boolean {
  if (stage.bookingOpen) return true
  return process.env.BOOKINGS_TEST_MODE === 'true' && isStripeTestMode()
}

// 'AAAA-MM-JJ' du jour, en UTC
export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

// '2027-04-10' moins 30 jours -> '2027-03-11'
export function minusDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

export type PaymentPlan =
  | {
      ok: true
      priceCents: number
      firstPaymentCents: number
      kind: 'deposit' | 'full' // acompte, ou totalité si la date limite du solde est passée
      balanceDueDate: string | null
    }
  | { ok: false; reason: 'formule_unavailable' | 'stage_started' }

// Calcule ce que le client doit payer maintenant
export function computePaymentPlan(stage: Stage, formuleId: FormuleId): PaymentPlan {
  const formule = stage.formules.find((f) => f.id === formuleId && f.enabled)
  if (!formule || formule.priceCents === null) return { ok: false, reason: 'formule_unavailable' }
  const price = formule.priceCents

  // Dates pas encore fixées : acompte, date du solde inconnue
  if (!stage.startDate) {
    return {
      ok: true,
      priceCents: price,
      firstPaymentCents: depositCents(price, stage.depositPercent),
      kind: 'deposit',
      balanceDueDate: null,
    }
  }

  const today = todayIso()
  if (today >= stage.startDate) return { ok: false, reason: 'stage_started' }

  const dueDate = minusDays(stage.startDate, stage.balanceDueDaysBeforeStart)
  // Réservation après la date limite du solde : on paie tout d'un coup
  if (today > dueDate) {
    return { ok: true, priceCents: price, firstPaymentCents: price, kind: 'full', balanceDueDate: dueDate }
  }
  return {
    ok: true,
    priceCents: price,
    firstPaymentCents: depositCents(price, stage.depositPercent),
    kind: 'deposit',
    balanceDueDate: dueDate,
  }
}

// Places restantes (null = base de données injoignable)
export async function getRemainingSeats(stage: Stage): Promise<number | null> {
  try {
    const { data, error } = await getSupabaseAdmin().rpc('seats_taken', { p_stage_slug: stage.slug })
    if (error) throw error
    return Math.max(0, stage.capacity - Number(data))
  } catch (err) {
    console.error('[booking] seats_taken a échoué :', err)
    return null
  }
}
