// messages/en.ts
// All site texts in English. Must have exactly the same keys as fr.ts.
import type { Messages } from './fr'

const en: Messages = {
  meta: {
    title: 'Athletic Fight Sports – MMA, BJJ & Muay Thai club',
    description:
      'Combat sports association founded in 2019 and open to everyone: MMA, BJJ and Muay Thai with a state-certified (BPJEPS) coach.',
  },
  metaPages: {
    articles: 'MMA, BJJ and Muay Thai articles and tips by Athletic Fight Sports.',
    news: 'News from the Athletic Fight Sports association and the MMA world.',
  },
  nav: {
    stages: 'Camps',
    news: 'News',
    articles: 'Articles',
    languageLabel: 'Language',
  },
  home: {
    subtitle: (year: number) => `Combat sports association founded in ${year} 🥊`,
    intro: (disciplines: string) =>
      `${disciplines}: coached sessions led by a certified instructor, open to beginners and experienced fighters alike.`,
    and: 'and',
    ctaStages: 'Our training camps abroad',
    ctaArticles: 'Latest articles',
    ctaNews: 'News',
    facts: {
      foundedLabel: 'Year the association was founded',
      openValue: 'For everyone',
      openLabel: 'Open to everyone, whatever your level',
      diplomaLabel: 'State-certified instructor',
    },
  },
  footer: {
    about: (disciplines: string, year: number) =>
      `Combat sports association (${disciplines}) founded in ${year}, open to everyone.`,
    navigation: 'Navigation',
    contact: 'Contact',
    rights: 'All rights reserved.',
  },
  articles: {
    title: 'MMA & BJJ articles',
    error: 'Articles are temporarily unavailable.',
    empty: 'No articles published yet.',
  },
  news: {
    title: 'News',
    rssTitle: 'MMA news (Sherdog)',
    rssEmpty: 'The news feed is temporarily unavailable.',
  },
  stages: {
    listTitle: 'Our training camps abroad',
    listIntro:
      'One-week MMA, BJJ and Muay Thai sports stays, organised by the association for its members and coached by our certified instructor, with accommodation and meals.',
    listEmpty: 'No camps scheduled at the moment.',
    metaListDescription:
      'MMA, BJJ and Muay Thai sports stays abroad, organised by the Athletic Fight Sports association for its members: training, accommodation, meals and transfers.',
    membersOnly:
      'Stay reserved for members of the association: you become a member when booking, membership is included in the price.',
    seeDetails: 'View camp',
    tbc: 'To be confirmed',
    datesLabel: 'Dates',
    locationLabel: 'Location',
    disciplinesLabel: 'Disciplines',
    placesLabel: 'Spots',
    places: (n: number) => `${n} spots`,
    levelLabel: 'Required level',
    from: 'from',
    perPerson: 'per person',
    priceTbc: 'Price to be confirmed',
    deposit: (amount: string, percent: number) => `${percent}% deposit when booking: ${amount}`,
    balance: (days: number) => `Balance due no later than ${days} days before departure.`,
    included: 'Included',
    notIncluded: 'Not included',
    programTitle: 'Day-by-day programme',
    programIndicative: 'Indicative programme, subject to change.',
    day: (n: number) => `Day ${n}`,
    cancellationTitle: 'Cancellation policy',
    faqTitle: 'FAQ',
    book: 'Book now',
    bookingSoon: 'Bookings opening soon',
    bookingSoonText:
      'Bookings are not open yet. Dates and final details will be published here.',
    full: 'Sold out',
    backToList: '← All camps',
  },
  booking: {
    title: 'Book my spot',
    formule: 'Package',
    firstName: 'First name',
    lastName: 'Last name',
    email: 'Email',
    phone: 'Phone',
    level: 'Your level',
    levels: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
    discipline: 'Main discipline',
    allDisciplines: 'All',
    adult: 'I confirm I am 18 or older.',
    membership:
      'I am a member of the Athletic Fight Sports association, or I become one by booking (membership included in the price of the stay).',
    cgvBefore: 'I have read and accept the ',
    cgvLink: 'terms and conditions of sale',
    cgvAfter: ', including what is not included in the price.',
    submitDeposit: (amount: string) => `Pay the deposit (${amount})`,
    submitting: 'Redirecting to payment…',
    securePayment: 'Secure payment by Stripe. You will be redirected to their payment page.',
    remaining: (n: number) => (n === 1 ? 'Only one spot left!' : `${n} spots left`),
    seatsUnknown: 'Availability is temporarily unavailable.',
    cancelled: 'Payment cancelled: you have not been charged. Your spot is not booked.',
    testBanner: 'TEST MODE: no real payments. Test card: 4242 4242 4242 4242.',
    errors: {
      invalid_form: 'Please check the form fields.',
      booking_closed: 'Bookings are closed for this camp.',
      stage_not_found: 'This camp does not exist.',
      formule_unavailable: 'This package is not available.',
      stage_started: 'This camp has already started.',
      full: 'Sorry, this camp is sold out.',
      server_error: 'Something went wrong. Please try again in a few minutes.',
    },
  },
  confirmation: {
    title: 'Thank you, your payment is confirmed!',
    pendingTitle: 'Payment being verified',
    pendingText: 'Your payment is being processed. You will receive an email as soon as it is confirmed.',
    paid: (amount: string) => `Amount paid: ${amount}`,
    emailSent: (email: string) => `A confirmation email will be sent to ${email}.`,
    balanceInfo: 'You will receive an email with a link to pay the balance before the deadline.',
    back: '← Back to the camp',
  },
  balance: {
    title: 'Balance payment',
    intro: (name: string, stage: string) => `Hello ${name}, here is the balance of your booking for “${stage}”.`,
    total: 'Total price',
    alreadyPaid: 'Already paid',
    remaining: 'Left to pay',
    dueDate: (date: string) => `Due before ${date}.`,
    pay: (amount: string) => `Pay the balance (${amount})`,
    nothingDue: 'Your booking is fully paid. Thank you!',
    invalid: 'This payment link is not valid. Please contact the association.',
    success: 'Thank you, your balance is paid! A confirmation email will be sent to you.',
  },
  legal: {
    mentions: 'Legal notice',
    cgv: 'Terms and conditions',
    privacy: 'Privacy policy',
    draftBanner: 'DRAFT TO BE REVIEWED BY A PROFESSIONAL – this text has not been legally validated yet.',
    updated: (date: string) => `Last updated: ${date}`,
  },
  notFound: {
    title: 'Page not found',
    text: 'This page does not exist or has been moved.',
    back: 'Back to home',
  },
}

export default en
