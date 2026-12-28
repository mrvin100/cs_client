### CS-14 — Gift cards: anniversary, timing rules, a short and living page

**Type:** feat  ·  **Repos:** cs_client  ·  **Dependencies:** CS-13 (merged)  ·  **Size:** M

#### Why

The first gift page said too much: a visitor holding a card reads a few words,
not paragraphs. The page should look alive and carry the occasion's culture,
not a generic festive decor. The calendar also needs fixed rules: occasions
must not overlap, an edition ends the day after its occasion, and an unclaimed
card cannot stay valid forever. The MRVIN100 anniversary now has its date.

#### Decision

Product owner decisions, 28 December 2026:

- **MRVIN100 anniversary on 14 October**, theme "anniversary" (lion, cowries,
  gold). No year count in the name ("Anniversaire MRVIN100 2027").
- **Short fixed window.** An edition shows 7 days before its occasion and
  until the day after (Christmas until the 26th, New Year until the 2nd).
  Where two windows touch (Christmas and New Year on 25–26 December), the
  edition that started first stays on show until its end.
- **90 days to activate**, counted from the occasion, editable per edition.
  After that date the card is void.
- **Rendering by device.** A three.js scene (cowries in 3D, the occasion's
  particles, camera parallax) where the device allows it: WebGL 2, at least
  4 GB and 4 cores, no data saver or slow connection. Elsewhere a 2D canvas
  with SVG and Motion; nothing moving with reduced motion. three.js is only
  downloaded by the devices that use it.
- **Festive with an African touch.** Christmas and New Year keep snow and
  sparks, with cowries and a Ndop or bogolan pattern in watermark.
- **Motifs per occasion**, drawn as original line art:
  Cameroon — Grassfields spider, leopard, cowries, star, Ndop pattern;
  Guinea — Nimba, djembe, cowries, indigo (lepi) pattern;
  anniversary — lion, cowries, bogolan pattern.
  The main motif also sits on the card and the printed card.
- **Few words.** Edition badge, "3 cartes. Pas une de plus.", one line of
  offer, a countdown to the occasion, the cards fanned, "Plus que 2 cartes.",
  the code field, Scan · Scratch · Activate, conditions folded.

#### Acceptance criteria

- [x] The calendar holds five occasions, the anniversary on 14 October
- [x] A new edition gets its occasion's day, shows from 7 days before to the
      day after, and is activable until 90 days after the occasion
- [x] Drafts created before this change get the new dates; published editions
      are left alone
- [x] `/gift` reads in about thirty words above the fold, in both languages,
      with a countdown to the occasion and the conditions folded
- [x] Each occasion has its own colours, pattern and motifs on the page, the
      card and the printed card
- [x] 3D on capable devices, 2D on modest ones, still with reduced motion;
      no hydration error in any of the three
- [x] The card's page uses the same living banner; scratch and activation work
- [x] Checked on desktop and phone, in both languages

#### Out of scope

- A share image per occasion with its motif (the share image keeps the
  occasion's colours)
- Photographic or traditional artwork: motifs are simple original drawings
- Legal review of the card conditions (draft, to be validated by counsel)
