# Kosmia screen specifications

Each place is defined in `public/k/pages.js` (labels, live illustrations, tap areas) on its scene, and wrapped by the
shared shell (`public/k/shell.js`). Inside the app each place runs as a same-origin frame; a tap sends the app the route
below and the app does what its own tap would do, so pop-ups, pages and saved data are the app's own.

Common to all: header (KOSMIA, title, subtitle, divider), shared frame, shared navigation.

## Ritual — The Sacred Sanctuary
Subtitle: "A sacred rhythm for your day — to set, live, reflect and release."

| Element | Opens |
|---|---|
| Daily Horoscope (scroll arch) | today's horoscope pop-up (`/?open=r0`) |
| Whisper (card arch) | the Whisper (`/?open=r1`) |
| Intention (lotus arch) | set your intention (`/?open=r2`) |
| Unwind (bowl) | evening unwind (`/?open=r3`) |
| Reflection (book and quill) | evening reflection (`/?open=r4`) |

Completion: each of the five has a small gold ring on its plaque that fills with light when done, and a glow above it.
The app passes today's progress (`done=`) and whether it is evening (`night`).

Sub-pages (one shared parchment, rising to just under KOSMIA; slide down to close):
- **Whisper** — crown, title, the card (tap to flip; it grows to show the message), "Carry This With Me" once revealed.
- **Horoscope** — sun and moons, title, medallion with the user's sign, Sun/Moon/Rising line, today's reading,
  three folding sections (Love, Career, Wellbeing), "Carry This Wisdom", small moon at the foot.
- **Intention** — crown, lotus, writing box with quill, six intention chips, "Set My Intention".
- **Unwind** — crown, moon medallion, a line recalling the morning's intention, Yes / Partly / Not yet moons,
  tea bowl, "Continue to Reflection" (opens Reflection).
- **Reflection** — crown, writing box, mirror, four question chips, gratitude note, "Save Reflection", "Not tonight".

## Sky — The Celestial Observatory
Subtitle: "The universe right now, and what it means for you." Night scene; light text.

Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune and Pluto each open their own pop-up
(`/horoscope?open=sun|moon|pl-<Name>`). The right side shows the user's sign: its constellation (drawn live, twelve
available), glyph, name and "Your cosmic sign", opening the sign's reading (`/horoscope?open=sign`). The Cosmic Calendar
plaque opens `/discover/calendar`.

**Cosmic Calendar** (`/discover/calendar`, model `design/reference/sky-cosmic-calendar.png`): one almanac page, a full
painted sub-page of Sky; there is no separate landing and no page per kind of event. Header: "Cosmic Calendar" and
"A guide to celestial movements and seasonal rhythms." in magnolia on the navy sky. Top to bottom: six filters in one
row (All, Moon, Eclipses, Retrogrades, Seasons, Planets) that filter everything below in place; a Month / Timeline
switch; in Month, the month with its arrows and month picker, the full-width calendar (a painted marker on each day with
an event, gold disc on the chosen day, ring on today), the chosen day (its events, or "A quiet sky that day", the Moon's
phase and sign, on a seasonal banner), then Month Highlights (four, or all); in Timeline, The Next Celestial Event,
Ongoing, Coming Next by month and Explore the Following Month. Saved Events (up to three, and a link to the Saved Events
page) close the page in both views. Every event row opens its Cosmic Event reading. `/discover/timeline` opens the same
page in Timeline; `?open=cal-<kind>` still chooses a filter.

Known limit: the bodies are about 27–35 points apart, under the 44-point target. Each tap area is the whole row
(body and name, about 140 points wide). Spacing them further would change the approved composition.

### Sky sub-pages (the Moon, the Sun, each planet)

Model: `design/reference/sky-body-page.png`. Each rises on the Ritual parchment to just under KOSMIA and closes by
swiping down or tapping the grip. Top to bottom: the body in the night-sky arch, share button (top right), name, three
keywords, divider, fact boxes (two; three for the Moon), a three-tile carousel laid like steps (What to Do · What's
Happening? · What It Means for You; opens on the middle tile; arrows, dots, side-tile tap, swipe and arrow keys), the
Optional Ritual box in a more golden shade of the paper, two onward buttons (next event; how it touches you) and the
"View Cosmic Calendar" link. All text is live and follows the model's sizes (about 13px); long tile text shrinks to fit
the painted sky.

