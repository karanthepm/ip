# Brainstorm notes — more programs + cover page (2026-12-07/08)

Status (updated 2026-12-08 session 2): **pages approved, approach C chosen, design doc written** → `docs/superpowers/specs/2026-12-08-more-programs-design.md` (that file now supersedes these notes). Session-2 decisions: list + two-slot pages kept as drawn (takeaway lines stay); cover approved with a "See timings & register" button on the Intuition tile; YES!+ renamed **"YES!+ / HPY"** (Happiness Program for Youth, link stays `/yesplus`); YES!+ / HPY gets a "Register your interest" Google Form (created + published by Claude 2026-12-08), shown below announced programs too.

## Decided by Karan

- **Only Karan uses it** for now (no other teachers in this build).
- New program sites, same pattern as `/ip` (a page per batch `?batch=<name>`, its WhatsApp message, an update page):

| Link | Program | For | Length |
|---|---|---|---|
| `/ip` | **Intuition Process** (rename from "Intuition Program" everywhere) | 5–18, three age groups | as today |
| `/hp` | Happiness Program | 18+ | 3 or 4 days, 3-hour sessions |
| `/ssp` | Sahaj Samadhi Meditation | 18+ | 3 days, 2-hour sessions |
| `/yesplus` | YES!+ (`/yes` rejected: YES! is a separate program) | 18–30, college students and youth | 4–6 days |
| `/aolprograms` | **Cover page** for all programs | everyone | — |

- A batch (HP/SSP/YES!+): dates, venue, **one time slot, sometimes two at the same venue**, each slot with its own Register link; teachers; phones. Any time of day.
- `/hp`, `/ssp`, `/yesplus` main links **list all upcoming programs** of that type (soonest first). `/ip` keeps one featured batch and no list.
- Cover `/aolprograms`: **tiles that show each program's next dates so people can register straight from the cover.**
- Looks (all three approved 2026-12-08, mockup `merged-designs.html`):
  - **A Happiness: "Sunrise"** — photo top (golden sun above clouds, Zetong Li, Unsplash `W1wqMFMPmQ0`) with warm saffron tint fading to #FFFDF6; Marcellus headings; indigo #23255E buttons.
  - **B Sahaj Samadhi: "Still lake"** — photo top (blue-hour lake, Howard Walsh, Unsplash `puiEPnbtF9k`) darkened to dusk indigo + drawn ripples; Cormorant Garamond headings; lavender body #F7F5FC; #3E3C8F buttons.
  - **C YES!+: "Campus energy"** — photo top (yellow-orange curves, Andrei Castanha, Unsplash `0_92Evj4rOc`) behind white tilted "YES!+" sticker wordmark (Baloo 2); #C8283A buttons with outline; teal #0B6A69 accents.
- Logo for the new programs: `assets/aol-logo.png` (the main Art of Living logo Karan supplied; wide, transparent → sits on a white plate on photo tops).
- WhatsApp messages: Karan's HP and Sahaj texts (in this conversation, 2026-12-08); **YES!+ uses the HP message for now**, real text later.

## My proposals (shown, not yet confirmed)

- No fixed program length in the system: days come from the dates; slot times typed as start–end.
- "Who it's for" line editable per program, defaults to Karan's wording.
- **No statistics or medical claims** on pages (official pages carry unsourced %s; dropped "boosts immunity").
- Happiness pages carry the official note: tell the teacher beforehand if you have asthma, high blood pressure, a heart condition or back pain.
- "What you'll do" line: HP = Sudarshan Kriya breathing, meditation, gentle yoga; YES!+ = breathwork, meditation, discussions, group activities. Takeaways paraphrased from official pages + Karan's lists (no copied text).
- Cover: fixed tile order (IP, HP, SSP, YES!+); adult tiles show only the next program + "All … programs"; IP tile has no Register button (8 links / 3 age groups) → links to the featured batch only; empty tile → "New dates coming soon" + phones; "Rohini, Delhi" set once.
- Photo credits shown small (licence doesn't require it). Production: self-host compressed photo copies + fonts rather than loading from Unsplash/Google.

## Still open (ask Karan, in this order)

1. OK on the **list page** and **two-slot batch page** (`hp-list-and-two-slots.html`) and the **cover** (`cover-aolprograms.html`).
2. Then lay out **build approaches** in their own message, e.g. separate repos per link (`hp`, `ssp`, `yesplus`, `aolprograms`) with copied code vs. one shared codebase publishing all of them; one Sheet + one update page/passcode for all programs vs. one per program. The cover needs to read every program's data.
3. Design doc → builder check → Karan's approval → writing-plans.

## Facts from the official pages (read by a Sonnet subagent, 2026-12-08; summarised, may miss fine print)

- Happiness Program page: no age stated; 2–3 hours/day, 3- or 6-day formats; Sudarshan Kriya; health disclosure note.
- YES!+ page: "students in institutions", no age range; 3–5 day workshop or semester module.
- Intuition Process page: age groups match; its own length details contradict each other.
- Karan's own formats win for his batches.

## Mockups

Saved (git-ignored) in `.superpowers/brainstorm/76522-1796676016/content/`: `program-themes.html` (first drawn looks), `merged-designs.html` (approved A/B/C), `hp-list-and-two-slots.html`, `cover-aolprograms.html`. Restart the viewer with the brainstorming skill's `start-server.sh --project-dir "<this folder>"` to show them again.

## Parked idea (2026-12-07): hosting for ~500 teachers

Explained, not pursued: would need a real database with per-teacher sign-in (Google or email code), per-batch fetch, admin page, pilot of 5–10 teachers first, likely a custom domain (neutral name or under Art of Living's own domain if they adopt it). GitHub Pages traffic limits are not the bottleneck (≈100 GB/month soft limit vs ~30 GB estimated; unverified current numbers).
