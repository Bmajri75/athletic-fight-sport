# Athletic Fight Sports (AFS)

Site de l'association **Athletic Fight Sports** (MMA, BJJ, Muay Thaï), fondée en 2019 :
présentation du club, articles, actualités, **adhésions en ligne** et **séjours sportifs**
à l'étranger organisés par l'association pour ses adhérents (réservation, acompte, solde,
e-mails automatiques).

> ⚠️ **Le site n'est pas encore prêt à vendre.** Stripe est en **mode test** et les ventes
> sont fermées. Voir [À vérifier avant d'ouvrir les ventes](#à-vérifier-avant-douvrir-les-ventes).

---

## Fonctionnalités

| Domaine | Ce que fait le site |
|---|---|
| **Bilingue** | Toutes les pages en `/fr/...` et `/en/...`, sélecteur de langue, anglais par défaut pour les stages |
| **Séjours sportifs** | Liste `/stages`, page détaillée (programme jour par jour, compris / non compris, FAQ) |
| **Réservation** | Acompte de 30 % via Stripe Checkout, places limitées avec verrou en base, solde par lien sécurisé |
| **Adhésions** | Adhésion annuelle (250 €) ou « séjours sportifs » (20 €), valables 12 mois glissants |
| **E-mails** | Confirmation, notification à l'association, demande de solde (J-45), relances, rappel J-7 |
| **Légal** | Mentions légales, CGV, confidentialité : **modèles à faire relire par un professionnel** |
| **SEO** | Titres, descriptions, Open Graph, hreflang FR/EN, `sitemap.xml`, `robots.txt` |

## Technologies

- [Next.js 16](https://nextjs.org) (App Router, TypeScript), React 19, Tailwind CSS
- [Supabase](https://supabase.com) : base de données (réservations, adhésions, articles)
- [Stripe Checkout](https://stripe.com/docs/payments/checkout) : paiements + webhook signé
- [Resend](https://resend.com) : e-mails transactionnels
- pnpm, ESLint 9

---

## Démarrer en local

### 1. Installer

```bash
pnpm install
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env.local
```

Puis remplir `.env.local` (jamais envoyé sur Git) :

| Variable | Où la trouver |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase › Project Settings › API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase › API Keys › **Secret key** (serveur uniquement) |
| `STRIPE_SECRET_KEY` | Stripe (compte de l'association, **mode Test**) › Développeurs › Clés API (`sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Affiché par `stripe listen` (voir plus bas) |
| `STRIPE_ALLOW_LIVE` | Laisser `false` (une clé live est refusée sinon) |
| `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL` | Resend › API Keys ; e-mail de l'association |
| `CRON_SECRET` | Secret aléatoire : `openssl rand -hex 32` |
| `SITE_URL` | `http://localhost:3000` en local |
| `BOOKINGS_TEST_MODE` | `true` pour tester les réservations/adhésions avec une clé de test |

### 3. Préparer la base Supabase

Exécuter **dans l'ordre** les fichiers de [`supabase/migrations/`](supabase/migrations)
(Supabase › SQL Editor) : `001` → `005`.

### 4. Lancer

```bash
pnpm dev
```

Puis, dans un **second terminal**, relayer les webhooks Stripe vers le site local :

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Ouvrir http://localhost:3000. Carte de test : `4242 4242 4242 4242` (date future, n'importe quel code).

### Commandes utiles

```bash
pnpm build   # compilation de production (à lancer avant chaque livraison)
pnpm lint    # vérification du code
```

Tester la tâche quotidienne (relances, rappels) :

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/daily
```

---

## Où modifier quoi ?

| Je veux changer… | Fichier |
|---|---|
| Un stage (dates, prix, programme, FAQ, compris / non compris) | [`content/stages.ts`](content/stages.ts) |
| Les adhésions (prix, textes, ouverture des ventes) | [`content/memberships.ts`](content/memberships.ts) |
| Les pages légales (mentions, CGV, confidentialité) | [`content/legal.ts`](content/legal.ts) |
| Les infos de l'association (contact, SIRET, adresse, hébergeur) | [`config/site.ts`](config/site.ts) |
| Les textes de l'interface FR / EN | [`messages/fr.ts`](messages/fr.ts), [`messages/en.ts`](messages/en.ts) |
| Le contenu des e-mails | [`lib/email/templates.ts`](lib/email/templates.ts) |

Les valeurs inconnues valent `null` ou sont marquées `[À CONFIRMER]` / `[À COMPLÉTER]`
(surlignées en jaune sur les pages légales).

## Structure

```
app/
  [locale]/            pages FR / EN (accueil, stages, adhesion, articles, actualites, légal)
  api/checkout/        création de la réservation + paiement de l'acompte
  api/balance/         paiement du solde
  api/membership/      paiement d'une adhésion
  api/stripe/webhook/  confirmation des paiements (signature vérifiée, idempotent)
  api/cron/daily/      tâche quotidienne protégée par CRON_SECRET
components/            en-tête, pied de page, formulaires
content/               données éditables (stages, adhésions, textes légaux)
lib/                   Stripe, Supabase, e-mails, i18n, SEO
messages/              dictionnaires FR / EN
supabase/migrations/   schéma de la base (à exécuter dans l'ordre)
proxy.ts               ajoute la langue aux URL (/stages -> /en/stages)
```

## Sécurité

- Aucune clé secrète dans le code ni dans Git (`.env.local` est ignoré ; `.env.example` contient des valeurs factices).
- Prix, acompte, adhésion et places sont **toujours recalculés côté serveur**.
- Webhook Stripe : signature vérifiée sur le corps brut, chaque événement traité une seule fois.
- Tables Supabase en RLS **sans règle** : accessibles uniquement par le serveur (clé secrète).
- Mode test Stripe uniquement : une clé `sk_live_` est refusée tant que `STRIPE_ALLOW_LIVE` n'est pas `true`.

---

## À vérifier avant d'ouvrir les ventes

1. **Cadre juridique du séjour** : l'association entre-t-elle dans l'exception associative du Code du tourisme (art. L211-18 : objet non touristique, adhérents uniquement, à titre occasionnel) ? Sinon : immatriculation Atout France, garantie financière, RC professionnelle.
2. **Assurances** : la RC de l'association couvre-t-elle un séjour à l'étranger en sports de combat ?
3. **Conditions d'annulation** : barème, nombre minimum de participants, délai de prévenance.
4. **Mentions obligatoires** : adresse du siège affichée, directeur de la publication, hébergeur, médiateur de la consommation, mention TVA.
5. **Relecture des pages légales** par un professionnel, puis `legal.reviewed: true` dans `config/site.ts`.
6. **Stripe en production** : activer le compte de l'association (SIRET, IBAN), ne garder que la carte bancaire, puis `STRIPE_ALLOW_LIVE=true`.
7. **Domaine et e-mails** : acheter le domaine de l'association, le vérifier chez Resend, changer `EMAIL_FROM`.
8. **Anti-abus** : limiter les tentatives de réservation répétées (blocage de places).
9. **Données de test** : vider les tables `bookings`, `members` et `stripe_events`.
10. **Ouverture** : `bookingOpen: true` (stages) et `membershipSalesOpen = true` (adhésions).

## Mise en ligne (à faire)

Hébergement prévu chez **o2switch** (cPanel › *Setup Node.js App*, Node 24) :
build en mode `standalone`, variables d'environnement sur le serveur, webhook Stripe
de production vers `https://<domaine>/api/stripe/webhook`, et une **tâche cron quotidienne** :

```bash
curl -s -H "Authorization: Bearer <CRON_SECRET>" https://<domaine>/api/cron/daily
```
