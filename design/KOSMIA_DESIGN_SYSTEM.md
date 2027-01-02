# Kosmia design system

Approved 2 January 2027. It describes the app at `/v3`. The stills in `reference/` show the result.

The goal, in the owner's words: "a premium digital sanctuary rather than a collection of illustrated menus".

## 1. The idea

There is one living, painted landscape. Glass controls float on it, and everything opens from that one screen: first the
four places, then the windows. The landscape never leaves; when something opens, it stays visible above or behind the glass.

| Layer | What it is | Source |
|---|---|---|
| The landscape | Painted sky, sun, moon, clouds, land and water, moving and lit by the hour | `tools/v3/scene.js`, `public/v3/a/s/` |
| The home | Name, greeting, Moon, today's card, horoscope, four places | `tools/v3/render.js`, `home.css` |
| A place | A glass panel that rises over the lower part of the landscape | `base/app.js`, `places.js` |
| A window | A sheet of frosted glass that slides up from the bottom edge | `base/app.js`, `windows.js`, `more.js`, `account.js` |

## 2. The landscape and its light

**The place.** A terrace above a calm bay: a small round temple of the stars with a gold dome, an armillary sphere, a
celestial wheel in the paving, lanterns, crystals, white lilies, two cypresses, and a temple isle with a beacon. It is a
sanctuary of stargazers. Churches, chapels, crosses and ordinary villages do not belong.

**What moves.** Clouds drift, water ripples and carries the light of the sun or moon, trees sway a little, stars twinkle,
lanterns glow at night. Everything is slow. With "reduce motion" switched on, the scene stands nearly still.

**The hours.** The sun rises and sets when it does in the reader's own region on that day, and the moon keeps the night. In
London that is about 8:00 and 16:00 in early January, and 4:45 and 21:20 in late June.

- `sun.js` calculates the day's real sunrise and sunset and turns the clock into a *painted hour*: 6 is always sunrise and 18
  always sunset. Every table in `scene.js`, and the one below, is written in painted hours.
- Close to sunrise and sunset, time runs at its real pace: twilight lasts about 1h20 and the golden light about an hour and
  a half, in any season. The middle of the day and of the night stretch or shrink.
- In the far north and south, the sun that never sets stays low and golden at midnight, and the night that never ends only
  pales at noon.
- The region comes from the device's time zone, then from the connection, to about 50 km. No permission is asked. It stays
  in the browser and never goes to the account.
- The greeting still follows the clock, so "Good afternoon" can meet moonlight in a northern winter.

| Painted hour (6 sunrise, 18 sunset) | Sky | Land | Light |
|---|---|---|---|
| about 4:45–7 | night to dawn | night to golden | rose and soft gold at the horizon |
| 7–10 | dawn to day | golden to day | visible golden-yellow sunshine with rays |
| 10–15 | day | day | clear and bright, the sun high |
| 15–18 | day to gold | day to golden | golden hour, strongest about 17:00 |
| 18–19:20 | gold to dusk to night | golden to night | the warm light goes out |
| night | night, with stars | night, lamps lit | moonlight; the Moon is lit as the real Moon is |

The exact values are the tables `SKY`, `LAND`, `LIGHT` and `GLASS` at the top of `scene.js`. Change light there and nowhere else.

**Fitting the screen.** The land is fitted to the width and stands on the bottom edge; any extra height becomes sky. The
glass covers the lowest third of the home, so the temple, the sphere and the wheel stay above it.

**Without a graphics chip** the same scene is drawn on a plain canvas.

## 3. The glass

**Home tiles** (`.glass`): clear panes with a lit upper edge, more like glass than card.

| | By day | At night (`.dusk`) |
|---|---|---|
| Fill | `rgb(253 249 242 / .5)` | `rgb(30 56 82 / .36)` |
| Edge | `rgb(255 255 255 / .7)` | `rgb(231 207 150 / .36)` |
| Text | `#1c3140` | `#f5ead0` |
| Blur | 16px, a little brighter than what lies behind | the same |

**Places and windows**: frosted glass tinted by the landscape's own light. `scene.js` sets two colours each minute, `--ga`
for the top of the glass and `--gb` for its foot: blue by day, violet-rose at dawn and dusk, deep navy at night. Behind it
the picture is blurred (26px) and deepened. **Words on it are always light, at every hour.**

A second surface inside a window (a tile, a quotation, a question) is only a slightly lighter pane:
`rgb(255 255 255 / .06 to .13)` with a thin light edge. Where a browser cannot blur, the same glass becomes nearly solid.

## 4. The windows: three kinds

| Kind | Windows | Character |
|---|---|---|
| **Immersive** | Cosmic card, a planet, the lunar journey, the collection, the Oracle | Artwork and motion lead. Few words at first. |
| **Personal** | Horoscope, relationships | Artwork and reading in balance. The reading comes first. |
| **Functional** | Profile, journal, calendar, Kassandra, every small window | Quiet and clear. One small painted sign at most. |

Each of the ten main windows has its own gesture, and it belongs to what the window is about:

| Window | How it is used |
|---|---|
| Horoscope | Swipe sideways to the next area of life |
| Profile | Three signs to tap, then a plain list |
| Kassandra | A conversation |
| A planet | Turn a ring of planets |
| Cosmic card | Turn the card in the hand |
| Lunar journey | Move through one cycle of the Moon under the finger |
| Calendar | A month to look at, or a line of days |
| Relationships | Two signs with a constellation of contacts between them |
| Journal | A notebook turned page by page |
| Collection | A cabinet with a place kept for every card |

