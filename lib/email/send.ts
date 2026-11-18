// lib/email/send.ts
// Envoi d'un e-mail avec Resend (https://resend.com). Côté serveur uniquement.
import 'server-only'
import { Resend } from 'resend'

let client: Resend | null = null

export interface Email {
  to: string
  subject: string
  html: string
  text: string
}

// Adresse de l'association : reçoit les notifications et les réponses des clients
export function getAdminEmail(): string | null {
  return process.env.ADMIN_EMAIL || null
}

// Renvoie true si l'e-mail est parti, false sinon (jamais d'exception :
// un e-mail raté ne doit pas faire échouer un paiement).
export async function sendEmail(email: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.warn(`[email] RESEND_API_KEY absente : e-mail NON envoyé « ${email.subject} »`)
    return false
  }
  client ??= new Resend(key)

  try {
    const { error } = await client.emails.send({
      // Tant que le domaine de l'association n'est pas vérifié chez Resend,
      // utiliser l'expéditeur de test "onboarding@resend.dev" (voir .env.example).
      from: process.env.EMAIL_FROM || 'Athletic Fight Sports <onboarding@resend.dev>',
      to: email.to,
      replyTo: getAdminEmail() ?? undefined,
      subject: email.subject,
      html: email.html,
      text: email.text,
    })
    if (error) {
      console.error(`[email] échec « ${email.subject} » :`, error.message)
      return false
    }
    return true
  } catch (err) {
    console.error(`[email] échec « ${email.subject} » :`, err)
    return false
  }
}
