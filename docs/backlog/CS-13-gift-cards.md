### CS-13 — Rare gift cards, dressed and animated for each occasion

**Type:** feat  ·  **Repos:** cs_client  ·  **Dependencies:** CS-12 (merged)  ·  **Size:** L

#### Why

MRVIN100 wants to give, on a few occasions a year, a card that carries a real
service credit: a dedicated team on the holder's project, without MRVIN100
fees, for a set time. The card must feel rare and valuable, live on screen
(snow at Christmas, the national colours on a national day), print well to be
handed over in person, share well as a link, and leave a trace of who
received it from whom. The team's only job should be to publish.

#### Decision

Product owner decisions, 27 and 28 December 2026:

- **Recurring occasions, yearly editions.** Christmas (25 Dec), New Year
  (1 Jan), Guinea Independence Day (2 Oct), Cameroon National Unity Day
  (20 May), and the MRVIN100 anniversary once its date is set. Each year an
  occasion gets its own edition ("Noël 2026", "Noël 2027"…).
- **Created alone, published by a person.** 14 days before an occasion, the
  edition of the year is created as a draft with its cards; the admin
  dashboard signals it; an editor writes each card's recipient and publishes.
  Partner editions can still be created by hand.
- **Three cards, one month each.** By default 2 Starter and 1 Popular, full
  time, 30 days. The duration is set in days per edition (15, 20, 30…).
- **A dollar service credit.** A card shows "$2,400 in service credit": the
  plan's monthly price on the site × days / 30, frozen when the card is
  created. Value fixed at creation, revealed when the holder scratches the
  card on screen. No public lottery: the admin can draw a free card.
- **National editions are national.** A Guinea or Cameroon card is valid only
  for a company established in that country: the card says so and the
  activation asks the holder to confirm it.
- **Personal and sealed.** A card can carry "For Maxime · offered by
  [company]". Its QR code, under a scratch-off sticker, opens the card's page.
- **First activation wins.** Until activated a card can be passed on.
  Activation records the holder and who gave the card; then 6 months to start
  the project.
- **Two print formats**, chosen at each print: business card 85 × 55 mm, or a
  third of A4, 99 × 210 mm, for a DL envelope.

Technical choices:

- **CMS**: global `gift-calendar` (occasions, lead time, default cards),
  collections `gift-editions` (draft/published) and `gift-cards`, editors
  only. Saving an edition creates its missing cards, never deletes one.
- **No scheduler**: the admin dashboard creates the upcoming editions when it
  is opened (idempotent: one edition per occasion and year).
- **Animation**: a 2D canvas of light particles per theme, paused off screen
  and in a hidden tab, absent with reduced motion; a pointer tilt and a foil
  sheen on the cards.
- **Codes** of 12 random characters (60 bits, unambiguous alphabet); card
  pages are personal and not indexed. Draft editions do not exist publicly.
- **Share images** in the edition's decor; a card's image shows the greeting,
  never the credit.
- **History**: every card keeps a dated list of events, filled by the server.

#### Acceptance criteria

- [x] Opening the admin creates the editions of the coming occasions as drafts
      with their numbered cards, once, and lists the drafts to publish
- [x] A card's credit follows the site's prices and its days, frozen at creation
- [x] `/fr/gift` and `/en/gift` show the published edition on show, animated in
      its decor, with its cards, or the next one; and a field to open a card
- [x] A card's page greets the recipient, reveals the credit by scratching,
      activates once; a second activation is refused
- [x] A national card refuses an activation without the country confirmation
- [x] The card keeps the recipient, the giver, the holder and a dated history
- [x] The print page gives front and back in both formats with a working QR
      code, for signed-in editors only
- [x] The admin can draw a random free card
- [x] Share previews for `/gift` and for a card; `/gift` in the sitemap
- [x] Every text in French and English; reduced motion respected
- [x] Checked on desktop and phone, in both languages

#### Out of scope

- E-mail notification of an activation (no mail provider yet)
- Online sale of cards; cards for the Premium plan
- A link in the navigation: the page is reached by the card's QR code
- Client birthdays and partnership anniversaries as automatic occasions
- Legal review of the card conditions (draft, to be validated by counsel)
