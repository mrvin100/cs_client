### CS-13 — Rare gift cards, dressed for each event

**Type:** feat  ·  **Repos:** cs_client  ·  **Dependencies:** CS-12 (merged)  ·  **Size:** L

#### Why

MRVIN100 wants to give, on chosen occasions (Christmas, New Year, the company
anniversary, later a partner's anniversary), a physical card worth several
thousand dollars of engineering: a dedicated team whose MRVIN100 fees are
covered for a few months. The card has to feel rare and valuable, be easy to
hand over in person, and leave a trace of who received it from whom.

#### Decision

Product owner decisions, 27 December 2026:

- **Editions, few cards.** An edition (for example "Noël 2026") has a name, a
  theme, dates and a small number of numbered cards (default 3: 1 Popular,
  2 Starter). Cards are printed and handed over in person.
- **Lower plans only.** A card covers the MRVIN100 fees of the Starter or
  Popular plan, part-time or full-time, for 1 to 3 months. Its value is the
  plan's monthly price on the site × the months, frozen when the card is
  created (2 months full-time: Starter 4,800 $, Popular 11,200 $).
- **Value fixed at creation, revealed at the scan.** The holder scratches the
  card on screen to discover what it holds. No public lottery: a draw, when
  wanted, is done by the admin among the free cards.
- **First activation wins.** Until it is activated a card can be passed on to
  another company. Activation asks who gave the card, and records the holder.
- **Validity.** Activation before the edition's activation deadline, then use
  within the edition's validity (default 6 months).
- **What stays with the client** is listed on the page: hosting, licences,
  third-party services, travel. The card cannot be exchanged for money.
- **The decor follows the event**, on the page and on the printed card:
  Christmas, New Year, anniversary, partner, classic. The page shows the
  current public edition by itself, from its dates.

Technical choices:

- **CMS collections** `gift-editions` and `gift-cards`, readable by editors
  only. Saving an edition creates its missing cards (never deletes one).
- **Codes** of 12 random characters (60 bits, unambiguous alphabet), printed
  with a QR code to `/<locale>/gift/<code>`; card pages are not indexed.
- **History**: every card keeps a dated list of events (created, handed over,
  activated, status changes), filled by the server.
- **Print**: `/print/gift/<code>` renders the front and back at 85 × 55 mm
  for editors signed in to the admin; the browser saves it as PDF.
- **Draw**: a button on the edition opens a random free card.

#### Acceptance criteria

- [ ] An edition saved in the admin creates its numbered cards with code and
      frozen value
- [ ] `/fr/gift` and `/en/gift` show the current edition dressed for its event,
      or the next one, and a field to check a card
- [ ] Scanning a card shows its edition and number, lets the holder reveal the
      value, then activate it once; a second activation is refused
- [ ] The card keeps the giver, the holder and a dated history
- [ ] The print page gives a clean front and back at business card size,
      dressed for the edition's event, with a working QR code
- [ ] The admin can draw a random free card
- [ ] Every text in French and English; keyboard usable; reduced motion
      respected
- [ ] Checked on desktop and phone, in both languages

#### Out of scope

- E-mail notification of an activation (no mail provider yet)
- Online sale of cards; cards for the Premium plan
- A link in the navigation: the page is reached by the card's QR code
- Legal review of the card conditions (draft, to be validated by counsel)
