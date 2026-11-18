// lib/email/member-emails.ts
// E-mails d'une adhésion payée sur la page /adhesion (chacun envoyé UNE fois) :
//   • confirmation à l'adhérent (dans sa langue) ;
//   • notification à l'association (à inscrire au registre des adhérents).
import 'server-only'
import { memberships } from '@/content/memberships'
import { formatDate, formatPrice } from '@/lib/stages/format'
import type { MemberRecord } from '@/lib/memberships'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { getAdminEmail, sendEmail, type Email } from './send'
import { renderEmail } from './templates'

type Column = 'confirmation_sent_at' | 'admin_notified_at'

async function sendOnce(id: string, column: Column, message: Email): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('members')
    .update({ [column]: new Date().toISOString() })
    .eq('id', id)
    .is(column, null)
    .select('id')
  if (error) throw error
  if (!data?.length) return false // déjà envoyé
  const ok = await sendEmail(message)
  if (!ok) await supabase.from('members').update({ [column]: null }).eq('id', id)
  return ok
}

function memberConfirmation(m: MemberRecord): Email {
  const l = m.locale
  const fr = l === 'fr'
  const type = memberships[m.membership_type]
  const until = m.valid_until ? formatDate(m.valid_until, l) : '?'
  const from = m.valid_from ? formatDate(m.valid_from, l) : '?'
  return renderEmail(
    m.email,
    fr ? 'Votre adhésion à Athletic Fight Sports' : 'Your Athletic Fight Sports membership',
    fr ? 'Bienvenue au club ! 🥊' : 'Welcome to the club! 🥊',
    [
      `${fr ? 'Bonjour' : 'Hello'} ${m.first_name},`,
      fr ? 'Merci, votre adhésion est enregistrée :' : 'Thank you, your membership is confirmed:',
    ],
    [
      `${type.name[l]} – ${formatPrice(m.price_cents, 'EUR', l)}`,
      fr ? `Valable du ${from} au ${until}` : `Valid from ${from} to ${until}`,
      type.description[l],
    ],
    [
      fr
        ? 'Pour réserver un séjour sportif, utilisez cette même adresse e-mail : votre adhésion sera reconnue automatiquement.'
        : 'To book a sports stay, use this same email address: your membership will be recognised automatically.',
      fr ? 'Pour toute question, répondez simplement à cet e-mail.' : 'For any question, simply reply to this email.',
    ],
  )
}

function adminNewMember(m: MemberRecord, to: string): Email {
  const type = memberships[m.membership_type]
  return renderEmail(
    to,
    `Nouvelle adhésion – ${m.first_name} ${m.last_name}`,
    'Nouvelle adhésion 🎉',
    ['Une adhésion vient d’être payée sur le site :'],
    [
      `Nom : ${m.first_name} ${m.last_name}`,
      `E-mail : ${m.email}`,
      `Téléphone : ${m.phone ?? '-'}`,
      `Type : ${type.name.fr} (${formatPrice(m.price_cents, 'EUR', 'fr')})`,
      `Validité : du ${m.valid_from} au ${m.valid_until}`,
    ],
    ['À inscrire au registre des adhérents de l’association.'],
  )
}

export async function sendMemberEmails(m: MemberRecord) {
  if (m.booking_id) return // adhésion prise avec un séjour : incluse dans l'e-mail du séjour
  await sendOnce(m.id, 'confirmation_sent_at', memberConfirmation(m))
  const admin = getAdminEmail()
  if (admin) await sendOnce(m.id, 'admin_notified_at', adminNewMember(m, admin))
}
