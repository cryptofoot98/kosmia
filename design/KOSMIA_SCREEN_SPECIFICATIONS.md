# Kosmia screen specifications

What each screen of the app at `/v3` contains, and where its taps lead. The look is in `KOSMIA_DESIGN_SYSTEM.md`.
File names in brackets are the still in `reference/`.

## Map

```
First visit ─ welcome → birth details → first discovery
Home
├─ Kassandra (eye, top right)
├─ Profile (cameo, top right) ─ My account · My details · Morning reminder · Subscription · About Kosmia
├─ The Moon now → this moment of the lunar cycle
├─ Today's card → cosmic card
├─ Horoscope
├─ Today ─ cosmic card · intention · quest · evening reflection · quiet pause · today's event
├─ Cosmos ─ planets · Rising · birth chart · transits · calendar · lunar journey · relationships
├─ Oracle ─ daily card · ask the cards · Kassandra
└─ My Journey ─ constellations · Soul Portrait · journal · collection
```

The app always opens on the home. A place opens over the home; a window opens over either.

## Home (`home-07-sunrise`, `home-12-noon`, `home-17-golden-hour`, `home-22-night`, `home-17-tall-screen`)

One screen, no scrolling. From top to bottom:

1. `KOSMIA`; buttons for Kassandra and the profile.
2. The date and a greeting by the hour: morning from 5:00, afternoon from 12:00, evening from 18:00; with the name when known.
3. The Moon now: its real phase, its sign and how much of it is lit.
4. The open landscape.
5. Today's card, face down until it is turned; then it shows the theme of the day. Beside it, the horoscope with the
   reader's Sun sign.
6. The four places, each with one line that is true now ("Card turned", "1 of 48 stars").

## The four places

Each has a heading, what matters most, then compact plates. Each is closed by pulling down, by `×` or by tapping the landscape.

### Today (`place-today`, `place-today-night`)

- A switch between Morning and Evening. It opens on the one that suits the hour; a sideways swipe changes it.
- The daily reveal: today's cosmic card.
- Morning: set an intention; an optional cosmic quest. Evening: evening reflection; a quiet pause.
- An event of today's sky, when there is one. The number of stars lit, leading to My Journey.

### Cosmos (`place-cosmos`)

- A dial with the Sun in the centre and nine bodies around it. Each opens its planet; the ones already met shine.
- Sun, Moon and Rising signs of the reader.
- The eight phases of the Moon, with tonight's marked.
- Birth chart, transits, calendar, lunar journey, relationships.

### Oracle (`place-oracle`)

- Three cards face down; one is chosen each day and can be seen again.
- Ask the cards (one card, or three: past, present, what to carry), with a question if wished. Ask Kassandra.

### My Journey (`place-my-journey`)

- Nine constellations, 48 stars in all. Arrows or a sideways swipe change the constellation. Each star tells what lights it.
- Soul Portrait, journal, and the latest cards of the collection.

| Constellation | Theme | Stars |
|---|---|---|
| First Light | Self-discovery | 5 |
| The Wanderers | Celestial knowledge | 7 |
| The Daily Flame | Awareness | 6 |
| The Veil | Intuition | 5 |
| The Mirror | Self-knowledge | 4 |
| The Tides | Rhythm | 6 |
| The Bond | Connection | 5 |
| The Turning Sky | Time | 5 |
| Harmony | Practice | 5 |

A star is lit by a discovery, once. Repeating an action gives nothing more, and nothing is ever taken away.

## The ten main windows

### 1 · Horoscope — personal (`window-horoscope`, `window-horoscope-night`)
Sign medallion, sign and date. Today, Week, Month, Year. Six areas: Overview, Love, Family, Wellbeing, Work, Money. The
reading, something to keep in mind, a question to carry. At the foot, the twelve signs, to read another one. Signed in, the
text is the one Claude wrote for that sign and period; signed out, it is a general text made from the real sky.

