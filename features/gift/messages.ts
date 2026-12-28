import { DEFAULT_LOCALE, type Locale } from '@/lib/constants';
import { DAYS_PER_MONTH, type GiftCountry, type GiftSchedule, type GiftTheme } from './constants';

export interface GiftMessages {
  seoTitle: string;
  seoDescription: string;
  badge: string;
  themes: Record<GiftTheme, string>;
  countries: Record<GiftCountry, string>;
  countryOnly: (country: string) => string;
  heading: string;
  intro: string;
  kind: (count: number, plan: string, terms: string, credit: string) => string;
  freeCards: (free: number, total: number) => string;
  allHandedOver: string;
  upcoming: (name: string, date: string) => string;
  noEdition: string;
  check: { title: string; text: string; label: string; placeholder: string; submit: string };
  covered: { title: string; items: string[] };
  notCovered: { title: string; items: string[] };
  steps: { title: string; items: string[] };
  terms: { title: string; items: string[]; draft: string };
  card: {
    giftCard: string;
    greeting: (offeredBy: string, recipient: string | null) => string;
    dedication: (recipient: string, offeredBy: string) => string;
    number: (n: number, total: number) => string;
    edition: (name: string) => string;
    scratchHint: string;
    reveal: string;
    credit: (value: string) => string;
    creditLabel: string;
    duration: (days: number) => string;
    schedules: Record<GiftSchedule, string>;
    claimBefore: (date: string) => string;
    validity: (months: number) => string;
    claimed: { title: string; text: string };
    closed: { title: string; text: string };
    notFound: { title: string; text: string };
    back: string;
  };
  form: {
    title: string;
    name: string;
    company: string;
    email: string;
    phone: string;
    givenBy: string;
    givenByHint: string;
    project: string;
    projectHint: string;
    establishedIn: (country: string) => string;
    acceptTerms: string;
    submit: string;
    submitting: string;
    privacy: string;
    privacyLink: string;
    errors: {
      required: string;
      email: string;
      project: string;
      terms: string;
      country: (country: string) => string;
      failed: string;
    };
  };
  success: { title: string; text: (company: string, date: string) => string; book: string };
  print: {
    title: string;
    intro: string;
    formats: { card: string; dl: string };
    howTo: { card: string; dl: string };
    printButton: string;
    scan: string;
    orEnter: string;
    notPublished: string;
  };
}

const months = (days: number) => days / DAYS_PER_MONTH;

