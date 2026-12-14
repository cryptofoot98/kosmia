# Kosmia asset registry

## Approved references (do not edit)

`design/reference/{ritual,sky,oracle,elements,journal,my-cosmos}.png` — the six paintings approved on 7 December 2026
(962×1635, the proportions of a 390×664 screen). They are flat images with their text, frame and menu painted in.

## Shipped assets (`public/k/a/`)

| File | Size | What it is | Used by |
|---|---|---|---|
| `s-ritual.webp` | 960×2080 | Ritual scene: morning dome, three arches, moon-phase band, dusk lake | Ritual |
| `s-sky.webp` | 960×2080 | Sky scene: night sky, Sun and nine bodies on their arcs, crescent, lake | Sky |
| `s-oracle.webp` | 960×2080 | Oracle scene: the four-part celestial compass over the sunrise lake | Oracle |
| `s-elements.webp` | 960×2080 | Elements scene: the botanical temple with four alcoves | Elements |
| `s-journal.webp` | 960×2080 | Journal scene: the open book and the Write plaque | Journal |
| `s-cosmos.webp` | 960×2080 | My Cosmos scene: four arched tiles, Settings plaque, the seated woman | My Cosmos |
| `frame-top.webp` | 960×856 | Master frame, upper part: arch, corner ornaments, crescent, top magnolias, side vines | all six |
| `frame-bot.webp` | 960×936 | Master frame, lower part: side vines, bottom magnolias, the navigation plate | all six |
| `frame-side.webp` | 960×8 | The two gold side lines, repeated between the pieces on tall screens | all six |

Navigation icons, the header divider, Sky's constellations and the completion marks are code (SVG/CSS), not images.

## How the artwork was made

The references could not be supplied as layers, so each layer was repainted from its reference with the image model
(`gpt-image-2`, edit mode), keeping every object in place. Scripts are in `tools/kosmia-art/` (they read the key from `.env`):

1. `1-scenes.py` — from each reference: remove the frame, border flowers, crescent, all lettering and the menu; keep the
   plaques blank; Oracle also loses the "Your Readings" book and banner; Journal loses the lantern, crystal, small book
   and teacup, and its Write plaque is placed directly under the bookmark.
2. `2-extend.py` — continue each scene's lake downward (960×1632 → 960×2080) for taller phones.
3. `3-frame.py` — from the Oracle reference: keep only the frame, border, crescent and empty navigation plate, on flat
   magenta, with a slim border that hugs the gold line. Master: `design/source/frame-master.png`.
4. `4-build-scenes.py` — blends scene and extension in the water and writes the `s-*.webp` files.
5. `5-build-frame.py` — keys out the magenta, removes colour spill, fills outside the gold line with Sacred Ivory and
   slices the three frame pieces.

Regenerating any of these changes approved artwork: do it only when asked.

## Ritual sub-pages (`public/k/a/r/`, approved 8 December 2026)

One parchment shared by Whisper, Horoscope, Intention, Unwind and Reflection, rising to just under KOSMIA (styles in
`public/k/rs.css`). Every element is its own transparent layer, newly repainted from the owner's five page designs; all
words, the sign glyph and the completion state are live.

| File | What it is | Used on |
|---|---|---|
| `rp-top.webp` | Torn top edge of the parchment | all five |
| `rp-tile.webp` | Seamless paper with the straight gold side line, repeated down the page | all five |
| `rp-bot.webp` | Vines and magnolia foot, held to the bottom | all five |
| `crown.webp` | Eight-pointed star with two thin gold arcs | Whisper, Intention, Unwind, Reflection |
| `h-head.webp` | Sun with three crescents on each side | Horoscope |
| `h-med.webp` | Empty night-sky medallion with clouds and flowers (live sign glyph on top) | Horoscope |
| `h-moon.webp` | Small moon with a cloud | Horoscope foot |
| `i-lotus.webp` | Lotus in a gold bowl between two candles | Intention |
| `i-feather.webp` | Quill in the writing box | Intention |
| `u-medal.webp` | Moon medallion in clouds | Unwind |
| `u-yes.webp`, `u-partly.webp`, `u-notyet.webp` | The three answer moons | Unwind |
| `u-bowl.webp` | Tea bowl, candle and lavender | Unwind |
| `q-mirror.webp` | Moonlit mirror with lilies | Reflection |
| `q-fl-l.webp`, `q-fl-r.webp` | Faint sprigs in the writing box | Reflection |
| `w-card.webp` | Back of the Whisper card | Whisper |

