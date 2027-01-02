# Kosmia

*Discover yourself. Illuminate your universe.*

A personal astrology companion for the phone: a daily card read from the real sky, the birth chart, horoscopes, tarot, a
guide to talk to, and a sky of stars that lights up as the reader explores. Live at https://kosmia-app.netlify.app.

It is a static site with a few Netlify functions. Supabase keeps the accounts. There is one version of the app, at `/v3`;
every other address leads there.

- Working rules: `CLAUDE.md`
- Look and content: `design/`
- Earlier versions, whole: git tag `archive-versions-1-and-2`

## What is where

```
tools/v3/                 the sources of the app
  build.py                writes public/v3 from everything below
  base/                   places, chart, windows, account (app.js), texts, star engine, page
  render.js home.css      the home
  scene.js                the landscape and its light
  sun.js zones.js         the real sunrise and sunset of the reader's region; where each time zone lies (made by zones.py)
  glass.css windows.css   the glass and the windows
  windows.js              the ten main windows
  places.js paint.js      pictures of the places; painted icons
  more.js account.js      horoscope and subscription; earlier data, password, deletion, service worker
  icons.css sw.js         icon styles; the reminder's background script

public/                   what is served
  v3/                     the built app, and its paintings in a/
  sky.js forecast.js      astronomy; general horoscope texts
  tarot.js art/deck/      the 78 cards
  cloud.js                sign-in and sync
  v2/sw.js                shows reminders turned on in the earlier version; must stay

netlify/functions/        the server side
lib/                      Claude, Supabase, Web Push, reminder
supabase/                 database schema and how to undo each step
scripts/build-config.sh   writes public/config.js during the Netlify build
tools/kosmia-art/living-landscape/   how the paintings were made
```

`docs/`, `design/retired/` and the other folders of `tools/kosmia-art/` belong to earlier versions.

## Changing the app

```sh
python tools/v3/build.py
```

Edit `tools/v3/`, then build. Never edit the scripts or `index.html` in `public/v3/`: the next build overwrites them. The
build patches the base sources by exact text, so it stops with an error when a line it looks for has changed.

To see it locally:

```sh
python -m http.server 8888 -d public      # then open http://localhost:8888/v3/
```

Without `public/config.js` the app runs without accounts. Everything else works, and the written texts are the general ones.
To include accounts, run `SUPABASE_URL=... SUPABASE_ANON_KEY=... sh scripts/build-config.sh` first. The functions need
`netlify dev`.

Helpful addresses while working on the landscape:

| Address | Shows |
|---|---|
| `/v3/?hour=17` | The landscape at the painted hour 17, an hour before sunset (6 is sunrise, 18 sunset) |
| `/v3/?lapse=60` | A whole day in 60 seconds |
| `/v3/?plain` | The version without the graphics chip |

There is no test suite in the repository. The browser checks used so far are in the owner's folder
`kosmia-work-2026-12-29/k28/tests`. Check at 390×664 and 390×844, signed out and signed in.

## How it works

**The sky.** `public/sky.js` calculates charts, aspects, phases, events and transits with
[astronomy-engine](https://github.com/cosinekitty/astronomy), in the browser and again on the server. Places of birth are
looked up with Open-Meteo.

**The words.** Signed out, the reader gets general texts chosen by today's real sky. Signed in, Claude writes them through
`lib/claude.mjs`. The server calculates the astronomy itself and never takes it from the browser. If Claude cannot answer,
the same request goes to OpenAI's text model, so the reader is not left without words.

**What is kept.**

| Where | What |
|---|---|
| The browser (`localStorage`) | Everything the reader does: `kosmia-v2`, and a few keys beginning with `kosmia-v3-`. The region for the sun (`kosmia-v3-here`) stays only here |
| Supabase, `profiles.settings.v2` | The same, for a signed-in reader. The newest copy wins and discoveries are joined |
| Netlify Blobs | Written days and horoscopes, reminder subscriptions, the key pair for notifications |

The name `v2` in keys and addresses is historical. Renaming it would lose people's data and reminders.

Journals, dreams, readings and people from the first versions are copied in once, when the reader signs in
(`tools/v3/account.js`). The original rows are only read.

## The functions

| Function | Address | What it does |
|---|---|---|
| `v2.mjs` | `POST /api/v2` | The written day, Kassandra's answers, a joined card reading, a portrait fragment. Signed-in only, with daily limits |
| `horoscope.mjs` | `GET /api/horoscope` | One horoscope per sign, area and period, written once and kept |
| `v2-push.mjs` | `/api/v2/push` | Turns the morning reminder on and off for a device |
| `v2-remind.mjs` | hourly | Sends the reminder at the hour each device chose |
| `here.mjs` | `GET /api/here` | The area of the reader's connection, to about 50 km, for the sun of the landscape. Kept nowhere on the server |
| `keepalive.mjs` | daily | A tiny read, so the free Supabase project does not pause |

## Settings

Set these in Netlify. `.env.example` lists them; `.env` is for local work and is never committed.

| Name | Needed by | Secret |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Build and functions | No, they are public by design |
| `ANTHROPIC_API_KEY` | Functions | Yes |
| `OPENAI_API_KEY` | Functions (fallback text); local art scripts | Yes |
| `ANTHROPIC_TEXT_MODEL`, `OPENAI_TEXT_MODEL` | Optional | No |
| `V2_DAY_LIMIT`, `V2_ASK_LIMIT`, `V2_READING_LIMIT`, `V2_FRAGMENT_LIMIT` | Optional: uses per reader and day (6, 15, 10, 12) | No |

Secret keys stay on the server. Never put them in `config.js` or anything else under `public/`.

**Supabase.** Apply `supabase/migrations/`. Every table has row-level security, so readers reach only their own rows.
Accounts use email and password, without a confirmation email. Set the Site URL to the live address: the link for a new
password leads to `/`, which forwards to `/v3/`.

## Putting it online

1. Build, check, commit and push to `main`.
2. Deploy a clean copy of the committed files to the Netlify site. Leave out `.env`, `node_modules`, `docs`, `design` and
   `tools`. The copy is about 19 MB, and Netlify installs the packages itself.
3. Check the live site: `/` and an old address lead to `/v3/`, the live `app.js` is the one in the repository, and the app
   opens signed out.

Netlify runs `scripts/build-config.sh` and publishes `public/`. Redirects and headers are in `netlify.toml`.
