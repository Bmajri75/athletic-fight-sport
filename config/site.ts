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
    email: 'athletic.fight.sport@gmail.com' as string | null,
    instagram: null as string | null, // ex. 'athleticfightsports' (sans @) [À CONFIRMER]
    youtube: null as string | null, // ex. URL de la chaîne [À CONFIRMER]
    city: null as string | null, // ex. 'Paris' [À CONFIRMER]
  },

  // Identité légale (avis de situation SIRENE du 12/11/2026), utilisée par
  // les mentions légales, les CGV et la politique de confidentialité.
  // null = à compléter : la page affiche alors un repère jaune « [À COMPLÉTER] ».
  legal: {
    // Passer à true UNIQUEMENT quand un professionnel a relu les 3 pages :
    // le bandeau « Modèle à faire relire » disparaît alors du site.
    reviewed: false,
    name: 'Athletic Fight Sports',
    form: 'Association déclarée (loi du 1er juillet 1901)',
    rna: 'W941016111',
    siret: '942 028 762 00014',
    // Adresse du siège affichée publiquement. [À CHOISIR] : adresse du siège
    // actuel (appartement privé) ou adresse de domiciliation.
    address: null as string | null,
    email: 'athletic.fight.sport@gmail.com',
    // Directeur de la publication : en général le/la président(e). [À COMPLÉTER]
    publicationDirector: null as string | null,
    // Hébergeur du site (obligatoire dans les mentions légales). [À VÉRIFIER sur o2switch.fr]
    host: {
      name: 'o2switch',
      address: null as string | null,
      phone: null as string | null,
    },
    // Médiateur de la consommation (obligatoire pour vendre à des particuliers). [À DÉSIGNER]
    mediator: null as string | null,
  },
} as const;
