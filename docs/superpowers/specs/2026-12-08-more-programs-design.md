# More programs + cover page — Design

Date: 2026-12-08 · Status: **APPROVED by Karan 2026-12-08** (Opus 5.5 builder check done, 5 questions answered; Karan's review of my calls applied). Cover address confirmed: karanthepm.github.io/aolprograms · Builds on `docs/design-v1.1.md` (Intuition v1.1, live at https://karanthepm.github.io/ip)

## Why

Karan teaches several Art of Living programs in Rohini, Delhi, not only the Intuition Process. Today only Intuition has pages, a WhatsApp message and an update wizard. For his other programs he still hand-writes messages and edits the Linktree. He wants the same setup for **Happiness Program**, **Sahaj Samadhi Meditation** and **YES!+ / HPY**, plus one **cover page** that shows every program's next dates so people can register straight from it.

**Only Karan uses it** for now. Other teachers using it is parked (notes at the end of `docs/brainstorm-2026-12-08-more-programs.md`).

## Goals

| Link | Program | For | What the main link shows |
|---|---|---|---|
| `/ip` | **Intuition Process** (renamed from "Intuition Program" everywhere) | 5–18, three age groups | unchanged: one featured batch, no list |
| `/hp` | Happiness Program | adults, 18+ | **list of all upcoming programs**, soonest first |
| `/ssp` | Sahaj Samadhi Meditation | adults, 18+ | list, as `/hp` |
| `/yesplus` | **YES!+ / HPY** (Happiness Program for Youth) | college students and youth, 18–30 | list, as `/hp`, plus a "Register your interest" box |
| `/aolprograms` | **Cover page** for all programs | everyone | one tile per program with its next dates |

For each of `/hp`, `/ssp`, `/yesplus`:
- **A page per batch:** `?batch=<name>`, like `/ip`.
- **A WhatsApp message per batch** (a `share.html` like `/ip`'s).
- **Updating batches** through a passcode-protected update page (see "Update page").
- A batch has dates, a venue, **one time slot or two at the same venue**, each slot with its own Register link, teachers and phone numbers. Any time of day.

## Non-goals

- Other teachers, sign-in or per-teacher data.
- Changing how `/ip` looks or behaves, apart from the rename.
- Reading dates or links from Art of Living pages; Karan types them.
- Storing anyone's personal details on the site. The YES!+ / HPY interest list lives in a Google Form (see below), never in the program Sheet.
- Statistics, percentages or medical claims on **pages**. (The WhatsApp messages are Karan's own texts and stay word for word, including "Boosts immunity" in the Sahaj message — Karan 2026-12-08.)

## Anti-goals (a failure even if it "works")

- **The live `/ip` link breaks or changes**, even briefly, at any step.
- An Intuition parent sees other Intuition batches. v1.1's rule stands: the cover shows **only the featured** Intuition batch.
- A page or tile with no way to reach the teacher: every empty, ended or unknown state shows phone numbers.
- Personal data in anything published: the program Sheet tabs are published as CSV and are readable by anyone with the link.
- Unsourced claims copied from official pages onto the site pages ("No.1", percentages, immunity, testimonials).

## Approaches considered (decided by Karan: C)

GitHub only serves `karanthepm.github.io/<name>` from a repo called `<name>`, or from a `<name>/` folder in the user-site repo `karanthepm.github.io`. That shaped the options.

| Option | Trade-off | Decision |
|---|---|---|
| A. One repo for everything: user-site repo `karanthepm.github.io` with folders for all five links; retire the `ip` repo | One copy of the code; but the live `/ip` link must be moved, and a bad switch breaks the link parents already have | Rejected |
| B. One repo per link (`hp`, `ssp`, `yesplus`, `aolprograms`), code copied into each | `/ip` untouched; but four or five copies of the code, every fix repeated | Rejected |
| **C. `/ip` stays in its repo (rename only); the user-site repo `karanthepm.github.io` serves `/hp`, `/ssp`, `/yesplus`, `/aolprograms` from one shared set of code** | Live link never at risk; the three similar programs share code; one Sheet, one passcode. Cost: Intuition's code and the new code are two copies (acceptable: Intuition's page is genuinely different — age groups, 8 links) | **Chosen** |

**Must be checked first (plan step 1):** once the user-site repo `karanthepm.github.io` exists, GitHub keeps serving `karanthepm.github.io/ip` from the `ip` repo. Expected, not yet verified. Check it before anything depends on it, without touching the `ip` repo. Creating the repo needs Karan's yes.

## Decided by Karan

### Looks (mockup `merged-designs.html`, approved 2026-12-08)
- **Happiness — "Sunrise":** photo top (golden sun above clouds, Zetong Li, Unsplash `W1wqMFMPmQ0`) with a warm saffron tint fading to `#FFFDF6`; Marcellus headings; indigo `#23255E` buttons.
- **Sahaj Samadhi — "Still lake":** photo top (blue-hour lake, Howard Walsh, Unsplash `puiEPnbtF9k`) darkened to dusk indigo, with drawn ripples; Cormorant Garamond headings; lavender body `#F7F5FC`; `#3E3C8F` buttons.
- **YES!+ / HPY — "Campus energy":** photo top (yellow-orange curves, Andrei Castanha, Unsplash `0_92Evj4rOc`) behind a white, tilted "YES!+" sticker wordmark (Baloo 2); `#C8283A` buttons with an outline; teal `#0B6A69` accents.
- **Logo** on all new pages: `assets/aol-logo.png` (main Art of Living logo; wide, transparent; sits on a white plate on photo tops).

### List page and batch page (mockup `hp-list-and-two-slots.html`, approved 2026-12-08)
- **Main link** (`/hp` and the same for `/ssp`, `/yesplus`): heading, "Offline · for adults, 18+", "Upcoming programs. Pick the dates and time that suit you." Then one card per upcoming batch, soonest first: dates, days of the week, venue, one row per slot (time + Register button), and a "Full details" link to the batch page. A batch drops off by itself once it ends. Phones at the foot.
- **Batch page** (`?batch=<name>`): name, audience, dates, days; "Choose one time:" with one row per slot (label such as Morning/Evening, time, Register button); for Happiness, the health note *"If you have asthma, high blood pressure, a heart condition or back pain, please tell the teacher before the program."* under the slots; venue with Open in Maps; "What you'll take away" list; phones.
- Takeaway lines "Boost energy levels" and "Improve quality of sleep" **stay** (Karan 2026-12-08).

### Cover page `/aolprograms` (mockup `cover-aolprograms-v5.html`, approved 2026-12-08)
- Heading "Upcoming programs", place line "Rohini, Delhi" (set once).
- **Fixed tile order:** Intuition, Happiness, Sahaj Samadhi, YES!+ / HPY. Each tile is in its program's colours.
- **Intuition tile:** featured batch's dates and venue, "3 age groups" and a **"See timings & register" button** that opens the featured batch page (no Register links on the cover).
- **Adult tiles:** the **next** program only: dates, venue, one row per slot with a Register button, and an "All … programs" link to that program's list.
- **No upcoming dates:** "New dates coming soon" plus phones — never an empty or broken tile.
- Phones at the foot.

### Dates and when a batch drops off (Karan 2026-12-08, from the builder check)
- **A batch always runs on back-to-back days** (no skipped days). The update page stores a **first day** and a **last day** (real dates); the site builds the dates text ("24th to 27th December 2026") and the days text ("Thursday to Sunday") from them, and sorts by first day.
- **An adult batch stays on its program's list and on the cover until 11:59 PM India time on its last day**, including while it is running, with its Register buttons. From midnight it is gone. ("Upcoming" = last day is today or later, today in India time.)
- The cover's "next program" = the upcoming batch with the earliest first day.
- **The batch's own page ends at the same moment** (Karan 2026-12-08): from midnight after the last day, `?batch=<name>` shows "This program has ended" with phone numbers — no 15-day grace for Happiness, Sahaj or YES!+ / HPY. **Intuition keeps its v1.1 rule** (auto-end 15 days after the last day). Ended batches stay in the Sheet (never deleted); the manual End action stays.

### The bare address `karanthepm.github.io/` (Karan 2026-12-08)
- **No redirect to the cover.** People reach the cover only by typing its full address.
- The bare address is reserved for **Karan's own portfolio / About me**, a separate future project (Karan will share an About-me document). **Out of scope here:** this build must not put anything at the repo root that the portfolio would have to undo; a minimal placeholder at most, if GitHub needs one.

### YES!+ / HPY name
- Shown as **"YES!+ / HPY"** with "Happiness Program for Youth" spelled out on the cover tile, list page, batch pages and WhatsApp message. On the Campus energy look the tilted sticker keeps "YES!+"; the full name sits under it as plain text.
- Link stays **`/yesplus`** (`/yes` rejected: YES! is a separate program).

### YES!+ / HPY "Register your interest"
- A **Google Form**, already **created and published** (2026-12-08) in Karan's personal builder account:
  - Public link: `https://docs.google.com/forms/d/e/1FAIpQLSettZZAp591-hmZ8Rla_x3yvCHdsF0qbs5jCvMNo8FazpaINQ/viewform`
  - Questions (all required): Name; Email (must be an email); Phone number (Indian mobile, optional +91); Age (whole number). No Google sign-in needed.
- **Where it shows:**
  - **No upcoming YES!+ / HPY dates:** the box is the tile's main action — "New dates coming soon." + "Register your interest" button.
  - **Dates announced:** it stays, in a light teal dashed box **below** the announced program: "Can't make these dates? Register your interest and we'll tell you about the next one." with an outlined button (so Register stays the main action). On the cover tile, the `/yesplus` list (below the last card) and each YES!+ / HPY batch page (below the Register buttons).
- The button opens the form in a new tab. The form link is **one setting Karan can change on the update page**.
- Only YES!+ / HPY gets it.

### WhatsApp messages (Karan's own texts, 2026-12-07)
The share page builds the message from the batch's data in Karan's format. Fill-ins in `{braces}`.

Happiness Program:
```
Art of Living Presents Offline Happiness Program 

📅{dates}

Day: {days}

🕐 {slot time} |Register at: {slot link}        ← one line per slot

📍{venue}
{maps link}

Workshop Takeaways:
1. Relax deeper with Meditation, Yoga and Breathwork.
2. Boost energy levels.
3. Improve quality of sleep.
4. Weekly reconnect.
5. Reduction in stress and anxiety levels.

Contact:  {phone 1}, {phone 2}
```

Sahaj Samadhi:
```
The Art of Living 🧘🏻‍♀🧘🏻‍♂SAHAJ SAMADHI PROGRAM!
With {teachers}🌸

Sahaj means effortless, and Samadhi means deepest states of meditation, equanimity, peace and relaxation. 

Benefits of Meditation:
•  Calms the mind
•  Overcome stress 
•  Connects within
•  Boosts immunity 
•  Reduces anxiety
•  Increases energy

Date: {dates} ({days})

Time: {slot time}        ← one line per slot

Venue: {venue} 

Registration link: 
{slot link}        ← one per slot

Happy to help: {phone 1} , {phone 2}
```

YES!+ / HPY: **uses the Happiness message for now**, with the heading naming "YES!+ / HPY (Happiness Program for Youth)"; Karan sends the real text later.

## My calls (Karan can override)

- **No fixed program length in the system:** days come from the first and last day; slot times are typed as start–end. (Karan's formats: Happiness 3 or 4 days of 3 hours; Sahaj 3 days of about 2–2.5 hours; YES!+ 4–6 days.)
- **"Who it's for" line** is editable per program; defaults: "Offline · for adults, 18+" (Happiness, Sahaj), "College students and youth, 18–30" (YES!+ / HPY).
- **"What you'll do" line:** Happiness = Sudarshan Kriya breathing, meditation, gentle yoga; YES!+ / HPY = breathwork, meditation, discussions, group activities. Takeaways paraphrased from the official pages and Karan's lists; no copied text, no statistics.
- **Photo credits** shown small in the footer (licence doesn't require it). **Self-host** compressed copies of the three photos and the fonts rather than loading them from Unsplash or Google Fonts.
- **Data:** one new tab **"Programs"** in the existing Sheet for all three adult programs — one row per batch with a `program` column (`hp` / `ssp` / `yesplus`), and slot 1 and slot 2 columns (time, label, Register link). Batch rules carried over from v1.1: name locked after first save, auto-end 15 days after last day, manual End, batches never deleted, ended name reusable. The tab is published as its own CSV. Program-level settings (who-for line, interest form link) in a small third tab **"Settings"**, also published (they are public anyway).
- **Update page:** the existing `/ip/update.html` keeps editing Intuition, unchanged. A new update page in the user-site repo (`/aolprograms/update.html`) edits Happiness, Sahaj and YES!+ / HPY, with a **"Which program?"** first step and the program settings. **Same Apps Script deployment, same passcode, same lockout** (10 wrong → 5 minutes, not to be raised again).
- **Apps Script** gains a `tab` (or `program`) field in its requests. **A request without it must behave exactly as today** (first tab, Intuition), so the live `/ip` wizard keeps working before and after the redeploy. Today it uses `getSheets()[0]`: the new tabs must go **after** Sheet1, and the code must pick tabs by name.
- **Cover data:** reads the Intuition CSV (existing) and the Programs CSV; a fetch that fails shows "New dates coming soon" + phones on that tile, never a broken page.
- **Rename** "Intuition Program" → "Intuition Process" in the `ip` repo (page text, message, wizard, README, docs). Not the repo name or links.
- **Maps link:** an optional "Maps link" field per batch where Karan pastes his own short link (e.g. his tiny.cc link); empty → a Google Maps search built from the venue address. Used by "Open in Maps" and the WhatsApp message. (Approved by Karan 2026-12-08.)
- **Main link of an adult program with nothing upcoming:** "New dates coming soon" + phones (and, for YES!+ / HPY, the interest box as the main action).

## Steps only Karan does

- "Publish to web" for the new Sheet tabs (a Google confirm dialog; Claude leaves it to Karan).
- Typing the passcode (Claude never sees or types it).
- Saying yes to creating the user-site repo and to each deploy of the Apps Script.

## Left to the builder

- File layout inside the user-site repo and how the three programs share code (one page script reading a program setting is expected).
- Exact Sheet column names, test names, CSS structure.
- How the WhatsApp message templates are stored per program.
- How the update page adapts v1.1's wizard steps for slots (copying and trimming `js/wizard.js` is acceptable; Intuition's wizard is not changed).
- Image sizes and compression.

## Testing

- Unit tests with `node --test`, in the user-site repo, as in `ip` (110 tests today): list ordering and drop-off, slot rendering (one and two slots), next-batch pick for the cover, empty and failed-fetch tiles, message building per program, interest box rules, update-page validation.
- `ip` repo: existing 110 tests pass after the rename.
- Apps Script: tests for "no `tab` field = old behaviour" plus the new tab actions.
- Live checks before calling it done: `/ip` unchanged (page, share, update) after every step; each new link on a phone screen size; WhatsApp message copy; a save and revert through the new update page, with Karan typing the passcode.

## Mockups

Git-ignored, in `.superpowers/brainstorm/78288-1796677224/content/`: `hp-list-and-two-slots.html`, `cover-aolprograms-v5.html` (latest cover). Earlier session: `.superpowers/brainstorm/76522-1796676016/content/merged-designs.html` (the three looks).
