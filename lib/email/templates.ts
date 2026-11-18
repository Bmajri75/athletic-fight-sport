// lib/email/templates.ts
// Contenu des e-mails automatiques.
//   • e-mails CLIENT : dans la langue choisie lors de la réservation (fr / en) ;
//   • e-mails ASSOCIATION : en français.
// Pour modifier un texte, c'est ici. Les montants et dates viennent de la base.
import 'server-only'
import type { Stage } from '@/content/stages'
import type { Locale } from '@/lib/i18n/config'
import { formatDate, formatDateRange, formatPrice, tr } from '@/lib/stages/format'
import type { Email } from './send'

// Une réservation telle qu'enregistrée dans Supabase (colonnes utiles aux e-mails)
export interface BookingRecord {
  id: string
  stage_slug: string
  formule: string
  locale: Locale
  first_name: string
  last_name: string
  email: string
  phone: string
  level: string
  discipline: string
  cgv_version: string
  membership_option: 'existing' | 'sejour'
  membership_fee_cents: number
  status: string
  price_cents: number
  amount_paid_cents: number
  balance_due_date: string | null
  balance_token: string
  created_at: string
}

// Les noms saisis par les visiteurs sont "échappés" : impossible d'injecter du HTML
function esc(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

// Mise en page commune (simple, lisible dans tous les logiciels de messagerie)
function layout(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f3f4f6;font-family:Arial,sans-serif;color:#111827">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:8px">
<tr><td style="background:#111827;color:#ffffff;padding:20px 24px;font-size:20px;font-weight:bold">
<span style="color:#ef4444">Athletic</span> <span style="color:#3b82f6">Fight Sports</span></td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.6">
<h1 style="font-size:20px;margin:0 0 16px">${esc(title)}</h1>
${body}
</td></tr></table></td></tr></table></body></html>`
}

function button(href: string, label: string): string {
  return `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#ef4444;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold">${esc(label)}</a></p>`
}

function list(items: string[]): string {
  return `<ul style="padding-left:20px;margin:8px 0">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
}

// Version texte brut (affichée par les messageries qui n'affichent pas le HTML)
function toText(html: string): string {
  return html
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g, '$2 : $1')
    .replace(/<li>/g, '- ')
    .replace(/<\/(p|h1|li|tr|ul)>/g, '\n')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function email(to: string, subject: string, title: string, body: string): Email {
  const html = layout(title, body)
  return { to, subject, html, text: toText(html) }
}

// E-mail simple : paragraphes + liste + paragraphes (textes échappés automatiquement)
export function renderEmail(to: string, subject: string, title: string, before: string[], items: string[], after: string[]): Email {
  const p = (lines: string[]) => lines.map((l) => `<p>${esc(l)}</p>`).join('')
  return email(to, subject, title, `${p(before)}${items.length ? list(items) : ''}${p(after)}`)
}

// ─── Petits utilitaires ─────────────────────────────────────────────────────

function money(cents: number, stage: Stage, locale: Locale) {
  return formatPrice(cents, stage.currency, locale)
}

function datesText(stage: Stage, locale: Locale) {
  return formatDateRange(stage.startDate, stage.endDate, locale) ?? (locale === 'fr' ? 'à confirmer' : 'to be confirmed')
}

function formuleName(stage: Stage, booking: BookingRecord) {
  const f = stage.formules.find((x) => x.id === booking.formule)
  return f ? tr(f.name, booking.locale) : booking.formule
}

function includedLists(stage: Stage, booking: BookingRecord): string {
  const l = booking.locale
  const f = stage.formules.find((x) => x.id === booking.formule)
  const included = (f?.included ?? []).map((i) => tr(i, l))
  const notIncluded = stage.notIncluded.map((i) => tr(i, l))
  return `<p style="margin:16px 0 0"><strong>${l === 'fr' ? 'Compris' : 'Included'}</strong></p>${list(included)}
<p style="margin:8px 0 0"><strong>${l === 'fr' ? 'Non compris' : 'Not included'}</strong></p>${list(notIncluded)}`
}

// ─── E-mails CLIENT ─────────────────────────────────────────────────────────

// Confirmation après l'acompte (ou le paiement total)
export function confirmationEmail(stage: Stage, b: BookingRecord): Email {
  const l = b.locale
  const remaining = b.price_cents - b.amount_paid_cents
  const due = b.balance_due_date ? formatDate(b.balance_due_date, l) : null
  const fr = l === 'fr'

  const summary = list([
    `${fr ? 'Stage' : 'Camp'} : ${tr(stage.title, l)}`,
    `${fr ? 'Dates' : 'Dates'} : ${datesText(stage, l)}`,
    `${fr ? 'Formule' : 'Package'} : ${formuleName(stage, b)}`,
    b.membership_option === 'sejour'
      ? `${fr ? 'Adhésion séjours sportifs (12 mois)' : 'Sports stays membership (12 months)'} : ${money(b.membership_fee_cents, stage, l)} ${fr ? 'payée' : 'paid'}`
      : fr
        ? 'Adhésion : déjà adhérent(e) de l’association'
        : 'Membership: already a member of the association',
    `${fr ? 'Prix total' : 'Total price'} : ${money(b.price_cents, stage, l)}`,
    `${fr ? 'Déjà payé pour le séjour' : 'Paid for the stay'} : ${money(b.amount_paid_cents, stage, l)}`,
    ...(remaining > 0 ? [`${fr ? 'Reste à payer' : 'Balance due'} : ${money(remaining, stage, l)}`] : []),
  ])

  const balanceInfo =
    remaining > 0
      ? `<p>${
          fr
            ? `Le solde de ${esc(money(remaining, stage, l))} est à régler ${due ? `avant le <strong>${esc(due)}</strong>` : 'avant la date limite qui vous sera communiquée'}. Vous recevrez un e-mail avec un lien de paiement sécurisé quelques semaines avant.`
            : `The balance of ${esc(money(remaining, stage, l))} is due ${due ? `before <strong>${esc(due)}</strong>` : 'before the deadline that will be sent to you'}. You will receive an email with a secure payment link a few weeks before.`
        }</p>`
      : `<p>${fr ? 'Votre stage est entièrement payé.' : 'Your camp is fully paid.'}</p>`

  const body = `<p>${fr ? 'Bonjour' : 'Hello'} ${esc(b.first_name)},</p>
<p>${fr ? 'Merci ! Votre réservation est confirmée.' : 'Thank you! Your booking is confirmed.'}</p>
${summary}
${balanceInfo}
${includedLists(stage, b)}
<p style="color:#6b7280;font-size:13px">${
    fr
      ? `Réservation n° ${esc(b.id.slice(0, 8))} · Conditions générales de vente acceptées (version ${esc(b.cgv_version)}). Pour toute question, répondez simplement à cet e-mail.`
      : `Booking no. ${esc(b.id.slice(0, 8))} · Terms and conditions accepted (version ${esc(b.cgv_version)}). For any question, simply reply to this email.`
  }</p>`

  return email(
    b.email,
    fr ? `Réservation confirmée – ${tr(stage.title, l)}` : `Booking confirmed – ${tr(stage.title, l)}`,
    fr ? 'Réservation confirmée ✅' : 'Booking confirmed ✅',
    body,
  )
}

// Demande de solde (reminder = 0 pour la 1re demande, 1 et 2 pour les relances)
export function balanceRequestEmail(stage: Stage, b: BookingRecord, link: string, reminder: number): Email {
  const l = b.locale
  const fr = l === 'fr'
  const remaining = money(b.price_cents - b.amount_paid_cents, stage, l)
  const due = b.balance_due_date ? formatDate(b.balance_due_date, l) : null
  const prefix = reminder > 0 ? (fr ? 'Rappel : ' : 'Reminder: ') : ''

  const body = `<p>${fr ? 'Bonjour' : 'Hello'} ${esc(b.first_name)},</p>
<p>${
    fr
      ? `Votre stage « ${esc(tr(stage.title, l))} » (${esc(datesText(stage, l))}) approche ! Il reste <strong>${esc(remaining)}</strong> à régler${due ? ` avant le <strong>${esc(due)}</strong>` : ''}.`
      : `Your camp “${esc(tr(stage.title, l))}” (${esc(datesText(stage, l))}) is coming up! <strong>${esc(remaining)}</strong> is left to pay${due ? ` before <strong>${esc(due)}</strong>` : ''}.`
  }</p>
${button(link, fr ? `Payer le solde (${remaining})` : `Pay the balance (${remaining})`)}
<p style="color:#6b7280;font-size:13px">${
    fr
      ? 'Ce lien est personnel : ne le partagez pas. Si vous avez déjà payé, ignorez cet e-mail.'
      : 'This link is personal: do not share it. If you have already paid, please ignore this email.'
  }</p>`

  return email(
    b.email,
    `${prefix}${fr ? 'Solde à régler' : 'Balance due'} – ${tr(stage.title, l)}`,
    fr ? 'Paiement du solde' : 'Balance payment',
    body,
  )
}

// Reçu après le paiement du solde
export function balancePaidEmail(stage: Stage, b: BookingRecord): Email {
  const l = b.locale
  const fr = l === 'fr'
  const body = `<p>${fr ? 'Bonjour' : 'Hello'} ${esc(b.first_name)},</p>
<p>${
    fr
      ? `Nous avons bien reçu le solde. Votre stage « ${esc(tr(stage.title, l))} » est entièrement payé (${esc(money(b.amount_paid_cents, stage, l))}).`
      : `We have received your balance payment. Your camp “${esc(tr(stage.title, l))}” is fully paid (${esc(money(b.amount_paid_cents, stage, l))}).`
  }</p>
<p>${fr ? 'Vous recevrez un rappel avec les informations pratiques quelques jours avant le départ.' : 'You will receive a reminder with practical information a few days before departure.'}</p>`
  return email(
    b.email,
    fr ? `Solde reçu – ${tr(stage.title, l)}` : `Balance received – ${tr(stage.title, l)}`,
    fr ? 'Solde reçu, merci ! ✅' : 'Balance received, thank you! ✅',
    body,
  )
}

// Rappel avant le départ
export function departureReminderEmail(stage: Stage, b: BookingRecord): Email {
  const l = b.locale
  const fr = l === 'fr'
  const place = stage.location ? `${tr(stage.location, l)}, ${tr(stage.country, l)}` : tr(stage.country, l)
  const body = `<p>${fr ? 'Bonjour' : 'Hello'} ${esc(b.first_name)},</p>
<p>${
    fr
      ? `Plus que quelques jours avant le stage « ${esc(tr(stage.title, l))} » à ${esc(place)} (${esc(datesText(stage, l))}) !`
      : `Only a few days left before the camp “${esc(tr(stage.title, l))}” in ${esc(place)} (${esc(datesText(stage, l))})!`
  }</p>
<p><strong>${fr ? 'À ne pas oublier' : 'Do not forget'}</strong></p>
${list(
  fr
    ? [
        'Envoyez-nous vos horaires de vol (réponse à cet e-mail) pour le transfert aéroport',
        'Pièce d’identité / passeport valide',
        'Gants, protège-tibias, protège-dents, kimono (BJJ) et tenues de sport',
      ]
    : [
        'Send us your flight times (reply to this email) for the airport transfer',
        'Valid ID / passport',
        'Gloves, shin guards, mouthguard, gi (BJJ) and sportswear',
      ],
)}
${includedLists(stage, b)}
<p>${fr ? 'À très vite sur le tapis ! 🥊' : 'See you soon on the mats! 🥊'}</p>`
  return email(
    b.email,
    fr ? `J-7 : votre stage approche – ${tr(stage.title, l)}` : `7 days to go – ${tr(stage.title, l)}`,
    fr ? 'Votre stage approche !' : 'Your camp is coming up!',
    body,
  )
}

// ─── E-mails ASSOCIATION (en français) ──────────────────────────────────────

export function adminNewBookingEmail(stage: Stage, b: BookingRecord, to: string, seatsLeft: number | null): Email {
  const body = `<p>Nouvelle réservation pour <strong>${esc(stage.title.fr)}</strong>.</p>
${list([
  `Nom : ${b.first_name} ${b.last_name}`,
  `E-mail : ${b.email}`,
  `Téléphone : ${b.phone}`,
  `Niveau : ${b.level} · Discipline : ${b.discipline}`,
  `Formule : ${formuleName(stage, { ...b, locale: 'fr' })}`,
  `Payé : ${money(b.amount_paid_cents, stage, 'fr')} sur ${money(b.price_cents, stage, 'fr')}`,
  `Langue du client : ${b.locale}`,
  b.membership_option === 'sejour'
    ? `Adhésion séjours sportifs payée (${money(b.membership_fee_cents, stage, 'fr')}) → à inscrire au registre des adhérents`
    : 'Adhésion : déjà adhérent(e) (vérifié avec l’e-mail)',
  `Places restantes : ${seatsLeft ?? 'inconnu'} / ${stage.capacity}`,
])}
<p style="color:#6b7280;font-size:13px">Réservation ${esc(b.id)}</p>`
  return email(to, `Nouvelle réservation – ${b.first_name} ${b.last_name}`, 'Nouvelle réservation 🎉', body)
}

export function adminBalancePaidEmail(stage: Stage, b: BookingRecord, to: string): Email {
  const body = `<p><strong>${esc(b.first_name)} ${esc(b.last_name)}</strong> a payé le solde pour « ${esc(stage.title.fr)} ».</p>
<p>Total payé : ${esc(money(b.amount_paid_cents, stage, 'fr'))}.</p>`
  return email(to, `Solde payé – ${b.first_name} ${b.last_name}`, 'Solde payé ✅', body)
}

export function adminOverdueEmail(stage: Stage, b: BookingRecord, to: string): Email {
  const body = `<p>Le solde de <strong>${esc(b.first_name)} ${esc(b.last_name)}</strong> pour « ${esc(stage.title.fr)} » n’est pas payé alors que la date limite (${esc(b.balance_due_date ?? '?')}) est passée.</p>
${list([
  `Reste à payer : ${money(b.price_cents - b.amount_paid_cents, stage, 'fr')}`,
  `E-mail : ${b.email}`,
  `Téléphone : ${b.phone}`,
])}
<p>La réservation n’est <strong>pas</strong> annulée automatiquement : à vous de contacter la personne et de décider (selon les CGV).</p>`
  return email(to, `⚠️ Solde en retard – ${b.first_name} ${b.last_name}`, 'Solde en retard', body)
}
