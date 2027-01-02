# Kosmia — permanent project instructions

Kosmia is a personal astrology companion: "Discover yourself. Illuminate your universe." It is a phone-first web app that
can be added to the Home Screen. There is **one Kosmia**, served at `/v3` on kosmia-app.netlify.app; every other address
leads there. Its look was approved on 2 January 2027.

Read before touching anything visual:

- `design/KOSMIA_DESIGN_SYSTEM.md` — the landscape and its light, the glass, colours, type, icons, motion, words
- `design/KOSMIA_SCREEN_SPECIFICATIONS.md` — what the home, each place and each window contains, and where taps lead
- `design/KOSMIA_ASSET_REGISTRY.md` — every painting and how it was made
- `design/reference/` — stills of the approved app (sample chart, 20 January 2027)

`README.md` explains the code, the server side and how to put Kosmia online.

## Where the app is made

- `public/v3/index.html` and the scripts in `public/v3/` are **built**. Never edit them by hand.
  Edit `tools/v3/` and run `python tools/v3/build.py`.
- The paintings in `public/v3/a/` are kept there directly, except `morning.jpg` and the app icons (`tools/v3/base/a/`).
- `public/v2/sw.js` must stay: reminders turned on in the earlier version still arrive through it.
- Earlier versions are whole in the git tag `archive-versions-1-and-2`. Do not bring anything back from there unless asked.
  `design/retired/`, `docs/` and every folder of `tools/kosmia-art/` except `living-landscape/` belong to them.

## What Kosmia is

1. **Astrology first.** Astrology is the identity, self-discovery the value, daily guidance the experience.
2. **Simple, easy to navigate, purposeful.** One home screen, four places (Today, Cosmos, Oracle, My Journey), and windows
   that slide up. Do not add a place, a tab bar or a second home.
3. **A mystical place, never a postcard.** The world is a hidden sanctuary of stargazers. No church, chapel, cross or village.
4. **Real sky, honest words.** Positions are calculated. Meaning is called tradition. Nothing is a prediction.
5. **The first visit is played, not filled in.** Giving one's details and making an account is a small game with something
   to do and something to discover at each step, never a page of text boxes.
6. **Nothing is lost.** No streaks, no deadlines, no lost stars. Stars, journal and found cards are never behind payment.

## Non-negotiable design rules

1. The landscape is the one background. The sky, sun, moon and light follow the hour, and the sun rises and sets when it
   does in the reader's own region. Never give a place or a window its own scenery behind the glass.
2. Everything that floats on it is glass, tinted by the hour. Never parchment, never a flat opaque card.
3. Each window is used in its own way, and is one of three kinds: **immersive**, **functional** or **personal**
   (design system, section 4). Never decorate every window equally.
4. No ornament that is not content: no repeated gold dividers, no floral footers, no decorative frames.
5. No new colours, fonts, icons or decorative styles without the owner's approval. Use what the design system lists.
6. Never remove functionality to fit artwork.
7. Never regenerate or redesign approved artwork unless asked.
8. All interface text is live text, never baked into images. Signs, names, dates and progress are never painted in.
9. No artificial white or ivory fade behind text. Contrast comes from the glass, its tint and the text colour.
10. Keep the soft intensity: no heavy saturation, no orange or neon gold. Blue stays blue; gold stays antique.
11. When something cannot be done faithfully, explain the limitation and propose a solution before any substantial
    creative change.

## Working rules

- Implement and refine what is asked. Do not reinvent, and do not change approved things beside it. Flag side effects.
- Visual changes (layout, colour, artwork): send a preview first and deploy only after the owner says "go ahead".
  Other changes, such as fixes, are deployed directly.
- Before a preview or a deploy, look at the result zoomed in, at 390×664 (the owner's iPhone in Safari) and 390×844,
  at several hours of the day, and **signed out** as well as signed in.
- Playwright's WebKit on Windows does not draw the glass blur. Use Chromium for stills and WebKit for behaviour.
- After every change: commit, push to GitHub and deploy to Netlify, then check the live site.
- Claude writes all text, in the repository and in the app. The image model is used only for artwork.
- Never commit or ship `.env`; never print secrets. The GitHub repository is public.
