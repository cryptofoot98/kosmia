# Kosmia asset registry

Every picture the app at `/v3` uses, and how it was made. Paths are inside `public/v3/a/` unless given in full.

**Regenerating any of these changes approved artwork. Do it only when asked.**

## The landscape (`s/`)

| File | Size | What it is |
|---|---|---|
| `land-day.webp`, `land-gold.webp`, `land-night.webp` | 960×1440 | The same land painting in three lights, with a transparent sky |
| `land-lights.webp` | 640×960 | Only the lamps, lanterns and lit windows; added at night |
| `water.webp` | 512×768 | The shape of the water, so that only it moves and glitters |
| `sky-dawn.webp`, `sky-day.webp`, `sky-gold.webp`, `sky-night.webp` | 1024×1024 | Four painted skies that fade into one another |
| `sun.webp`, `moon.webp` | 480, 420 | The painted sun and full Moon. The app lights the Moon to its real phase |
| `cloud-1.webp` … `cloud-6.webp` | about 450–500 wide | Six loose clouds that drift |

The skies, sun and Moon were painted for the previous version, approved there and carried over.

## Icons (`i/`)

| Files | Size | What they are |
|---|---|---|
| `aries` … `pisces` | 320×320 | Twelve zodiac medallions: gold figure, navy enamel, gold rim |
| `sun`, `moon`, `mercury`, `venus`, `mars`, `jupiter`, `saturn`, `uranus`, `neptune`, `pluto` | 320×320 | Ten planets as painted orbs |
| `rising`, `star` | 320×320 | The Rising sign; a star or event |
| `today`, `cosmos`, `oracle`, `journey` | 176×176 | The four places: sunrise, armillary sphere, amethyst, constellation |
| `kassandra`, `profile` | 176×176 | Eye with rays; cameo |
| `lily`, `compass`, `evening`, `lantern` | 176×176 | Intention, quest, evening reflection, quiet pause |
| `wheel`, `orbit`, `almanac`, `moons`, `rings` | 176×176 | Birth chart, transits, calendar, lunar journey, relationships |
| `cards`, `journal`, `mirror`, `casket`, `feather` | 176×176 | Ask the cards, journal, Soul Portrait, collection, Whisper and writing |
| `key`, `bell`, `gem`, `scroll` | 176×176 | Account, reminder, Kosmia+, About |
| `back` | 480×720 | The back of every card |

Which icon stands for what is set in `tools/v3/paint.js` (`ACT_PIC`, `KIND_PIC`, `CARD_PIC`) and `tools/v3/windows.js` (`SMALL`).

## Card grounds (`c/`)

`planets`, `zodiac`, `moon`, `wisdom`: 620×930, each with a small copy ending in `-s` (232×348). They are empty skies in
which the app sets a planet, a sign, the Moon or a feather. Their centre is kept calm for that object.

## Pictures of the places (`v/`)

| File | Size | Where |
|---|---|---|
| `day.webp` | 760×321 | Today, morning: a sundial with lilies |
| `lantern.webp` | 760×303 | Today, evening: a lit lantern |
| `oracle.webp` | 760×284 | Oracle: three cards, crystals and a candle |
| `ring.webp` | 720×722 | Cosmos: the dial the planets sit on |

My Journey has no picture: its constellation is the picture.

## Other

| File | What it is |
|---|---|
| `morning.jpg` | 627×627, a picture from the owner's Living Universe prototype; only the first visit uses it. Source: `tools/v3/base/a/` |
| `icon-180`, `icon-192`, `icon-512`, `icon-maskable-512`, `badge-96` | Home Screen icon and notification badge. **Placeholders, not yet approved.** Source: `tools/v3/base/a/` |
| `public/art/deck/*.webp` | The 78 faces of the tarot deck, 2:3, kept from the first version. Names are in `public/tarot.js` |

The birth chart wheel, the constellations, their lines and the relationship lines are drawn by code.

## How the artwork was made

The image model is `gpt-image-2` in edit mode, always working from a finished painting so the hand stays the same. The scripts
are in `tools/kosmia-art/living-landscape/`; `../oai.py` reads the key from `.env`.

1. `gen.py` — paints the land on a flat magenta sky, then relights the *same* picture for the golden hour and for night,
   and paints the clouds. The approved land is `mystic2-day`.
2. `proc.py` — cuts away the magenta, and makes the lamps and the water shape.
3. `icons.py` — four sheets of twelve icons and the card back, painted **from the landscape**, with no text or glyphs.
   `cut.py` cuts each sheet into single files.
4. `vignettes.py` — the pictures of the places and the dial. `cut2.py` cuts them. It can also paint the other still lifes,
   ornaments and dividers; those were rejected, so do not use them.
5. `cards.py` — the four card grounds.
6. `keying.py` — the magenta key shared by the cutters; it keeps thin gold and leaves clean.

Most of these scripts were written to run in the folder that held the raw paintings, so their relative paths need adjusting.
Some of them read files of earlier versions that now exist only in the git tag `archive-versions-1-and-2`. The raw paintings
are not in the repository; they are in the owner's folder `kosmia-work-2026-12-29` (`k24` landscape, `k25` icons,
`k26` places, `k27` card grounds).

### For any new artwork

- Paint from the landscape, never from words alone.
- Gouache and watercolour with fine engraved lines and a soft paper grain. Not a 3D render, not glossy, not flat vector.
- No text, letters, numbers or glyphs. No church, cross or people. No frame, border or vignette.
- Objects to be cut out stand on flat magenta (`#FF00FF`), with a crisp edge and no halo or shadow.
- One object per layer. Dynamic information is never painted in.
- Preview it in the app, zoomed in, before it replaces anything.

## References

`reference/` holds stills of the approved app at 390×664 (one at 390×844), taken in Chromium with the sample chart. Replace
a still when the owner approves a change to that screen.

`retired/` holds the paintings of the December 2026 design. They are kept as a record and are not references for the app.
