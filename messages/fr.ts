// messages/fr.ts
// Tous les textes du site en français.
// Le fichier anglais (en.ts) doit avoir EXACTEMENT les mêmes clés :
// TypeScript affiche une erreur s'il en manque une.

const fr = {
  meta: {
    title: 'Athletic Fight Sports – Association de MMA, BJJ et Muay Thaï',
    description:
      'Association de sports de combat fondée en 2019, ouverte à toutes et à tous : MMA, BJJ et Muay Thaï avec un instructeur diplômé BPJEPS.',
  },
  metaPages: {
    articles: 'Articles et conseils MMA, BJJ et Muay Thaï rédigés par Athletic Fight Sports.',
    news: 'Actualités de l’association Athletic Fight Sports et de la planète MMA.',
  },
  nav: {
    stages: 'Stages',
    membership: 'Adhésion',
    news: 'Actualités',
    articles: 'Articles',
    languageLabel: 'Langue',
  },
  home: {
    subtitle: (year: number) => `Association de sports de combat fondée en ${year} 🥊`,
    intro: (disciplines: string) =>
      `${disciplines} : des entraînements encadrés par un instructeur diplômé, ouverts aux débutants comme aux confirmés.`,
    and: 'et',
    ctaStages: 'Nos stages à l’étranger',
    ctaArticles: 'Derniers articles',
    ctaNews: 'Actualités',
    facts: {
      foundedLabel: 'Année de création de l’association',
      openValue: 'Pour tous',
      openLabel: 'Ouverte à toutes et à tous, quel que soit le niveau',
      diplomaLabel: 'Instructeur diplômé d’État',
    },
  },
  footer: {
    about: (disciplines: string, year: number) =>
      `Association de sports de combat (${disciplines}) fondée en ${year}, ouverte à toutes et à tous.`,
    navigation: 'Navigation',
    contact: 'Contact',
    rights: 'Tous droits réservés.',
  },
  articles: {
    title: 'Articles MMA & BJJ',
    error: 'Les articles sont momentanément indisponibles.',
    empty: 'Aucun article publié pour le moment.',
  },
  news: {
    title: 'Actualités',
    rssTitle: 'Actualités MMA (Sherdog, en anglais)',
    rssEmpty: 'Le flux d’actualités est momentanément indisponible.',
  },
  stages: {
    listTitle: 'Nos stages à l’étranger',
    listIntro:
      'Des séjours sportifs de MMA, BJJ et Muay Thaï d’une semaine, organisés par l’association pour ses adhérents et encadrés par notre instructeur diplômé, avec hébergement et repas.',
    listEmpty: 'Aucun stage programmé pour le moment.',
    metaListDescription:
      'Séjours sportifs de MMA, BJJ et Muay Thaï à l’étranger organisés par l’association Athletic Fight Sports pour ses adhérents : entraînements, hébergement, repas et transferts.',
    membersOnly: (fee: string) =>
      `Séjour réservé aux adhérents de l’association : déjà adhérent(e) AFS, ou adhésion « séjours sportifs » à ${fee} (12 mois) lors de la réservation.`,
    seeDetails: 'Voir le stage',
    tbc: 'À confirmer',
    datesLabel: 'Dates',
    locationLabel: 'Lieu',
    disciplinesLabel: 'Disciplines',
    placesLabel: 'Places',
    places: (n: number) => `${n} places`,
    levelLabel: 'Niveau requis',
    from: 'à partir de',
    perPerson: 'par personne',
    priceTbc: 'Prix à confirmer',
    deposit: (amount: string, percent: number) => `Acompte de ${percent} % à la réservation : ${amount}`,
    balance: (days: number) => `Solde à régler au plus tard ${days} jours avant le départ.`,
    included: 'Compris',
    notIncluded: 'Non compris',
    programTitle: 'Programme jour par jour',
    programIndicative: 'Programme indicatif, susceptible d’évoluer.',
    day: (n: number) => `Jour ${n}`,
    cancellationTitle: 'Conditions d’annulation',
    faqTitle: 'Questions fréquentes',
    book: 'Réserver',
    bookingSoon: 'Réservations bientôt ouvertes',
    bookingSoonText:
      'Les réservations ne sont pas encore ouvertes. Les dates et les dernières informations seront publiées ici.',
    full: 'Complet',
    backToList: '← Tous les stages',
  },
  booking: {
    title: 'Réserver ma place',
    formule: 'Formule',
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'E-mail',
    phone: 'Téléphone',
    level: 'Votre niveau',
    levels: { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Confirmé' },
    discipline: 'Discipline principale',
    allDisciplines: 'Toutes',
    adult: 'Je certifie avoir 18 ans ou plus.',
    membershipTitle: 'Adhésion à l’association',
    membershipExisting: 'Je suis déjà adhérent(e) AFS (adhésion en cours) – vérifié avec mon e-mail',
    membershipNew: (fee: string) => `J’adhère pour les séjours sportifs (+${fee}, valable 12 mois)`,
    totalNow: (amount: string) => `Total à payer maintenant : ${amount}`,
    cgvBefore: 'J’ai lu et j’accepte les ',
    cgvLink: 'conditions générales de vente',
    cgvAfter: ', y compris ce qui n’est pas compris dans le prix.',
    submitDeposit: (amount: string) => `Payer l’acompte (${amount})`,
    submitting: 'Redirection vers le paiement…',
    securePayment: 'Paiement sécurisé par Stripe. Vous serez redirigé vers leur page de paiement.',
    remaining: (n: number) => (n === 1 ? 'Plus qu’une place !' : `${n} places restantes`),
    seatsUnknown: 'Disponibilités momentanément indisponibles.',
    cancelled: 'Paiement annulé : aucune somme n’a été prélevée. Votre place n’est pas réservée.',
    testBanner: 'MODE TEST : aucun paiement réel. Carte de test : 4242 4242 4242 4242.',
    errors: {
      invalid_form: 'Merci de vérifier les champs du formulaire.',
      booking_closed: 'Les réservations sont fermées pour ce stage.',
      stage_not_found: 'Ce stage n’existe pas.',
      formule_unavailable: 'Cette formule n’est pas disponible.',
      stage_started: 'Ce stage a déjà commencé.',
      full: 'Désolé, ce stage est complet.',
      not_member:
        'Nous ne trouvons pas d’adhésion en cours avec cet e-mail. Choisissez l’adhésion séjours sportifs, ou utilisez l’e-mail de votre adhésion.',
      server_error: 'Une erreur est survenue. Réessayez dans quelques minutes.',
    },
  },
  confirmation: {
    title: 'Merci, votre paiement est confirmé !',
    pendingTitle: 'Paiement en cours de vérification',
    pendingText: 'Votre paiement est en cours de traitement. Vous recevrez un e-mail dès qu’il sera confirmé.',
    paid: (amount: string) => `Montant payé : ${amount}`,
    emailSent: (email: string) => `Un e-mail de confirmation va être envoyé à ${email}.`,
    balanceInfo: 'Vous recevrez par e-mail un lien pour régler le solde avant la date limite.',
    back: '← Retour au stage',
  },
  balance: {
    title: 'Paiement du solde',
    intro: (name: string, stage: string) => `Bonjour ${name}, voici le solde de votre réservation pour « ${stage} ».`,
    total: 'Prix total',
    alreadyPaid: 'Déjà payé',
    remaining: 'Reste à payer',
    dueDate: (date: string) => `À régler avant le ${date}.`,
    pay: (amount: string) => `Payer le solde (${amount})`,
    nothingDue: 'Votre réservation est entièrement payée. Merci !',
    invalid: 'Ce lien de paiement n’est pas valide. Contactez l’association.',
    success: 'Merci, votre solde est payé ! Un e-mail de confirmation va vous être envoyé.',
  },
  legal: {
    mentions: 'Mentions légales',
    cgv: 'Conditions générales de vente',
    privacy: 'Politique de confidentialité',
    draftBanner:
      'MODÈLE À FAIRE RELIRE PAR UN PROFESSIONNEL – ce texte n’a pas encore de valeur juridique validée.',
    updated: (date: string) => `Dernière mise à jour : ${date}`,
  },
  membership: {
    title: 'Adhérer à Athletic Fight Sports',
    intro:
      'Rejoignez l’association ! L’adhésion est valable 12 mois à partir du jour du paiement. Renouvellement anticipé : la nouvelle période commence à la fin de l’actuelle, sans perdre de jours.',
    metaDescription:
      'Adhésion à l’association Athletic Fight Sports : cours de MMA, BJJ et Muay Thaï toute l’année, ou adhésion séjours sportifs. Paiement en ligne sécurisé.',
    validity: 'Valable 12 mois',
    choose: 'Choisir cette adhésion',
    formTitle: 'Vos informations',
    pay: (amount: string) => `Payer l’adhésion (${amount})`,
    adultsOnly:
      'Adhésion en ligne réservée aux personnes majeures. Pour un mineur, contactez l’association.',
    cgvBefore: 'J’ai lu et j’accepte les ',
    cgvLink: 'conditions générales',
    cgvAfter: ' (adhésions).',
    soon: 'Adhésion en ligne bientôt disponible',
    soonText: 'Le paiement en ligne des adhésions n’est pas encore ouvert. Contactez l’association pour adhérer.',
    cancelled: 'Paiement annulé : aucune somme n’a été prélevée.',
    thanksTitle: 'Merci, bienvenue au club !',
    thanksText: (email: string) =>
      `Votre adhésion est enregistrée. Une confirmation va être envoyée à ${email}.`,
    pendingText: 'Votre paiement est en cours de vérification. Vous recevrez un e-mail dès qu’il sera confirmé.',
    back: '← Retour à l’accueil',
    errors: {
      invalid_form: 'Merci de vérifier les champs du formulaire.',
      closed: 'Le paiement en ligne des adhésions n’est pas encore ouvert.',
      server_error: 'Une erreur est survenue. Réessayez dans quelques minutes.',
    },
  },
  notFound: {
    title: 'Page introuvable',
    text: 'Cette page n’existe pas ou a été déplacée.',
    back: 'Retour à l’accueil',
  },
}

export default fr

// Le "type" des messages est déduit du fichier français
export type Messages = typeof fr