The light around the Whisper card, the chip icons and the small ornaments are code (SVG/CSS). The paper's edge
darkening is a CSS layer so all five pages share one tone. Made with `tools/kosmia-art/ritual-pages/`:
`6-repaint-layers.py` (each element repainted alone on a flat ground), `7-key-layers.py` (keyed to transparency,
toned with `col.py`), `8-parchment.py` (the three paper layers).

## Sky sub-pages (`public/k/a/s/`, approved 8 December 2026)

Model: `design/reference/sky-body-page.png` (Mercury). One composition for the Moon, the Sun and the eight planets, on
the Ritual parchment; only the body in the arch changes. Every layer is a new painting keyed to transparency.

| File | What it is |
|---|---|
| `arch.webp` | Night-sky arch with orbits, stars and clouds (the clouds fade into the paper with a CSS mask) |
| `br-l.webp`, `br-r.webp` | Magnolia branches either side of the arch |
| `b-moon.webp`, `b-sun.webp`, `b-mercury.webp` … `b-pluto.webp` | The ten bodies (the Moon's phase shadow is drawn live over it) |
| `orn.webp` | Divider: moons, star and tapering lines |
| `p-land.webp`, `p-book.webp`, `p-arm.webp` | The three carousel panels: What's Happening?, What to Do, What It Means for You |
| `t-star.webp` | Gold star at the top of each panel |
| `bowl.webp` | Candle bowl with flowers in the Optional Ritual box |

Boxes, buttons, arrows, dots and icons are code (CSS/SVG, `public/k/sk.css`). Made with `tools/kosmia-art/sky-pages/`:
`9-` and `10-` repaint each element alone on a flat ground (bodies on magenta), `11-` and `12-` key them to transparency.

### Sky chapter pages (`public/k/a/s/sy-*`, approved 12 December 2026)

Models: `design/reference/sky-horoscope-page.png`, `sky-cosmic-event-page.png`, `sky-event-ritual-page.png`,
`sky-saved-events-page.png`, `sky-moon-page.png`, `sky-planets-page.png`, and `sky-overview-with-library-page.png` (the
only model for the Astrology Library). Seven full painted pages, "chapters of one celestial manuscript", under the shared
frame, crescent and KOSMIA, graded to the Ritual ivory. Each page is one 880×1980 painting (sky, title paper, scene,
closing landscape) with a matching repeat strip (`-gap`) that carries the paper as content grows.

| File | What it is |
|---|---|
| `sy-horo`, `sy-event`, `sy-ritual`, `sy-saved`, `sy-moon`, `sy-planets`, `sy-lib` (+ `-gap`) | The seven pages: sign medallion over the valley; the event ring over the waves; armillary, candle and crystals; the almanac and temple; the Moon between mountains; the atlas desk; the library hall |
| `sy-navy`, `sy-horop` | Navy painted panels (Themes, Retrograde Windows; the horoscope reading with lilies and sunrise) |
| `sy-pilln`, `sy-ribbon`, `sy-plaque`, `sy-card`, `sy-retro` | Navy pill, navy ribbon label, scalloped Moon plaque, navy saved-event card, retrograde row |
| `sy-c-overview`, `-love`, `-family`, `-health`, `-career`, `-money` | The six horoscope category medallions |
| `sy-v-shell`, `-ship`, `-lantern`, `-incense`, `-peaks`, `-bowl` | Vignettes for the event chapters, the ritual panel and the Moon panels |
| `sy-m-share`, `-bell`, `-speak`, `-book`, `-scope`, `-star`, `-glass`, `-flame` | Small painted icons for buttons |
| `sy-arch` | The painted arch closing the sign-change list (520 px wide) |

Bars, pills, rows, panels and dividers that already existed (pc-*, rl-*, nm-* from Journal and My Cosmos) are reused as
painted nine-slice pieces; nothing is drawn as a CSS box. The sign figure in the horoscope medallion reuses `c/zn-*`, the
event picture is the event's own live art inside the painted ring, and the Moon disc is drawn live. Made with
`tools/kosmia-art/sky-pages/`: `13-` crops the models, `14-` paints the seven pages, `15-` the eleven pieces, `16-` grades
and keys them; `17-` writes the Sky block of `tools/kosmia-art/oracle-pages/or.css.src`.

## Oracle sub-pages (`public/k/a/o/`, approved 10 December 2026)

Models: `design/reference/oracle-dreams-page.jpg`, `oracle-synchronicity-page.jpg`, `oracle-tarot-page.jpg`. Each page is
ONE continuous painting, 880 pixels wide: the parchment with its darker edges, the scene, flowers, vines, clouds, the
empty boxes, tiles and button, and the closing landscape are painted together, so nothing is joined. No words are painted.

| File | What it is |
|---|---|
| `dr-page.webp` | Dreams: moonlit window, writing box, crescents, button in its clouds, two tiles, sunset landscape |
| `sy-page.webp` | Synchronicity: open book and armillary sphere, climbing vines, two tiles, the Patterns cloudscape, lilies |
| `tt-page.webp` | Tarot: night-sky scene with the three cards, two doors, moon phases, landscape |
| `tt-gap.webp` | A strip of Tarot's own parchment (mirrored rows), repeated behind the spreads list when it opens |
| `kx-page.webp` | Kassandra (model `oracle-kassandra-page.png`): night sky, Kassandra at her table with the crystal ball, parchment, sunrise landscape; the shared frame and KOSMIA are laid over it |
| `kx-gap.webp` | A strip of Kassandra's parchment (mirrored rows), repeated behind the conversation as it grows |

Live on top (`public/k/or.css`, placed in the painting's pixels): titles, share button, lead lines, labels, the dream
text and Speak button, the mood chips (drawn in CSS), all tile and door text, glyphs, links and arrows. The sheet's
torn top is Ritual's (`/k/a/r/rp-top.webp`, used as a mask). Made with `tools/kosmia-art/oracle-pages/`:
`13-paint-pages.py` (each model repainted whole, without text, header or frame), `14-repaint-dreams.py` (Dreams
repainted from a re-spaced layout). `15-paint-kassandra.py` (Kassandra's page). The gold star at the foot of Synchronicity was removed by a masked repaint, since
it would sit half behind the menu bar. `or.css.src` is the stylesheet's source; `build-css.py` builds `or.css`.

Paper colour (11 December 2026): the six Oracle files were graded from the models' golden parchment to the ivory of the
Ritual and Sky sub-pages (centre about 247,227,196, toasting towards the edges), at the owner's request. Only the paper
changed; scenes, blues, golds and landscapes were left as painted. Kassandra's sunlit sand stays slightly warmer.

### Oracle pages II (`oy-*` in `public/k/a/o/`, approved 13 December 2026)

Models: `design/reference/oracle-{sacred-numbers,number-reading,synchronicities,dream-patterns,dream-archive,your-dream}-page.png`.
Full painted pages built like My Numbers: each is ONE painting 880 wide (sky extended above for the shared frame,
crescent and KOSMIA), cut into a top slice, a parchment strip that repeats as the words grow (`oy-*-gap.webp`) and the
closing landscape. No words are painted; the paper is the Ritual ivory.

| File | What it is |
|---|---|
| `oy-num`, `oy-nread`, `oy-sync`, `oy-pat`, `oy-arch`, `oy-dream` (+ `-gap`) | The six pages: woman with the glowing number; the two muses with the disc, ribbon and cartouche; the ruined arch with hourglass, sphere and candle; the floating arches with Moon face and castle; the sleeping owl with books and stair; the house by the sea with the owl and door |
| `oy-in`, `oy-area`, `oy-coin`, `oy-btnm`, `oy-voice`, `oy-scroll`, `oy-cloud` | Input pill, writing box with quill, navy number coin, gold button, voice row, quote scroll, cloud band |
| `oy-feel`, `oy-feel-on`, `oy-f-*` | Feeling pill (and its lit state) with six small feeling icons |
| `oy-stat-moon`, `oy-stat-star`, `oy-div-num`, `oy-div-sync`, `oy-month-a`, `oy-month-b` | Stat medallions, section dividers, month ornaments |
| `oy-fr-oval`, `oy-fr-arch`, `oy-fr-arch2`, `oy-fr-round`, `oy-rb` | Gold frames for the symbol pictures and the round header buttons |
| `oy-i-*` | Small line icons (back, share, eye, again, mic, cards, moon, spark, quill, heart, bin, book) |
| `oy-d-*` | Small line icons for the 33 dream symbols, plus star, spiral and drop |

Live on top: every title, number (the disc and coin show the reader's own number), date, dream text, symbol name,
meaning and button label. Made with `tools/kosmia-art/oracle-pages/`: `16-paint-pages-ii.py` (pages),
`17-paint-pieces-ii.py` (pieces), `18-key-pieces-ii.py` (grading, strips, keyed cut-outs), `19-build-oy-css.py`
(writes the `oy` block of `or.css.src`); helpers `gen14.py`, `grade.py`, `key11.py`, `key12.py`, `key15.py`.

## Elements sub-pages (`public/k/a/e/`, approved 11 December 2026)

Models: `design/reference/elements-herbal-cup-page.png`, `elements-crystals-page.png`, `elements-sacred-smoke-page.png`,
`elements-chakras-page.png`. Same method as Oracle: each page is ONE continuous painting, 880 pixels wide, with no words
painted, and the paper graded to the Ritual ivory.

| File | What it is |
|---|---|
| `hc-page.webp` | Herbal Cup: cup, books, mortar and candle among clouds, scroll, twelve herb tiles, landscape |
| `cr-page.webp` | Crystals (880x2400): crystal cluster, lantern and armillary sphere, scroll with a plain band for the sign's stone, eighteen stone tiles, landscape |
| `sm-page.webp` | Sacred Smoke: night sky, lantern, smoking bowl and bundle, scroll, nine herb tiles, moonlit landscape |
| `ch-page.webp` | Chakras: seated figure with the seven lights, scroll, seven lotus rows, sunrise landscape |
| `st-<id>.webp` (18) | Each crystal alone on transparency, shown beside "For <sign>" on Crystals |
| `hb-<id>.webp` (9) | Each smoke herb alone on transparency, shown beside "For <sign>" on Sacred Smoke |

Live on top (`public/k/or.css`, Elements section): titles, subtitles, the divider ornament, "For <sign>" with the name,
keyword and (Crystals) description, "Explore more", every tile's name and keyword, the chakra rows' names, Sanskrit
names, keywords and arrows, and the closing notes. Made with `tools/kosmia-art/elements-pages/`: `16-paint-pages.py`
(pages and the flat sheets of stones and herbs), `17-key-picks.py` (lifts each stone and herb to transparency),
`18-grade-ivory.py` (matches the paper to the Ritual ivory column by column; also used for the Oracle files). The
Chakras painting came without its first row bar; the second bar was cloned into place, leaving the lotus as painted.

Differences from the models, by design: Crystals keeps all eighteen stones (six rows; the model shows twelve); the
pages are sheets that rise to just under KOSMIA, not full pages.

## Journal sub-pages (`public/k/a/j/`, approved 11 December 2026)

Models: `design/reference/journal-today-page.png`, `journal-my-pages-page.png`, `journal-my-readings-page.png`,
`journal-intentions-gratitude-page.png`, `journal-my-library-page.png`. Each page is one painting, 880 pixels wide, on
the Ritual ivory, with no words painted. Because these pages hold lists that grow, the painting is shown as a top part
and a closing part with a strip of its own paper repeated between them. Every bar, pill, tab, row, panel, divider,
heart and ornament of the models is painted too, as a separate piece on transparency laid under the live words; none
is drawn in CSS.

| File | What it is |
|---|---|
| `td-page.webp`, `td-gap.webp` | Today: open book, quill, candle and flowers, writing paper, closing landscape; and its paper strip |
| `pg-page.webp`, `pg-gap.webp` | My Pages: its scene, paper and closing landscape; paper strip |
| `rd-page.webp`, `rd-gap.webp` | My Readings: its scene, paper and closing landscape; paper strip |
| `pr-page.webp`, `pr-gap.webp` | Intentions & Gratitude: its scene, paper and closing landscape; paper strip |
| `lb-page.webp`, `lb-gap.webp` | My Library: its scene, paper and closing landscape; paper strip |
| `ic-<name>.webp` (9) | Row icons: quill, lotus, moon, moons, sun, star, dove, hourglass, crystal ball |
| `mn-new`, `mn-waxing`, `mn-half`, `mn-full` | The four moons of the next-moon card |
| `or-ribbon`, `or-moons`, `or-peaks` | Ribbon, moon row and the mountains at the foot of the next New Moon card |
| `pc-search` | Search bar with its magnifier |
| `pc-btn`, `pc-quill`, `pc-medal`, `pc-chev` | Wide button and write pill; quill medallion; feather medallion; chevron |
| `pc-row`, `pc-panel`, `pc-line`, `pc-vline` | Reading row; list panel; the lines between a panel's rows and columns |
| `pc-sw`, `pc-swon`, `pc-tab`, `pc-tabon` | The Intentions/Gratitude switch and its chosen side; a tab and a chosen tab |
| `pc-heart`, `pc-heart-o`, `pc-check` | Filled heart, outline heart, ticked box |
| `pc-title`, `pc-div`, `pc-star`, `pc-rule` | Title ornament, star divider, small star, heading line |

Live on top (`public/k/or.css`, Journal section): every title, label, date, count, entry, name and glyph, the writing
fields, and every tap. Made with `tools/kosmia-art/journal-pages/`: `19-paint-pages.py` (pages, icons, moons and
ornaments), `20-key-pages.py` (cuts and keys them), `21-paint-furniture.py` (the bars, pills, tabs, rows, panels and
marks, painted flat and matte from enlarged crops of the models), `22-cut-furniture.py` and
`23-cut-furniture-fixes.py` (lift each piece to transparency; they use `key11.py`). The pieces stretch with their
content by nine-slice (`border-image`), so their painted ends never distort.

Differences from the models, by design: the paper is the Ritual ivory, not the models' golden parchment; the header is
the shared Journal header (daytime sky), not a night sky; Today is a sheet that rises to just under KOSMIA, not a full
page; My Readings keeps "Sort and filter" and Today keeps its "Private · kept as you write" word count, which the
models do not show; the icons for dreams, synchronicities, Kassandra and numbers are new paintings in the same hand;
when a list grows long the paper extends but the edge vines do not repeat.

## My Cosmos sub-pages (`public/k/a/c/`)

### My Cosmic Identity (approved 12 December 2026)

Model: `design/reference/my-cosmos-identity-page.png`. A full page like Kassandra's: one painting, 880 pixels wide, under
the shared frame, crescent and KOSMIA, with the paper graded to the Ritual ivory. Its top and its closing landscape are
shown with a strip of its own paper between them, which grows with the words. Every picture and piece is a painting on
transparency laid under the live words; none is drawn in CSS.

| File | What it is |
|---|---|
| `ci-page.webp` (880x1980) | Night sky, the cloud arch with its gold line and star, the Sun and Moon faces, the scroll curls, plain paper, the sunrise landscape with its path, cypresses and lilies |
| `ci-gap.webp` | A strip of the page's own paper (mirrored rows), repeated as the page grows |
| `ci-sphere`, `ci-crystals`, `ci-peak`, `ci-sea`, `ci-staff` | The section pictures: armillary sphere with lilies, crystals, mountain in clouds, Moon over the sea, caduceus with the Venus sign |
| `zn-<sign>.webp` (12) | The Sun sign's figure for "Your Nature", all in the hand of the model's lion |
| `ci-star`, `ci-line-l`, `ci-line-r` | The divider: a star between two fine lines |
| `ci-panel.webp` | The Elemental Balance panel with its vines, flowers and lavender |
| `tri-<element>.webp` (4), `bar-track`, `bar-<element>.webp` (4) | The four element triangles, the bar track and the four fills |
| `ci-card.webp` | The Life Path card: outline and a leaf spray in each upper corner; it fades into the landscape |

Live on top (`public/k/or.css`, My Cosmic Identity section): title and subtitle, every heading and paragraph, the
element names, percentages, bar lengths and captions (ordered by strength), "How this is worked out", the Life Path
number, name, keywords and text, and the button (the painted pill `/k/a/j/pc-btn.webp`). Made with
`tools/kosmia-art/cosmos-pages/`: `24-paint-identity.py` (page, pictures, sign figures, panel, card, small pieces),
`key12.py` (lengthens the sky, grades the paper with `oracle-pages` grading, lifts each painting to transparency),
`26-cut-pieces.py` (star, lines, triangles, bars).

Differences from the model, by design: text is larger than the model's (which would be about 10px on a phone), so the
page is longer; the upper-corner lilies, arch and crescent are the shared frame's; a swipe grip sits under KOSMIA; the
state without a birth date (not in the model) uses the same page with Journal's painted panel and pill.

### My Birth Chart (approved 12 December 2026)

Model: `design/reference/my-cosmos-birth-chart-page.png`. The same full painted page as My Cosmic Identity, paper graded
to the Ritual ivory, growing with the list.

| File | What it is |
|---|---|
| `bc-page.webp` (880x1980) | Night sky, the scroll with its curled ends, faint botanical drawings at both edges, an empty round of paper for the wheel, the lily with two books (left) and the armillary sphere with crystals (right), plain paper, the sunset landscape with lilies |
| `bc-gap.webp` | A strip of the page's own paper (mirrored rows), repeated as the page grows |
| `bc-tab`, `bc-tabon` | A tab and the chosen tab (gold double line and soft glow), stretched by nine-slice |
| `bc-ar-l`, `bc-ar-r`, `bc-dot`, `bc-doton` | The pager's arrows and dots |
| `bc-lil-l`, `bc-lil-r` | The lilies that flank the foot of the list |

The wheel is the app's layered wheel (`chartWheel` in `public/app.js`): painted sky (`/art/atlas/chart-sky.webp`), the
twelve painted sign figures (`csg-*`) and the centre landscape (`chart-scene.webp`), with planets, house lines and
numbers, AC/MC and retrograde marks drawn live for each person; the ring turns with the Rising sign. The list's panel,
its lines, the dividers and the pill are Journal's and My Cosmic Identity's painted pieces. Made with
`tools/kosmia-art/cosmos-pages/27-paint-chart.py` and `28-lift-chart.py`.

Differences from the model, by design: larger text; the hint sits below the two still lifes; the shared frame's corners
and a swipe grip; the card for a chosen planet, the approximate-time note and the no-birth-date state are kept.

### My Numbers (approved 12 December 2026)

Models: `design/reference/my-cosmos-numbers-home-page.png`, `-life-page.png`, `-name-page.png`, `-year-page.png`. Four
full painted pages in the Identity pattern, paper graded to the Ritual ivory, growing with their content.

| File | What it is |
|---|---|
| `nm-home`, `nm-life`, `nm-name`, `nm-year` (.webp, 880x1980; Personal Year 880x2300) and `nm-*-gap` | The four pages and a strip of each page's own paper |
| `nm-card-lp`, `nm-card-nw` | Numerology's two door cards (Sun disc with landscape; crescent with books), each number live in its disc |
| `nm-medal` | Life Path medallion with lilies; the number is live |
| `nm-i-star`, `-peak`, `-tree`, `-birds`, `-ball`, `-sphere`, `-moon`, `-roses`, `-scroll` | Row medallions and pictures |
| `nm-m-save`, `-find`, `-cal`, `-ring`, `-sun`, `-bow` | Line marks, the number ring, the sun disc and the ribbon bow |
| `nm-tablet`, `nm-table`, `nm-vig`, `nm-stem-l`, `nm-stem-r`, `nm-strip-sun`, `nm-strip-peaks` | Letter tablet (letters live), pinnacles table, year vignette, flower stems, landscape strips |
| `nm-ban-winter`, `-spring`, `-summer`, `-autumn` | The month banner, chosen by month and hemisphere (southern time zones shift by two seasons) |
| `nm-ban-day`, `nm-ban-next`, `nm-ban-univ`, `nm-banf` | The other three banners and the banner frame (from `bc-tabon`, middle cleared) |

Made with `tools/kosmia-art/cosmos-pages/29-prep-numbers.py`, `30-paint-numbers.py`, `31-lift-numbers.py`.

### My Relationships, Connections and the three readings (approved 12 December 2026)

Models: `design/reference/my-cosmos-relationships-list-page.png`, `-empty-`, `-compare-`, `-daniel-`, `-theo-`,
`-remove-page.png`. The list (with its empty and compare states) shares one page; every person shares another. The form,
the Connections hub and the three readings were designed in the same family: invisible threads between universes,
intertwined botanicals, constellations, celestial medallions, antique gold.

| File | What it is |
|---|---|
| `rl-list`, `rl-person` (+ `-gap`) | The list page (armillary sphere, book, candle) and the person page (sunset scene with the navy medallion, the sign live in it) |
| `rl-form`, `rl-hub`, `rl-zod`, `rl-ins`, `rl-cht` (+ `-gap`) | Add/Edit (sphere, books, candle, sealed envelope); Connections (Sun and Moon joined by stars over vines); Zodiac (wheel rising behind hills, two medallions with live signs); Insights (two doves on intertwined blossom); Chart Comparison (two overlapping astrolabe rings) |
| `rl-door1`, `rl-door2`, `rl-door3` | The hub's three door cards |
| `rl-v-sea`, `-flowers`, `-home`, `-olive`, `-roses`, `-stars` | Row vignettes by connection (partner, friend, family, colleague, romantic interest, other) |
| `rl-sel`, `rl-swans`, `rl-empty` | Chosen card in compare (lilies, navy medallion), the swans scene, the empty-state still life |
| `rl-addb`, `rl-birth`, `rl-vine-l`, `rl-vine-r`, `rl-books` | Add Birth Details card, the birth landscape, the vines, the books with crystals |
| `rl-dlg`, `rl-lily-l`, `rl-lily-r` | The confirmation sheet and its lilies |
| `rl-pill`, `rl-box` | The filled gold pill for main actions; the empty tick box (from Journal's `pc-check`) |
| `rl-m-person`, `-heart`, `-cal`, `-clock`, `-pin`, `-bin`, `-pencil`, `-rings`, `rl-i-wheel`, `-birds`, `-moon` | Line marks and experience medallions |

Fields, selects, chips, rows, panels, lines and chevrons are Journal's, Identity's, My Birth Chart's and My Numbers'
painted pieces. Readings open as chapters (the first open); Birth Chart Comparison nests its aspects inside each
planet's chapter. Made with `32-prep-relationships.py`, `33-paint-relationships.py`, `34-lift-relationships.py`,
`35-paint-connections.py`, `36-lift-connections.py`.

## Crystal pages (`public/k/a/e/cx-*`)

Colour rule (owner, 13 December 2026): the background is the same for every stone (the approved lavender scene,
never tinted). Only the stone itself and the medallion icons change: the five tile medallions (Meaning, Uses, Zodiac,
Chakra, Origins) are repainted for each stone in its own colours over the same navy sky and gold rim
(`cx-b-<chapter>-<stone>`, `26-paint-stone-medallions.py` then `key24.py`), shown on the overview tiles and at the top
of each chapter. Never recolour by filter (rejected). Zodiac Affinities shows the app's horoscope sign medallions
(`/art/atlas/sgm-<sign>.webp`) under "Particularly supportive for". All 17 stones have their own five medallions
(Amethyst keeps the originals).
Panels (`cx-card.webp`, `27-paint-panel.py`): a raised ivory card with a lit upper rim, a tan edge and a soft shadow
beneath, as in the model; used as a border-image whose shadow sits outside the box.

Models: `design/reference/elements-crystal-page.png` (the overview) and `elements-crystal-chapters.png` (the six
chapters), both designed for Amethyst only. Every page type is ONE painting made with amethyst; for the other seventeen
stones only the stone was repainted in place and is laid over the shared painting as a layer, so all crystals share
exactly the same composition. Nothing here is used by herbs or chakras.

| File | What it is |
|---|---|
| `cx-home` | The overview: sky, arch, the still life (lantern, books, flowers, armillary sphere), the scroll, six tiles with their medallions, sunset lake |
| `cx-meaning`, `cx-uses`, `cx-zodiac`, `cx-chakra`, `cx-origins`, `cx-care` (+ `-gap`) | The six chapter pages with their scenes (stone on clouds; stone, candle bowl and lavender; stone before the zodiac wheel; the third-eye figure; geodes below mountains; stone in the golden bowl) |
| `cx-<page>-<stone>` | The stone layer for each other crystal on `home`, `meaning`, `uses`, `zodiac`, `origins`, `care` (placed by `CX_POS` in app.js) |
| `cx-chakra-crown`, `-throat`, `-heart`, `-solar-plexus`, `-sacral`, `-root` | The Chakra scene for each other chakra (the page itself is the third eye) |
| `cx-b-meaning`, `-uses`, `-zodiac`, `-chakra`, `-origins`, `-care`, `cx-b-care-<stone>` | The tile medallions as badges for the chapter heads; the Care medallion once for each stone |
| `cx-card` | The pale ivory panel (stretched by its border) |
| `cx-i-*` | Gold line marks: spark, stars, leaf, sun, sit, moon, sprout, pin, check, heart, drop, flame |
| `cx-c-*` | Cleansing vignettes: moon, smoke, selenite, water, sound, earth, sun, wind |
| `cx-z-<sign>` | Twelve constellation medallions |
| `cx-k-<chakra>` | Seven chakra emblems |

Made with `tools/kosmia-art/crystal-pages/` (`20-paint-pages.py`, `gen21.py` stones, `22-paint-pieces.py`,
`23-paint-care-medallions.py`, `key21.py` aligns each repainted stone to its page, `24-grade-and-key.py` grades page
and stone together to the Ritual ivory, `25-build-cx-css.py`). The gold pill, ivory pills, star lines, chevron, back
arrow and hearts are the existing shared pieces.

## My Cosmic Cycles (`public/k/a/c/cy-*`)

Model: `design/reference/cosmos-cycles-page.png`. `cy-cyc` (+ `-gap`) is the page; `cy-card` the row panel; `cy-tl` the
timeline panel; `cy-bar-g` / `-b` / `-v` the bars (antique gold for long chapters, celestial blue for medium);
`cy-dots`, `cy-dotsv`, `cy-tri` the timeline marks; `cy-m-<planet>` nine planet medallions (Pluto its own). Made with
`tools/kosmia-art/cycles-page/`.

## Cosmic Calendar almanac (`public/k/a/s/sy-cal*.webp`, `sy-f-*.webp`)

Model: `design/reference/sky-cosmic-calendar.png`. One painted page of the Sky family (`syCal` in `public/app.js`):
`sy-cal.webp` (880 × 1980: a level navy night sky that carries the title, a low bank of cloud, plain ivory paper graded
to the Ritual ivory) with its paper strip `sy-cal-gap.webp`. Painted new and lifted to layers: the round filter
medallions `sy-f-disc` (ivory) / `sy-f-discon` (navy, chosen) and six line icons `sy-f-<kind>` (their `-on` versions are
the same lines in magnolia for the navy medallion); the raised, aged furniture with its own painted shadow:
`sy-cal-calbox` (calendar and Month Highlights, with corner flourishes), `sy-cal-box` (the chosen day and the next
event) and `sy-cal-card` (event rows and the Moon pills); the chosen-day disc `sy-cal-day`, the
today ring `sy-cal-ring`, the month arrow `sy-cal-arrow`, and four seasonal day banners `sy-cal-<season>` (chosen as on
My Numbers, by month and hemisphere). `sy-cal-hline` / `sy-cal-vline` are the Journal's painted lines cut tight for the
grid. Tabs, dividers and event medallions are the shared Sky furniture. Made with
`tools/kosmia-art/calendar-page/`.

## Earlier assets still in use

`public/v22/` (the previous parchment screens) still serves the art used by pop-ups and
sub-pages. They will be replaced when the sub-pages are redesigned.
