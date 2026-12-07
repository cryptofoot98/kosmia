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

## Earlier assets still in use

`public/v22/` (the previous parchment screens) still serves the Cosmic Calendar landing and the art used by pop-ups and
sub-pages. They will be replaced when the sub-pages are redesigned.
