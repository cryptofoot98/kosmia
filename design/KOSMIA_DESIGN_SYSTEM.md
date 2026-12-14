# Kosmia design system

Kosmia should feel like entering a sacred, illustrated celestial sanctuary: antique manuscripts, vintage celestial art,
botanical illustration, restrained Art Nouveau, antique gold, soft watercolour, ivory parchment, celestial blue skies and
romantic landscapes. Every screen is a different room of the same sanctuary.

## Colour tokens (`public/k/tokens.css`)

| Token | Name | HEX | Use |
|---|---|---|---|
| `--k-navy` | Celestial Navy | #173650 | Night skies and mystical areas |
| `--k-twilight` | Twilight Blue | #47677E | Celestial transitions and clouds |
| `--k-mist` | Morning Mist | #B8C5C9 | Soft daytime skies |
| `--k-ivory` | Sacred Ivory | #F7EBD4 | Parchment and light backgrounds |
| `--k-gold` | Antique Gold | #B88A40 | Frames, ornaments and icons |
| `--k-champagne` | Champagne Gold | #E7C88B | Highlights and illumination |
| `--k-olive` | Botanical Olive | #77805A | Leaves and vegetation |
| `--k-magnolia` | Magnolia Cream | #FFF4DF | Flowers, light text on night skies |
| `--k-ink` | Manuscript Ink | #382D20 | Primary dark text |

Screens may use the colours in different proportions; none may add a colour.

## Typography

| Role | Face | Style |
|---|---|---|
| Page title | Cormorant Garamond | italic 700 |
| Wordmark KOSMIA | EB Garamond | 500, capitals, 0.44em letter-spacing |
| Subtitle, section names, labels, descriptions | EB Garamond | italic 500–600 |
| Reading content | EB Garamond | regular |
| Navigation labels | EB Garamond | 500 (600 when active) |

Text is Manuscript Ink on light scenes and Magnolia Cream on night scenes. No other calligraphic faces.

## The five layers

1. **Background** — the scene plate (`a/s-<place>.webp`, 960×2080): sky, landscape and the place's own painted artwork,
   with no text, no frame and no menu. The top 1632 rows match the approved painting; the rest continues the lake so
   taller phones show more scene.
2. **Central artwork** — painted into the plate at the positions of the approved painting.
3. **Interactive illustrations and taps** — transparent buttons over the painted objects, plus live illustrations
   (Sky's constellation and sign, Ritual's completion marks).
4. **Shared framework** — the master frame, sliced: `frame-top.webp`, `frame-bot.webp` (with the navigation plate) and
   `frame-side.webp` (the gold side lines, repeated). Never intercepts touches.
5. **Live interface** — header, labels and navigation as real text and SVG.

All positions are written in painting units (scene width = 960) and scaled by the shell.

## Header (identical everywhere)

Crescent with small stars (part of the frame) · KOSMIA at y 116 · title at y 200 · two-line subtitle at y 294 ·
gold divider with a four-point star at y 357. Only the title, subtitle and text colour change.

## Navigation (identical everywhere)

Order: Ritual (lotus) · Sky (eight-pointed star) · Oracle (tarot cards) · Elements (leaves) · Journal (open book) ·
My Cosmos (ringed planet). One inline SVG per icon in `shell.js`, all 24×24, stroke 1.25, same colour. The plate is
Sacred Ivory with the Antique Gold frame; the active place has a soft Champagne Gold glow. Only the active state changes.

## Responsive behaviour

- Reference viewports: 390×664 (the painting's own proportions) and 390×844.
- The scene is fitted to the width and anchored to the top; the frame's top piece is anchored to the top, the bottom
  piece and navigation to the bottom (above the safe area). Between them the gold lines run on.
- Nothing is stretched. Minimum tap size aims for 44×44; Sky's planets are the exception (see screen specifications).

## Motion

Calm only: twinkling stars, the gold breath on press, the glow of a completed ritual step, and the glide between
places. `prefers-reduced-motion` stops the twinkles and glides. No bouncing, flashing or particle effects.

## Sub-pages

Every sub-page inherits tokens, type, icons, gold treatment and botanical species, and the identity of its parent
place, with its own composition. Content-heavy pages may use lighter ornament.
