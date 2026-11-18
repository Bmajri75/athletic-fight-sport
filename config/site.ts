// config/site.ts
// Toutes les informations générales de l'association, réunies dans UN seul fichier.
// Pour modifier un contact ou un fait affiché sur le site, c'est ici et nulle part ailleurs.
// Les valeurs "[À CONFIRMER]" sont à remplacer par les vraies informations.

export const site = {
  name: 'Athletic Fight Sports',
  shortName: 'AFS',

  // Faits réels affichés sur l'accueil (pas de chiffres inventés)
  facts: {
    foundedYear: 2019,
    openToAll: true,
    instructorDiploma: 'BPJEPS',
  },

  disciplines: ['MMA', 'BJJ', 'Muay Thaï'],

  // null = pas encore renseigné : la ligne n'est pas affichée dans le Footer
  contact: {
    email: null as string | null, // ex. 'contact@athletic-fight-sports.fr' [À CONFIRMER]
    instagram: null as string | null, // ex. 'athleticfightsports' (sans @) [À CONFIRMER]
    youtube: null as string | null, // ex. URL de la chaîne [À CONFIRMER]
    city: null as string | null, // ex. 'Paris' [À CONFIRMER]
  },
} as const;
