# Kosmia — permanent project instructions

Kosmia is a mystic astrology PWA (app in `public/`, live at kosmia-app.netlify.app). Its artistic identity is **frozen**
(7 December 2026). Read these before touching anything visual:

- `design/KOSMIA_DESIGN_SYSTEM.md` — palette, type, frame, header, navigation, motion
- `design/KOSMIA_SCREEN_SPECIFICATIONS.md` — what each of the six places contains and where its taps lead
- `design/KOSMIA_ASSET_REGISTRY.md` — every approved artwork and shared asset, and how each was made
- `design/reference/` — the six approved paintings (the master visual references)
- `public/k/tokens.css` — the design tokens

## Non-negotiable design rules

1. Every main screen keeps its own central artwork and composition; never copy one screen's composition onto another.
2. All screens share exactly the same permanent framework: gold frame, botanical border, header, bottom navigation.
   These exist once (`public/k/shell.*`, `public/k/a/frame-*.webp`); never recreate them per screen.
3. No generic dashboard components, card stacks or conventional app layouts. Interactive elements live inside the illustration.
4. No new colours, fonts, icons or decorative styles without the owner's approval. Use the tokens.
5. Never remove functionality to fit artwork.
6. Never regenerate or redesign approved artwork unless asked.
7. No artificial white or ivory fade behind text. Contrast comes from colour, position and naturally painted backgrounds.
8. Keep the soft intensity: no heavy saturation, no orange or neon gold. Blue stays blue; gold stays antique.
9. All interface text is live text, never baked into images. Dynamic information (sign, progress, names) is never painted in.
10. When something cannot be done faithfully, explain the limitation and propose a solution before any substantial creative change.

## Working rules

- Implement, standardise, refine. Do not reinvent.
- Visual changes: preview first (WebKit, 390×664 and 390×844), deploy only after the owner says "go ahead".
- Change only what was asked; flag side effects.
- Sub-pages inherit their parent place's identity with their own composition; never reuse a parent's artwork with new text.
- Claude writes all text; the image model is used only for artwork.
- Never commit or ship `.env`; never print secrets.
