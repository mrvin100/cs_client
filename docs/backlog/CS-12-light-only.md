### CS-12 — The site always shows its light theme

**Type:** fix  ·  **Repos:** cs_client  ·  **Dependencies:** CS-11 (merged)  ·  **Size:** S

#### Why

When a visitor's computer or browser is in dark mode, the site switches to
a dark palette that was never adapted to the brand: the shadcn/ui template
default (black, white, cyan). Half the components follow it and half keep the
fixed brand colours, so text becomes hard or impossible to read:

- the navbar logo is white on the beige background (contrast 1.09:1);
- "Réserver un appel" is black on cyan (1.40:1), "Voir nos tarifs" turns cyan;
- outline buttons ("Réserver un appel découverte", "Voir la démo") are white
  on a light background;
- the story, privacy and terms pages become a black block inside the beige
  frame, with cyan links and a title half at 25 % opacity
  (59 of 79 texts under 4.5:1 on the privacy page).

A hidden theme switch, labelled in English only, is left in the layout.

#### Decision

Product owner decision, 27 December 2026: **option A, light only.** The site
ignores the system setting and shows exactly today's light rendering
everywhere. A brand dark theme (option B) may come later as its own story.

Technical choices:

- `next-themes` and its provider are removed: nothing sets the `dark` class
  any more, so the `dark:` utilities of the shadcn/ui primitives never apply.
- The `dark` variant stays bound to the `.dark` class: without it, Tailwind
  would fall back to the system preference.
- The unused `.dark` palette and the hidden theme switch are deleted.
- `color-scheme: light` (CSS and the viewport meta) keeps the browser's own
  form controls and scrollbars light.
- The toaster uses its light theme.

#### Acceptance criteria

- [x] With the system in dark mode, every page renders exactly as in light
      mode (pixel comparison, desktop and phone)
- [x] The light rendering is unchanged (pixel comparison with the current site)
- [x] No theme switch, `next-themes` or dark palette left in the code
- [x] Lint, typecheck and build pass

#### Out of scope

- A dark theme in the brand colours (option B)
- The Payload admin, which keeps its own theme setting
