// content/stages.ts
// ─────────────────────────────────────────────────────────────────────────────
// LE fichier à modifier pour gérer les stages (dates, prix, programme, FAQ…).
//
// Règles simples :
//   • Chaque texte existe en 2 langues : { fr: '...', en: '...' }.
//   • Une valeur inconnue = null  →  le site affiche « À confirmer ».
//   • Les prix sont en CENTIMES (60000 = 600,00 €) : on évite ainsi les
//     erreurs d'arrondi avec les nombres à virgule.
//   • Les dates sont au format 'AAAA-MM-JJ' (ex. '2027-04-10').
//   • Ce fichier est lu aussi par le SERVEUR au moment du paiement (étape 5) :
//     c'est lui qui fait foi pour le prix, jamais le navigateur.
// ─────────────────────────────────────────────────────────────────────────────

export type Text = { fr: string; en: string }

// Le stage est un SÉJOUR SPORTIF organisé par l'association pour ses adhérents
// (ce n'est pas une prestation d'agence de voyage).
// "pack" = séjour sportif complet (entraînements + hébergement + repas + transferts)
// "entrainement_seul" = uniquement les entraînements (option de repli si le
// séjour complet devait relever du régime des voyages à forfait)
export type FormuleId = 'pack' | 'entrainement_seul'

export interface Formule {
  id: FormuleId
  enabled: boolean // false = formule masquée sur le site
  priceCents: number | null // null = prix à confirmer (formule non réservable)
  name: Text
  included: Text[]
}

export interface ProgramDay {
  title: Text
  details: Text[]
}

export interface Stage {
  slug: string // morceau d'URL : /stages/<slug>
  published: boolean // false = stage invisible sur le site
  bookingOpen: boolean // false = bouton « Réserver » désactivé
  title: Text
  summary: Text
  country: Text
  location: Text | null // [À CONFIRMER]
  startDate: string | null // [À CONFIRMER] 'AAAA-MM-JJ'
  endDate: string | null // [À CONFIRMER] 'AAAA-MM-JJ'
  disciplines: string[]
  currency: 'EUR'
  capacity: number // nombre total de places
  depositPercent: number // acompte payé à la réservation
  balanceDueDaysBeforeStart: number // le solde est dû X jours avant le départ
  formules: Formule[]
  notIncluded: Text[]
  requiredLevel: Text | null // [À CONFIRMER]
  cancellationPolicy: Text | null // [À CONFIRMER] (sera repris dans les CGV)
  programIsIndicative: boolean // true = affiche « programme indicatif »
  program: ProgramDay[]
  faq: { question: Text; answer: Text }[]
}

