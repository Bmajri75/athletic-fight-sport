// lib/stripe.ts
// Client Stripe, utilisable UNIQUEMENT côté serveur (la clé secrète ne doit
// jamais arriver dans le navigateur : "server-only" fait échouer le build sinon).
import 'server-only'
import Stripe from 'stripe'

let client: Stripe | null = null

// La clé secrète vient de .env.local (en local) ou des variables du serveur (en ligne).
export function getStripe(): Stripe {
  if (client) return client
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY manquante (voir .env.example)')

  // Garde-fou : une clé de PRODUCTION (sk_live_ / rk_live_) est refusée tant
  // que STRIPE_ALLOW_LIVE n'est pas explicitement mis à "true".
  if (key.includes('_live_') && process.env.STRIPE_ALLOW_LIVE !== 'true') {
    throw new Error('Clé Stripe LIVE refusée : seul le mode TEST est autorisé (STRIPE_ALLOW_LIVE != true)')
  }

  client = new Stripe(key)
  return client
}

// true si la clé configurée est une clé de test (sk_test_...)
export function isStripeTestMode(): boolean {
  return (process.env.STRIPE_SECRET_KEY ?? '').includes('_test_')
}