### 2 · Profile — functional (`window-profile`)
Sun, Moon and Rising, each leading to its window. Then My account, My details, Morning reminder, Subscription, About Kosmia.

### 3 · Kassandra — functional (`window-kassandra`, `window-kassandra-answer`)
A conversation with starting questions that suit where she was opened from. Signed in, the reader asks in their own words.
Signed out, she answers from a short list and nothing is sent. Each part of an answer says where it comes from. An answer
can be kept in the journal.

### 4 · A planet — immersive (`window-planet`)
A ring of ten bodies to turn. Three views: Meaning, In your chart, Aspects. An optional question for the Soul Portrait,
"Collect celestial card", and Kassandra about this planet.

### 5 · Cosmic card — immersive (`window-cosmic-card`, `window-cosmic-card-turned`)
The card of the day. Front: theme and one line. Back: what is happening in the sky, and the reading. Below: a Whisper to
keep, a question to carry, "Choose an intention", Kassandra about today.

### 6 · Lunar journey — immersive (`window-lunar-journey`)
The painted Moon, lit as the real one. Nine moments from New Moon to New Moon. New Moon, First Quarter, Full Moon and Last
Quarter carry an invitation to write a sentence. Tonight's Moon can be collected.

### 7 · Calendar — functional (`window-calendar`, `window-calendar-timeline`)
The next six weeks, as a month or as a timeline. "My chart" shows only what touches the reader's chart. Each event opens its
own window. An event opened within two days of its moment is kept in the sky diary.

### 8 · Relationships — personal (`window-relationships`)
One person at a time, chosen at the top. The two Sun signs with a star for each close contact between the charts, and a card
for each star. No scores. Add a person, invite someone by link, delete a person (two taps).

### 9 · Journal — functional (`window-journal`)
Write a note or a dream. Filter by kind. One open page, turned sideways. Search, and an index by month. Kinds: reflection,
intention, reading, dream, note. "Revisit a memory" opens an earlier page at random.

### 10 · Collection — immersive (`window-collection`)
Eight families: planets, zodiac, tarot, phases of the Moon, signs of the Moon, sky, wisdom, constellations. A faint place is
kept for cards not yet found, with a line on how to find them. A new card waits face down to be turned.

## The small windows

All are functional and share one form: a small painted sign, a heading, the text, one main button.

| From | Windows |
|---|---|
| Today | Intention, cosmic quest, evening reflection, quiet pause (one minute of breathing), an event |
| Cosmos | Birth chart, Rising sign (or ruling planet when the time of birth is unknown), an aspect, transits |
| Oracle | Daily card, ask the cards, choose the cards, the reading |
| My Journey | A star, a finished constellation, Soul Portrait, its questions and fragments, an entry, write, edit |
| Relationships | Add a person, invite, an invitation received |
| Profile | Account (sign in, create, sign out, remove saved data, delete account), new password, birth details, reminder, subscription, About |

**Soul Portrait.** Eight chapters, each tied to a planet, with three optional questions. When a chapter is answered its
fragment appears. What the chart suggests and what the reader said are always shown apart.

**Subscription.** Free and Kosmia+ side by side; yearly $49.99 or monthly $9.99. The button is inactive because payment is
not switched on.

## First visit

1. Welcome: begin with birth details, explore with a sample chart, or sign in.
2. Birth details: date, time (or "I don't know the time") and place.
3. The first discovery: the Sun sign and the first star.

The sample chart is 6 January 1990, 07:30, London, and is always labelled as a sample. These three pages still have the
earlier parchment look (design system, section 11).

## Signed out and signed in

| | Signed out | Signed in |
|---|---|---|
| Chart, sky, calendar, Moon | Calculated | The same |
| Today's words, horoscope | General texts | Written by Claude |
| Kassandra, joined card readings, portrait fragments | Short list and plain text | Written by Claude, with a daily limit |
| Stars, cards, journal, people | Kept in this browser | Also kept in the account, on every device |
| Morning reminder | Yes, no account needed | The same |

Nothing in the app may depend on being signed in to open. Always test signed out.