export const GIFT_MESSAGES: Record<Locale, GiftMessages> = {
  fr: {
    seoTitle: 'Cartes cadeaux',
    seoDescription:
      "Quelques cartes par an, numérotées et offertes en main propre : jusqu'à un mois d'équipe d'ingénierie dédiée, en crédit de service MRVIN100.",
    badge: 'Carte cadeau',
    themes: {
      christmas: 'Noël',
      new_year: 'Nouvel An',
      anniversary: 'Anniversaire MRVIN100',
      guinea: 'Fête de l’indépendance',
      cameroon: 'Fête de l’Unité',
      partner: 'Édition partenaire',
      classic: 'Édition spéciale',
    },
    countries: { GN: 'Guinée', CM: 'Cameroun' },
    countryOnly: (country) => `Valable pour une entreprise établie en ${country}`,
    heading: 'Une carte rare, offerte en main propre',
    intro:
      'Quelques cartes par an, numérotées, offertes par MRVIN100 à des personnes et des entreprises choisies. Chacune porte un crédit de service : une équipe dédiée sur votre projet, sans payer les frais MRVIN100.',
    kind: (count, plan, terms, credit) =>
      `${count === 1 ? '1 carte' : `${count} cartes`} ${plan} · ${terms} · ${credit}`,
    freeCards: (free, total) =>
      free === 1 ? `Plus qu’1 carte sur ${total} à offrir` : `${free} cartes sur ${total} encore à offrir`,
    allHandedOver: 'Toutes les cartes de cette édition ont trouvé leur destinataire.',
    upcoming: (name, date) => `Prochaine édition : ${name}, à partir du ${date}.`,
    noEdition: 'Aucune édition en cours. Les cartes sont rares : la prochaine sera annoncée ici.',
    check: {
      title: 'Vous avez reçu une carte ?',
      text: 'Scannez le QR code au dos, ou saisissez le code imprimé dessous.',
      label: 'Code de la carte',
      placeholder: 'MRV-XXXX-XXXX-XXXX',
      submit: 'Découvrir ma carte',
    },
    covered: {
      title: 'Ce que couvre le crédit',
      items: [
        'Les frais de service MRVIN100 du pack de la carte : développeurs dédiés et Success Delivery Manager',
        'La durée inscrite sur la carte, à temps plein ou à mi-temps',
        'Le suivi habituel : rapport chaque lundi, démo toutes les deux semaines, remplacement sous 72 h',
      ],
    },
    notCovered: {
      title: 'Ce qui reste à votre charge',
      items: [
        'Hébergement, noms de domaine et licences',
        'Services tiers : paiement, SMS, cartes, API',
        'Déplacements et frais sur site',
        'La suite du projet au-delà du crédit, aux tarifs publiés',
      ],
    },
    steps: {
      title: 'Comment ça marche',
      items: [
        'Scannez la carte',
        'Grattez pour découvrir votre crédit',
        'Activez-la : la première activation l’emporte',
        'Nous vous appelons sous 72 h pour cadrer le projet',
      ],
    },
    terms: {
      title: 'Conditions de la carte',
      items: [
        'Une carte s’active une seule fois, au nom d’une seule entreprise.',
        'Avant activation, elle peut être offerte à une autre personne ou entreprise.',
        'Elle s’active avant la date indiquée, puis le projet démarre dans le délai de validité.',
        'Une carte d’édition nationale n’est valable que pour une entreprise établie dans le pays indiqué.',
        'Le crédit n’est ni échangeable contre de l’argent, ni remboursable, ni cumulable.',
        'Le projet est validé lors d’un appel de cadrage ; MRVIN100 peut refuser un projet illégal ou contraire à ses valeurs.',
      ],
      draft: 'Conditions en cours de validation juridique.',
    },
    card: {
      giftCard: 'Carte cadeau',
      greeting: (offeredBy, recipient) =>
        recipient ? `${recipient}, ${offeredBy} vous offre une carte cadeau` : `${offeredBy} vous offre une carte cadeau`,
      dedication: (recipient, offeredBy) => `Pour ${recipient} · offerte par ${offeredBy}`,
      number: (n, total) => `N° ${n} / ${total}`,
      edition: (name) => `Édition ${name}`,
      scratchHint: 'Grattez pour découvrir votre cadeau',
      reveal: 'Révéler',
      credit: (value) => `${value} de crédit de service`,
      creditLabel: 'de crédit de service',
      duration: (days) => (days % DAYS_PER_MONTH === 0 ? `${months(days)} mois` : `${days} jours`),
      schedules: { full_time: 'temps plein', part_time: 'mi-temps' },
      claimBefore: (date) => `À activer avant le ${date}`,
      validity: (n) => `puis ${n} mois pour démarrer le projet`,
      claimed: {
        title: 'Cette carte a déjà été activée',
        text: 'Si c’est votre entreprise, nous vous appelons sous 72 h. Sinon, rapprochez-vous de la personne qui vous l’a remise.',
      },
      closed: {
        title: 'Cette carte n’est plus active',
        text: 'Sa date d’activation est passée ou elle a été retirée. Écrivez-nous si vous pensez qu’il s’agit d’une erreur.',
      },
      notFound: {
        title: 'Aucune carte ne correspond à ce code',
        text: 'Vérifiez les caractères imprimés au dos de la carte, ou scannez son QR code.',
      },
      back: 'Retour aux cartes cadeaux',
    },
    form: {
      title: 'Activer ma carte',
      name: 'Votre nom',
      company: 'Entreprise ou organisation',
      email: 'E-mail',
      phone: 'Téléphone (WhatsApp de préférence)',
      givenBy: 'Qui vous a remis cette carte ?',
      givenByHint: 'Nom de la personne ou de l’entreprise',
      project: 'Votre projet en quelques lignes',
      projectHint: 'Ce que vous voulez construire, pour qui, et quand.',
      establishedIn: (country) => `Mon entreprise est établie en ${country}`,
      acceptTerms: 'J’ai lu les conditions de la carte',
      submit: 'Activer la carte',
      submitting: 'Activation…',
      privacy: 'Vos coordonnées servent uniquement à organiser votre projet.',
      privacyLink: 'Politique de confidentialité',
      errors: {
        required: 'Champ requis',
        email: 'Adresse e-mail invalide',
        project: 'Décrivez votre projet en quelques phrases (20 caractères minimum)',
        terms: 'Acceptez les conditions pour activer la carte',
        country: (country) => `Cette carte est réservée aux entreprises établies en ${country}.`,
        failed: 'L’activation n’a pas abouti. Réessayez dans un instant.',
      },
    },
    success: {
      title: 'Carte activée',
      text: (company, date) =>
        `Félicitations, ${company}. Le crédit est à votre nom : le projet doit démarrer avant le ${date}. Nous vous appelons sous 72 h, ou réservez votre appel de cadrage dès maintenant.`,
      book: 'Réserver l’appel de cadrage',
    },
    print: {
      title: 'Impression de la carte',
      intro: 'Recto puis verso, à imprimer en recto verso, sans marges, à 100 %.',
      formats: { card: 'Carte de visite · 85 × 55 mm', dl: 'Tiers de A4 · 99 × 210 mm (enveloppe DL)' },
      howTo: {
        card: 'Papier 350 g mat. Une pastille à gratter sur le QR code scelle la carte.',
        dl: 'Papier 300 g. Glissez la carte dans une enveloppe DL ; une pastille à gratter sur le QR code la scelle.',
      },
      printButton: 'Imprimer ou enregistrer en PDF',
      scan: 'Scannez pour découvrir votre cadeau',
      orEnter: 'ou saisissez ce code sur',
      notPublished: 'Seules les cartes d’une édition publiée s’impriment. Publiez l’édition, puis revenez ici.',
    },
  },
  en: {
    seoTitle: 'Gift cards',
    seoDescription:
      'A few numbered cards a year, handed over in person: up to a month of a dedicated engineering team, in MRVIN100 service credit.',
    badge: 'Gift card',
    themes: {
      christmas: 'Christmas',
      new_year: 'New Year',
      anniversary: 'MRVIN100 anniversary',
      guinea: 'Independence Day',
      cameroon: 'National Unity Day',
      partner: 'Partner edition',
      classic: 'Special edition',
    },
    countries: { GN: 'Guinea', CM: 'Cameroon' },
    countryOnly: (country) => `Valid for a company established in ${country}`,
    heading: 'A rare card, handed over in person',
    intro:
      'A few numbered cards a year, given by MRVIN100 to chosen people and companies. Each one carries a service credit: a dedicated team on your project, without paying MRVIN100 fees.',
    kind: (count, plan, terms, credit) => `${count === 1 ? '1 card' : `${count} cards`} ${plan} · ${terms} · ${credit}`,
    freeCards: (free, total) =>
      free === 1 ? `Only 1 of ${total} cards left to give` : `${free} of ${total} cards still to give`,
    allHandedOver: 'Every card of this edition has found its holder.',
    upcoming: (name, date) => `Next edition: ${name}, from ${date}.`,
    noEdition: 'No edition right now. The cards are rare: the next one will be announced here.',
    check: {
      title: 'Received a card?',
      text: 'Scan the QR code on the back, or type the code printed under it.',
      label: 'Card code',
      placeholder: 'MRV-XXXX-XXXX-XXXX',
      submit: 'Discover my card',
    },
    covered: {
      title: 'What the credit covers',
      items: [
        'The MRVIN100 service fees of the card’s plan: dedicated developers and a Success Delivery Manager',
        'The duration written on the card, full-time or part-time',
        'The usual follow-up: a report every Monday, a demo every two weeks, replacement within 72 hours',
      ],
    },
    notCovered: {
      title: 'What stays with you',
      items: [
        'Hosting, domain names and licences',
        'Third-party services: payments, SMS, maps, APIs',
        'Travel and on-site costs',
        'The project beyond the credit, at the published prices',
      ],
    },
    steps: {
      title: 'How it works',
      items: [
        'Scan the card',
        'Scratch it to discover your credit',
        'Activate it: the first activation wins',
        'We call you within 72 hours to scope the project',
      ],
    },
    terms: {
      title: 'Card conditions',
      items: [
        'A card is activated once, in the name of one company.',
        'Until it is activated, it can be passed on to another person or company.',
        'It is activated before the date shown, then the project starts within its validity.',
        'A national edition card is valid only for a company established in the country shown.',
        'The credit cannot be exchanged for money, refunded or combined.',
        'The project is confirmed during a scoping call; MRVIN100 may decline a project that is unlawful or against its values.',
      ],
      draft: 'Conditions under legal review.',
    },
    card: {
      giftCard: 'Gift card',
      greeting: (offeredBy, recipient) =>
        recipient ? `${recipient}, ${offeredBy} is giving you a gift card` : `${offeredBy} is giving you a gift card`,
      dedication: (recipient, offeredBy) => `For ${recipient} · offered by ${offeredBy}`,
      number: (n, total) => `No. ${n} / ${total}`,
      edition: (name) => `${name} edition`,
      scratchHint: 'Scratch to discover your gift',
      reveal: 'Reveal',
      credit: (value) => `${value} in service credit`,
      creditLabel: 'in service credit',
      duration: (days) =>
        days % DAYS_PER_MONTH === 0
          ? months(days) === 1
            ? '1 month'
            : `${months(days)} months`
          : `${days} days`,
      schedules: { full_time: 'full-time', part_time: 'part-time' },
      claimBefore: (date) => `Activate before ${date}`,
      validity: (n) => `then ${n} months to start the project`,
      claimed: {
        title: 'This card has already been activated',
        text: 'If it is your company, we will call you within 72 hours. Otherwise, ask the person who gave it to you.',
      },
      closed: {
        title: 'This card is no longer active',
        text: 'Its activation date has passed or it was withdrawn. Write to us if you think this is a mistake.',
      },
      notFound: {
        title: 'No card matches this code',
        text: 'Check the characters printed on the back of the card, or scan its QR code.',
      },
      back: 'Back to gift cards',
    },
    form: {
      title: 'Activate my card',
      name: 'Your name',
      company: 'Company or organisation',
      email: 'Email',
      phone: 'Phone (WhatsApp preferred)',
      givenBy: 'Who gave you this card?',
      givenByHint: 'Name of the person or company',
      project: 'Your project in a few lines',
      projectHint: 'What you want to build, for whom, and when.',
      establishedIn: (country) => `My company is established in ${country}`,
      acceptTerms: 'I have read the card conditions',
      submit: 'Activate the card',
      submitting: 'Activating…',
      privacy: 'Your details are only used to organise your project.',
      privacyLink: 'Privacy policy',
      errors: {
        required: 'Required',
        email: 'Invalid email address',
        project: 'Describe your project in a few sentences (at least 20 characters)',
        terms: 'Accept the conditions to activate the card',
        country: (country) => `This card is reserved for companies established in ${country}.`,
        failed: 'The activation did not go through. Try again in a moment.',
      },
    },
    success: {
      title: 'Card activated',
      text: (company, date) =>
        `Congratulations, ${company}. The credit is in your name: the project must start before ${date}. We will call you within 72 hours, or book your scoping call now.`,
      book: 'Book the scoping call',
    },
    print: {
      title: 'Printing the card',
      intro: 'Front then back: print double-sided, without margins, at 100%.',
      formats: { card: 'Business card · 85 × 55 mm', dl: 'Third of A4 · 99 × 210 mm (DL envelope)' },
      howTo: {
        card: 'Matt 350 g paper. A scratch-off sticker over the QR code seals the card.',
        dl: '300 g paper. Slip the card into a DL envelope; a scratch-off sticker over the QR code seals it.',
      },
      printButton: 'Print or save as PDF',
      scan: 'Scan to discover your gift',
      orEnter: 'or enter this code at',
      notPublished: 'Only the cards of a published edition can be printed. Publish the edition, then come back.',
    },
  },
};

export function getGiftMessages(locale: string): GiftMessages {
  return GIFT_MESSAGES[locale as Locale] ?? GIFT_MESSAGES[DEFAULT_LOCALE];
}

/** A day written the way the locale writes it ("31 janvier 2027", "January 31, 2027"). */
export function formatGiftDate(value: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value));
}