Hierarchy inside a window: one heading, one sentence that leads (`.lead`), then quieter text. One primary button at most in
view. A gesture always has a visible tap that does the same.

**Rejected, do not return to:** parchment windows, repeated gold dividers, floral footers, a large illustration at the head
of every window, the same layout for every window.

## 5. Colour

| Name | Value | Use |
|---|---|---|
| Ink on light glass | `#1c3140`, `#223947` | Home text by day |
| Ivory on tinted glass | `#fbf4e6` | Text in places and windows (`--ink`) |
| Quiet text | `#e2dee0` | Second lines (`--muted`) |
| Pale gold | `#f4e0b4` | Small labels, links, chevrons (`--gold2`) |
| Antique gold | `#a58a54` | Lines and details (`--gold`); `#b8904a` in the paintings |
| Selected | `#f6ead2` with `#21344c` text | Chosen tab, day, chip; the reader's own messages |
| Button navy | `rgb(15 27 54 / .78)` | Main button, with a fine gold edge |
| Navy | `#14283b` | Card backs, the night side of things |
| Line | `rgb(255 255 255 / .15)` | Hairlines between rows (`--line`) |

The paintings use dusty blue, night navy, antique gold, ivory, olive and sage green, dusty rose, umber, terracotta, and
soft lilac only in crystals and night skies. Soft and luminous; never neon, never orange.

Tense aspects between two charts show as lilac stars, easy ones as gold. Nothing is ever shown in red.

## 6. Type

- **Georgia** for headings and reading text. **Arial** for small labels, tabs, buttons and dates. No web fonts are loaded.
- Weight is regular everywhere. Importance comes from size, colour and space, never from bold.

| Use | Size |
|---|---|
| Greeting on the home | 29 |
| Window heading | 25; 29–30 where artwork leads |
| Leading sentence | 19.5 |
| Reading text | 16 |
| Tile name | 14 |
| Small labels | 10–12, Arial; capitals with wide spacing only for the line above a heading |

`KOSMIA` is written in capitals with wide letter spacing at the top left.

## 7. Icons and painted objects

- Every icon is a small painting in antique gold, navy, ivory, lilac and sage (`public/v3/a/i/`), painted in the same hand as the
  landscape. The app writes a simple character and `paint.js` exchanges it for the painting.
- Signs of the zodiac are gold figures on navy medallions. Planets are painted orbs.
- All cards share one painted back. The tarot deck keeps its own faces.
- Line icons, emoji and icon fonts are not used. The small signs still typed as text are `‹ › × ✓ ✦ ✧ ↑`, and the sun and
  moon of the Morning and Evening switch.

## 8. Motion

| What | How |
|---|---|
| A place opens | Rises 46px and appears, 0.42s |
| A window opens | Slides up from the bottom edge, 0.32s |
| A card turns | 0.65–0.7s around its upright axis |
| A page changes sideways | Follows the finger, then gives way, about 0.25s |
| The ring and the Moon | Follow the finger and settle, about 0.4s |
| A star is lit | A short burst, then a slow glimmer |

Closing: pull down, tap the `×`, or tap the landscape beside a place. A window opened from another window also has
`‹ Back`. On a keyboard, Escape closes. Every animation has a still version for "reduce motion".

## 9. Layout

- Designed for a phone, 390 px wide. Every layout is checked at **390×664** and **390×844**, and must still work at
  350 px wide and 568 px high. On a computer the app stands in a 390×664 frame.
- Safe areas at the top and bottom of an iPhone are respected.
- The home fits one screen and never scrolls. Places and windows may scroll. Never squeeze content to avoid scrolling.
- Corners: 26px for windows and places, 16–20px for tiles and panes, 24px for buttons.
- Aim for at least 40px for anything to tap. The smallest today are the tabs (34px high) and the small moons (32–35px wide).

## 10. Words

- Warm, clear, poised British English, in the second person. Short sentences, plain words, and terms of astrology explained
  in passing. A little wonder, never mystification.
- Say "tradition links", "this may be a day to". Never certainty, never prediction, never fear. A hard aspect is an invitation.
- Keep apart, and name, what is **calculated**, what is **tradition**, what **the reader told Kosmia** and what is offered
  **for reflection**.
- Never guess. Without a time of birth the Rising sign and houses are left empty, and the app says why.
- Say what was written by AI, and what is a general text.
- Titles in sentence case. No emoji, no exclamation marks, no clichés.
- No medical, legal, financial or crisis advice.

## 11. Known exceptions and open decisions

These are as they are today. They are not models to copy.

| Point | State |
|---|---|
| First visit (welcome, birth details, first discovery) | Still the earlier parchment form with the picture `morning.jpg`. Decided on 2 January 2027: it becomes a game, designed from the owner's reference images. Not yet built |
| Home Screen icon (navy square, gold star) | A placeholder, awaiting the owner's approval |
| Glass on a real iPhone | Checked in Chromium only; the owner is testing it |
| Kosmia+ | Page and prices shown, payment not switched on |
| "Move to the next day" and "Reset demonstration" | Demonstration buttons, still in About |
