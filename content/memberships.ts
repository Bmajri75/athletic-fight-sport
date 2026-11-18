// content/memberships.ts
// ─────────────────────────────────────────────────────────────────────────────
// LE fichier à modifier pour les ADHÉSIONS au club Athletic Fight Sports.
//
//   • Prix en CENTIMES (2000 = 20 €). Ils sont relus par le SERVEUR au paiement :
//     le navigateur ne peut pas les changer.
//   • Durée : 12 mois glissants à partir du jour du paiement.
//   • Une adhésion « annuelle » donne aussi accès aux séjours sportifs.
// ─────────────────────────────────────────────────────────────────────────────
import type { Text } from './stages'

export type MembershipId = 'sejour' | 'annuelle'

export interface Membership {
  id: MembershipId
  priceCents: number
  name: Text
  description: Text
}

// Durée de validité d'une adhésion, en mois, à partir du paiement
export const MEMBERSHIP_MONTHS = 12

// false = la page /adhesion affiche « bientôt disponible » (paiement fermé).
// En mode test Stripe avec BOOKINGS_TEST_MODE=true, le paiement reste testable.
export const membershipSalesOpen = false

export const memberships: Record<MembershipId, Membership> = {
  sejour: {
    id: 'sejour',
    priceCents: 2000, // 20 €
    name: { fr: 'Adhésion séjours sportifs', en: 'Sports stays membership' },
    description: {
      fr: 'Uniquement pour participer aux séjours sportifs de l’association, pendant 12 mois.',
      en: 'Only for taking part in the association’s sports stays, for 12 months.',
    },
  },
  annuelle: {
    id: 'annuelle',
    priceCents: 25000, // 250 €
    name: { fr: 'Adhésion annuelle – cours toute l’année', en: 'Annual membership – classes all year round' },
    description: {
      fr: 'Accès aux entraînements du club toute l’année, et aux séjours sportifs, pendant 12 mois.',
      en: 'Access to the club’s training sessions all year round, and to the sports stays, for 12 months.',
    },
  },
}

// Date de fin de validité : 12 mois après la date de début, moins un jour
// ('2026-11-18' -> '2027-11-17')
export function membershipEnd(startIso: string): string {
  const d = new Date(`${startIso}T00:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + MEMBERSHIP_MONTHS)
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}