export const stages: Stage[] = [
  {
    slug: 'tunisie',
    published: true,
    // Reste à false tant que les points juridiques ne sont pas vérifiés
    // (voir la liste « À vérifier avant d'ouvrir les ventes »).
    bookingOpen: false,

    title: {
      fr: 'Stage MMA, BJJ & Muay Thaï en Tunisie',
      en: 'MMA, BJJ & Muay Thai Camp in Tunisia',
    },
    summary: {
      fr: 'Un séjour sportif d’une semaine organisé par l’association pour ses adhérents : entraînement intensif encadré par un instructeur diplômé BPJEPS, deux séances par jour, hébergement, repas et transferts aéroport compris.',
      en: 'A one-week sports stay organised by the association for its members: intensive training coached by a state-certified (BPJEPS) instructor, two sessions a day, with accommodation, meals and airport transfers included.',
    },
    country: { fr: 'Tunisie', en: 'Tunisia' },
    location: null, // [À CONFIRMER] ex. { fr: 'Hammamet', en: 'Hammamet' }
    startDate: null, // [À CONFIRMER]
    endDate: null, // [À CONFIRMER]
    disciplines: ['MMA', 'BJJ', 'Muay Thaï'],
    currency: 'EUR',
    capacity: 12, // [À AJUSTER]
    depositPercent: 30,
    balanceDueDaysBeforeStart: 30, // [À CONFIRMER]

    formules: [
      {
        id: 'pack',
        enabled: true,
        priceCents: 60000, // 600 € par personne
        name: { fr: 'Séjour sportif complet', en: 'Full sports stay' },
        included: [
          { fr: 'Tous les entraînements (MMA, BJJ, Muay Thaï)', en: 'All training sessions (MMA, BJJ, Muay Thai)' },
          { fr: 'Hébergement', en: 'Accommodation' },
          { fr: 'Repas', en: 'Meals' },
          { fr: 'Transfert aéroport aller et retour', en: 'Airport transfer (both ways)' },
        ],
      },
      {
        // Option « entraînements seuls » : désactivée par défaut.
        // Pour l'activer : enabled: true + un prix dans priceCents.
        id: 'entrainement_seul',
        enabled: false,
        priceCents: null, // [À CONFIRMER]
        name: { fr: 'Entraînements seuls', en: 'Training only' },
        included: [
          { fr: 'Tous les entraînements (MMA, BJJ, Muay Thaï)', en: 'All training sessions (MMA, BJJ, Muay Thai)' },
        ],
      },
    ],

    notIncluded: [
      {
        fr: 'Le billet de transport jusqu’à la destination (avion, bateau…)',
        en: 'Your travel ticket to the destination (flight, ferry…)',
      },
      {
        fr: 'Les sorties et activités sur place',
        en: 'Outings and activities on site',
      },
    ],

    requiredLevel: null, // [À CONFIRMER] ex. { fr: 'Tous niveaux', en: 'All levels' }
    cancellationPolicy: null, // [À CONFIRMER]

    // Programme type d'une semaine [À CONFIRMER] : à adapter librement.
    programIsIndicative: true,
    program: [
      {
        title: { fr: 'Arrivée', en: 'Arrival' },
        details: [
          { fr: 'Accueil à l’aéroport et transfert', en: 'Airport pick-up and transfer' },
          { fr: 'Installation et dîner de bienvenue', en: 'Check-in and welcome dinner' },
        ],
      },
      {
        title: { fr: 'Muay Thaï & BJJ', en: 'Muay Thai & BJJ' },
        details: [
          { fr: 'Matin : Muay Thaï (technique et paos)', en: 'Morning: Muay Thai (technique and pads)' },
          { fr: 'Après-midi : BJJ (fondamentaux)', en: 'Afternoon: BJJ (fundamentals)' },
        ],
      },
      {
        title: { fr: 'MMA & BJJ', en: 'MMA & BJJ' },
        details: [
          { fr: 'Matin : MMA (lutte contre la cage)', en: 'Morning: MMA (cage wrestling)' },
          { fr: 'Après-midi : BJJ (passages de garde)', en: 'Afternoon: BJJ (guard passing)' },
        ],
      },
      {
        title: { fr: 'Récupération', en: 'Recovery' },
        details: [
          { fr: 'Matin : mobilité et étirements', en: 'Morning: mobility and stretching' },
          { fr: 'Après-midi libre', en: 'Free afternoon' },
        ],
      },
      {
        title: { fr: 'Muay Thaï & MMA', en: 'Muay Thai & MMA' },
        details: [
          { fr: 'Matin : Muay Thaï (clinch)', en: 'Morning: Muay Thai (clinch)' },
          { fr: 'Après-midi : MMA (enchaînements)', en: 'Afternoon: MMA (combinations)' },
        ],
      },
      {
        title: { fr: 'Sparring', en: 'Sparring' },
        details: [
          { fr: 'Matin : sparring encadré par niveau', en: 'Morning: coached sparring by level' },
          { fr: 'Soir : dîner de clôture', en: 'Evening: farewell dinner' },
        ],
      },
      {
        title: { fr: 'Départ', en: 'Departure' },
        details: [{ fr: 'Transfert vers l’aéroport', en: 'Transfer to the airport' }],
      },
    ],

    faq: [
      {
        question: { fr: 'Faut-il être adhérent de l’association ?', en: 'Do I need to be a member of the association?' },
        answer: {
          fr: 'Oui : ce séjour sportif est organisé par l’association pour ses adhérents. Si vous avez déjà une adhésion AFS en cours, utilisez le même e-mail pour réserver. Sinon, vous prenez l’adhésion « séjours sportifs » (20 €, valable 12 mois) au moment de la réservation.',
          en: 'Yes: this sports stay is organised by the association for its members. If you already have a current AFS membership, book with the same email. Otherwise, you take the “sports stays” membership (€20, valid 12 months) when booking.',
        },
      },
      {
        question: { fr: 'Faut-il déjà pratiquer un sport de combat ?', en: 'Do I need combat sports experience?' },
        answer: {
          fr: 'Le niveau requis sera précisé prochainement. Les séances sont adaptées au niveau de chacun.',
          en: 'The required level will be announced soon. Sessions are adapted to each participant’s level.',
        },
      },
      {
        question: { fr: 'Le billet d’avion est-il compris ?', en: 'Is the flight included?' },
        answer: {
          fr: 'Non. Vous réservez vous-même votre billet jusqu’à la destination. Le transfert entre l’aéroport et le lieu du stage est compris.',
          en: 'No. You book your own ticket to the destination. The transfer between the airport and the camp is included.',
        },
      },
      {
        question: { fr: 'Comment se passe le paiement ?', en: 'How does payment work?' },
        answer: {
          fr: 'Vous payez un acompte de 30 % à la réservation. Le solde est à régler avant la date limite indiquée ; un lien de paiement vous est envoyé par e-mail.',
          en: 'You pay a 30% deposit when booking. The balance is due before the stated deadline; a payment link is sent to you by email.',
        },
      },
      {
        question: { fr: 'Quel équipement apporter ?', en: 'What gear should I bring?' },
        answer: {
          fr: 'Gants, protège-tibias, protège-dents, kimono (BJJ) et tenue de sport. La liste détaillée sera envoyée avant le départ.',
          en: 'Gloves, shin guards, mouthguard, gi (BJJ) and sportswear. A detailed list will be sent before departure.',
        },
      },
    ],
  },
]

// ─── Fonctions utilitaires (pas besoin de les modifier) ─────────────────────

export function getPublishedStages(): Stage[] {
  return stages.filter((s) => s.published)
}

export function getStage(slug: string): Stage | undefined {
  return stages.find((s) => s.slug === slug && s.published)
}

// Formules visibles sur le site
export function activeFormules(stage: Stage): Formule[] {
  return stage.formules.filter((f) => f.enabled)
}

// Montant de l'acompte en centimes (ex. 30 % de 60000 = 18000)
export function depositCents(priceCents: number, depositPercent: number): number {
  return Math.round((priceCents * depositPercent) / 100)
}