### Sky chapter pages (Horoscope, Cosmic Event, Event Ritual, Saved Events, The Moon, Planets, Astrology Library)

Models: `design/reference/sky-*-page.png`. Full painted pages under the shared frame, crescent and KOSMIA, title on the
painted paper, ending in the painted landscape above the shared navigation (Sky highlighted). All words, dates and
positions are live.

- **Horoscope** (`/horoscope?open=sign`): sign figure in the painted medallion with name, dates and glyph;
  Today/Week/Month/Year; six category medallions; the reading in the navy panel, left-aligned and never faded; Listen,
  Share, Save; Read Another Sign (also reads for someone else), Set as My Sign when another sign is shown, Ask Kassandra,
  Write in My Journal.
- **Cosmic Event** (`/discover/event`): the event's picture in the painted ring; date, time, status and countdown, theme;
  Save, Set a Reminder (panel with day before / on the day and time), Keep in My Library; four expandable chapters
  (What's Happening in the Universe, The Astrological Meaning, What It Means for You, How to Prepare); Themes to Reflect On;
  the ritual panel with its paths and Begin the Ritual (or Continue Your Ritual); Continue Exploring; Write in My Journal;
  Return to Calendar.
- **Event Ritual** (`/discover/event-ritual`): one step at a time with numbered progress and "Step i of n"; Continue,
  Previous step, Leave and return to the event (the event page offers to continue); the last step takes an intention and
  ends with Add to Journal or Complete Privately; a complete state.
- **Saved Events** (`/discover/saved-events`): Upcoming, Reminders, Past Events, Completed; navy cards with Change reminder
  and Remove; a painted "Remove this event?" confirmation (Remove / Keep It); an empty state per filter.
- **The Moon** (`/discover/moon`): live Moon between the mountains, plaque with phase, light and next ingress; the
  Calendar/Moon/Planets/Events tabs; Today's Lunar Insight; An Optional Ritual; next New and Full Moon; the complete list
  of lunar phases ahead, each opening with astronomy, symbolism, save and Open This Event; Continue Exploring.
- **Planets** (`/discover/planets`): the ten bodies with position and retrograde mark, each opening its own page; How this
  is worked out; Retrograde Windows, each opening its interpretation; Coming Sign Changes (five, Show All); Each Planet
  Today; How They Touch You; Cosmic Calendar.
- **Astrology Library** (`/discover/library`): the existing categories as tabs, search, illustrated articles that open in
  place.

## Oracle — The Mystical Compass
Subtitle: "Guidance, insight and deeper meaning for your journey."

Dreams (moon) → `/discover/dreams` · Kassandra (crystal ball) → `/kassandra` · Synchronicity (white bird) →
`/discover/signs` · Tarot (cards) → `/tarot/spreads`. Saved readings are reached from Journal's My Library.

### Oracle sub-pages (Dreams, Synchronicity, Tarot)

Models: `design/reference/oracle-*-page.jpg`. Each rises to just under KOSMIA as one painted sheet that runs beneath
the menu bar, and closes by swiping down or tapping the grip. Kassandra's page fills the whole screen (see below).

- **Dreams** (`/discover/dreams`): title in capitals below the grip, share button, the writing box ("Tell me your
  dream…", with Speak), "How did you feel when you woke up? · Optional" and six mood chips, "Explore My Dream",
  "Save without interpreting", then Dream Patterns and Dream Archive.
- **Synchronicity** (`/discover/signs`): title, share button, lead line, "What have you noticed?" with Sacred Numbers
  and Synchronicities, "What keeps returning?" with Patterns.
- **Tarot** (`/tarot/spreads`): title written on the painted sky, the link to continue an unfinished reading (when there
  is one), Ask the Tarot, Tarot Spreads (opens its list in place; its arrow points down, then up), "Explore the Deck".
- **Kassandra** (`/kassandra`): a full page that still rises from Oracle and swipes down back to it. One painting
  with the shared frame, crescent and KOSMIA over it; the swipe line under KOSMIA fades once scrolled. History button
  (top right) → Past Conversations; title, divider, "Your guide for insight, clarity and deeper understanding.";
  "Speak to Kassandra…" with microphone and send. Signed out: a line and "Sign in to speak". Below the box: two
  suggested questions (before a conversation), the conversation itself on the parchment (it grows), Keep this
  conversation · Write about it, Begin a new conversation, and the advice note. Her personal greeting opens the
  conversation once the reader writes.

Known limits: the header keeps Oracle's daytime sky (the models show night) because the header is shared. The paper
is the same ivory as the Ritual and Sky sub-pages (graded 11 December 2026).

### Oracle pages II (Sacred Numbers, Number Reading, Synchronicities, Dream Patterns, Dream Archive, Your Dream)

Full painted pages under the shared frame, crescent and KOSMIA (approved 13 December 2026). The paper grows with the words.

- **Sacred Numbers** (`/discover/numbers`): the disc shows the number as it is typed (7 until then); "The number you
  noticed", Frequently explored coins, "What was happening when you noticed it? (Optional)", Reveal its meaning,
  Recently explored.
- **Number Reading** (`/discover/number`): number in the disc, its title on the ribbon, date, The Symbolism, What It May
  Mean For You (with "You noticed it when"), An Invitation to Reflect on the scroll; Keep in My Library, Reflect in My
  Journal, My Readings on the closing landscape.
- **Synchronicities** (`/discover/sync`): What happened?, Tell it by voice, six feeling pills (optional), Explore its
  meaning, Recent moments. The reading (`/discover/sync-reading`) keeps the older look (no model).
- **Dream Patterns** (`/discover/dream-patterns`): dreams recorded and recurring symbols, 7 / 30 / 90 days / All time,
  recurring symbols as rows that open in place (meaning, feeling, where it appeared with links to each dream, what it
  appears with, a question), The Thread Connecting Them, Record a dream.
- **Dream Archive** (`/discover/dream-journal`): "Oracle" line, search, dreams grouped by month as cards (picture, title,
  date, first lines, symbol icons, feeling) opening Your Dream; Record a dream.
- **Your Dream** (`/discover/dream`, also the reading of a new dream): back, share and "…" (Add forgotten details, Read it
  again, Exclude from patterns, Delete this dream) in round gold buttons; title, the dream, Emotion and Key Themes,
  Symbols Within Your Dream (tap one for its meaning), A Deeper Meaning, the familiar-symbol line with Explore this
  pattern, An Invitation to Reflect, Keep in My Library, Reflect in My Journal, the three links, and the note. Delete
  asks first. A new dream shows Save to My Dreams.

Known limits: the Your Dream scene is one painting for every dream; the owls in the Dream Patterns model's top corners
sit behind the shared frame's lilies; the Dream Archive model's gold "ORACLE" arch is live text under the shared frame.

## Elements — The Botanical Temple
Subtitle: "Stones, herbs and the lights within, gathered for your days."

Crystals → `/elements/crystals` · Herbal Cup → `/elements/drink` · Sacred Smoke → `/elements/burn` · Chakras →
`/elements/chakras`. Each alcove's whole column is the tap area.

### Elements sub-pages (Herbal Cup, Crystals, Sacred Smoke, Chakras)

Each rises as one painted sheet to just under KOSMIA, on the Ritual ivory, and closes by swiping down or tapping the
grip. All words are live; every tile, row and "For <sign>" button opens that item (`/elements/item`).

- **Herbal Cup** (`/elements/drink`): title, divider, "Explore the wisdom of herbs and their natural support.", the
  sign's herb between two sprays, twelve herb tiles (3 x 4), the care note.
- **Crystals** (`/elements/crystals`): title, divider, "Explore the wisdom of crystals and their unique energies.", the
  sign's stone with its painted picture and description, "Explore more", eighteen stone tiles (3 x 6), the care note.
- **Sacred Smoke** (`/elements/burn`): title and subtitle in ivory on the night sky, the sign's herb with its painted
  picture, nine herb tiles (3 x 3), the safety note.
- **Chakras** (`/elements/chakras`): title, the seated figure, seven rows from Root to Crown (name, Sanskrit name,
  keyword, arrow), the note on origins.

The item pages opened from these still use the earlier parchment page.

## Journal — The Sacred Manuscript
Subtitle: "A personal space for reflection, intention and discovery."

On the book (rebuilt 11 December 2026; labels are live text, the painting is unchanged): My Pages (quill) →
`/tarot/pages` · Intentions & Gratitude (lotus) → `/tarot/practice` · My Readings (moon) → `/discover/readings` ·
My Library (books) → `/tarot/library`. Below the book: "Write in My Journal" → `/tarot/today`.

### Journal sub-pages (Today, My Pages, My Readings, Intentions & Gratitude, My Library)

Each rises as one painted sheet to just under KOSMIA, on the Ritual ivory, and closes by swiping down or tapping the
grip. All words are live; every painted bar, pill, tab, row, panel and heart is a tap area or a field.

- **Today's Page** (`/tarot/today`): one page per day, saved as it is written, with its word count. Shows the day's
  intention, the page, gratitude (add in place), anything else written today, "Today You Also Received" (the Whisper
  and that day's readings) and "Earlier pages" → `/tarot/pages`.
- **My Pages** (`/tarot/pages`): the write pill → today; search; every day with writing, by month; each month links to
  its chapter (`/tarot/month`). A day opens whole (`/tarot/day`). Old `/tarot/reflections` links land here.
- **My Readings** (`/discover/readings`): search, "Sort and filter" with tabs by kind, and every kept reading as a row
  with its icon and heart, including conversations with Kassandra; a row opens the reading (`/discover/saved`).
- **Intentions & Gratitude** (`/tarot/practice`): one page with a painted switch; `/tarot/intentions` and
  `/tarot/gratitude` open it on the matching side. Intentions shows the next New Moon card with the sign's glyph
  (→ `/discover/event`) and "A personal intention" (→ `/tarot/write`).
- **My Library** (`/tarot/library`): only what was given a heart; tapping a heart removes it.

The day view (`/tarot/day`), month chapter (`/tarot/month`), single entry and the page for writing about a reading or
an event (`/tarot/write`) keep the earlier parchment look until they have models. On the write page the kind of entry
is set by where it was opened from and can be changed only when editing.

## My Cosmos — The Personal Sanctuary
Subtitle: "Your astrological world and personal insights."

My Cosmic Identity → `/you/identity` · My Birth Chart → `/you/chart` · My Numbers → `/discover/numerology` ·
My Relationships → `/you/people` · Settings ("Membership, account, notifications & ritual times.") → `/you/preferences`.

Personal: when the app knows them, My Cosmic Identity shows the user's Sun, Moon and Rising, and My Numbers their Life Path.
The seated woman is part of the landscape, never inside a tile. This is the only screen with a prominent figure.

### My Cosmic Identity (`/you/identity`)

A full painted page that rises from My Cosmos and closes by swiping down. Top to bottom: title and subtitle in the cloud
arch; Your Cosmic Portrait; Your Nature (with the figure of the user's Sun sign); Your Strengths; Your Growth
Opportunities; Your Emotional World; Your Way of Connecting; Your Elemental Balance (four elements ordered by strength,
each with its triangle, percentage, bar and caption) with "How this is worked out"; Your Life Path (number, name,
keywords, text, "Explore your Life Path" → `/discover/life-path`). Everything is drawn from the user's own chart.
Without a birth date the page shows a note and "Add birth details". When the Moon's sign is uncertain, Your Emotional
World offers "Add it".

### My Birth Chart (`/you/chart`)

A full painted page that rises from My Cosmos and closes by swiping down. Title, subtitle, the birth line (date, time or
"birth time unknown", place), the layered wheel (tap a planet to show its card with "Explore this placement" →
`/you/placement`), the hint, three tabs (Placements, Houses, Aspects), the list five entries at a time with arrows and
dots (changing tab returns to the first page; each row opens `/you/placement`), Explore Further with "Ask Kassandra
about my chart", and "How this is worked out". Without a birth time, Houses explains that it needs the time and place;
without a birth date the page offers "Add birth details".

### My Numbers (`/discover/numerology`, `/discover/life-path`, `/discover/name-within`, `/discover/cycles`)

Four full painted pages. Numerology: two doors (Life Path, The Name Within) with the reader's numbers. Life Path: the
medallion with the number, the message, seven rows that open (Key Strengths, Challenges, Purpose & Growth, Relationships,
Reflection, The Calculation, Birthday Number), Save, New Search (anyone's date), Personal Year. The Name Within: what the
name carries, the four numbers, the alternative name, the letters (vowels in gold) and the letter tablet, Save, New
Search. Personal Year: the number in the sun, the message, the month banner (by season and hemisphere), day, next year
and universal year banners, Pinnacles, New Search. Each page keeps its no-date and other-person states.

### My Relationships (`/you/people`, `/you/person`, `/you/person-edit`)

The list: Add Someone, search (from four people), one row per person (sign, connection, vignette), Compare Two People,
Compatibility & Connections, the privacy note. Empty: the still life, Add Someone, Compatibility & Connections. Compare:
the swans; choose two people (chosen ones take the lily card), Explore Their Connection → Relationship Insights, Cancel.
A person: name, connection and sign over the scene; Personal Details (pencil → edit); Birth Details, or the Add Birth
Details card; Your Connection; Available Experiences (Zodiac Compatibility, Relationship Insights, Birth Chart
Comparison; one that lacks details opens the edit form); Your Readings; Remove (a painted sheet; with readings it offers
keeping or removing them) and Edit Details. Add/Edit: name, connection, consent, birth date, time, place, sign, what the
details open, Save.

### Connections and its readings (`/discover/connections`, `affinity`, `insights`, `synastry`, `conn-reading`)

Connections: three doors and My Relationships. Each reading page: choose the people or signs, explore, then the reading
as chapters that open, An Invitation to Reflect, Save to My Readings, Reflect in My Journal, Go Deeper. Birth Chart
Comparison shows which details each person has, and its planet chapters hold aspects that open. A saved reading opens
on its type's page with Reflect in My Journal and Delete (a painted sheet).

### A crystal (`/elements/item?id=<stone>`) and its chapters (`/elements/chapter?id=<stone>&c=<chapter>`)

Overview: the stone's name and three words, its scene, a line on the scroll, Explore <Name> with six tiles (Meaning,
Uses & Rituals, Zodiac Affinities, Chakra, Origins, Care & Cleansing), Add to my library (kept under Crystals in My
Library), Write about it, All crystals. Each chapter: back arrow to the overview, the tile's medallion, "<Name> /
<Chapter>", its scene, then painted panels. Meaning: a paragraph and At a glance (Keywords, Energy, Supports). Uses &
Rituals: four ways that open in place, and How to keep it close. Zodiac Affinities: three signs it supports most and
three more. Chakra: the chakra's scene, emblem, Sanskrit name and how the stone supports it. Origins: how it forms and
three main sources. Care & Cleansing: three cleansing methods and three care tips. Every chapter ends with a Reflect
prompt (Write in My Journal) and the crystals note. Herbs and chakras keep their own item page.

One overview template and six chapter templates serve every stone: the chapter sets the scenery, the stone sets the
featured crystal and the words. The back arrow returns to the stone's overview at the scroll position it was left at.
Zodiac Affinities marks the reader's own sign (a line, a "Your sign" tag on its tile or a gold pill) only where the
stone is traditionally linked to it. Each way in Uses & Rituals opens to Begin this ritual →
`/elements/ritual?id=<stone>&c=uses`: five steps (Prepare, Arrive, the chosen practice, Stay, Keep) with Previous and
Continue, closing words that can be added to the Journal or completed privately, then View My Words, Return to Uses &
Rituals, Return to <Name>.

### My Transits (`/you/cycles`)

Now / Ahead / Past (the chosen one in antique gold). Chapters grouped as Milestones, The Longer Chapters and The Medium
Cycles, each an illustrated row that opens to its dates and Read this chapter; The Short-Term Influences as compact
entries that open their reading; The Chapters Ahead with bars drawn from the transits' own dates (gold long, blue
medium); the reflective note; Continue Your Journey (Cosmic Calendar, Today's Sky).

## Structure: merged pages, the way back, the ways onward

- **One home for each thing.** My Zodiac is part of My Cosmic Identity ("Your Three Lights"). Dream Patterns is the Dreams view of **My Patterns** (Journal). Compatibility is **Name Comparison**, opened from Connections; it borrows the Zodiac Compatibility painting. The Daily Whisper lives in the Morning Ritual. The old Events page is the Cosmic Calendar. Old addresses lead to the new pages (`MOVED` in `app.js`).
- **Horoscope.** Sky's own sign opens on This Week; links that say Today open Today.
- **Kept things.** My Library, My Readings and Saved Events share one strip of three tabs (`keptTabs`). An event has one button, Keep This Event, and appears in both Saved Events and My Library.
- **Sky tabs.** Calendar · Moon · Planets · Library.
- **My Transits** opens from My Birth Chart.
- **The way back.** In place of the bare handle, every sub-page names the page it was opened from ("‹ Sky"), under the KOSMIA header: light on night skies, ink on paper. Swiping down still works. It fades once a night-sky page is scrolled.
- **Wander on.** Pages without onward doors of their own end with two related links (`WAYS` in `app.js`).
