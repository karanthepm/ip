# IP Program Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Run every command in the foreground — never `run_in_background`.

**Goal:** A phone-friendly program page at `karanthepm.github.io/ip`, a WhatsApp-message page at `/ip/share`, and an update wizard at `/ip/update`, all backed by a Google Sheet on Karan's personal Google account (read via Publish-to-web CSV, written via a passcode-protected Apps Script).

**Architecture:** Static site, no build step, no dependencies. Plain ES modules: pure logic (CSV parsing, config validation, page model, message text) is unit-tested with Node's built-in test runner; two thin HTML pages do the DOM work. Data comes from the Sheet's "Publish to web" CSV at page load.

**Tech Stack:** HTML, CSS (custom properties per season), vanilla JS ES modules, `node --test` (Node 22, already installed), GitHub Pages via `gh` (logged in as `karanthepm`, `repo` scope).

**Spec:** `docs/design.md`

## Global Constraints

- Address: `https://karanthepm.github.io/ip` (repo `ip`, public, Pages from `main` root); message page `https://karanthepm.github.io/ip/share`.
- Zero runtime dependencies, zero npm packages; tests use `node:test` + `node:assert/strict` only.
- Card order and buttons are fixed (spec "Decided by Karan"):
  1. `IP Juniors · Ages 5–8` → `New student`, `Repeater`
  2. `IP Kids & Utkarsh Yoga · Ages 8–13` → `New student`, `IP Kids repeater`, `Utkarsh Yoga repeater`
  3. `IP Teens & Medha Yoga · Ages 13–18` → `New student`, `IP Teens repeater`, `Medha Yoga repeater`
- Missing/invalid link → button label `Contact the teacher`, href `tel:<digits of phone 1>`.
- Season looks: `Winter`, `Christmas`, `Spring`, `Summer`; unknown/blank → `Winter`.
- WhatsApp text must match the template in `docs/design.md` character for character (emojis, spacing, ` , ` between phones).
- Never insert Sheet values with `innerHTML`; use `textContent` / attributes only.
- Page heading = `{Season title} Intuition Program for Kids and Teens`.
- Fixed constants: registration link text `karanthepm.github.io/ip`; video `https://youtu.be/h_bq8gqWxyE`.

## Review Focus

1. **Venue with commas and quotes** (`Mandir Hall, Dharam Kunj Appt., Sector 9, Rohini Delhi`) — CSV parser must keep it as one value. Test in Task 1.
2. **Sheet unreachable / offline / not yet published** — page shows the friendly fallback with phone numbers, never a blank page. Test in Task 2 (model for `null` config) + manual check in Task 5.
3. **Link cell with stray spaces, no `https://`, or random text** — trimmed; anything not starting `http://` or `https://` counts as missing → `Contact the teacher`. Test in Task 2.
4. **Phone typed with spaces/dashes/`+91`** (`97160 30423`) — `tel:` uses digits only (keep leading `+`); message shows the phone exactly as typed. Tests in Tasks 2 and 3.
5. **Season cell typed in lowercase or with spaces** (` christmas `) — normalised case-insensitively; unknown → Winter. Test in Task 1.
6. **Wizard save with no internet / wrong passcode** — friendly error, nothing half-written (script writes all rows inside one lock). Tests in Task 5.

The passcode is a secret: no task may ask for, store in the repo, print, or type it. Only Karan enters it (Script Properties, and the wizard's password field).

---

## File Structure

```
index.html            parents' page (thin: loads data, calls renderPage)
share.html            WhatsApp message page (thin)
update.html           Karan's update wizard (thin)
js/wizard.js          WIZARD_STEPS, warningsFor, toPayload, saveBatch
apps-script/Code.gs   doPost: passcode check, lockout, write values
docs/apps-script-setup.md  Karan's Apps Script deploy steps
css/style.css         layout + 4 season palettes via [data-season]
js/settings.js        SHEET_CSV_URL, FIXED constants, FIELD list
js/sheet.js           parseCsv, toConfig, loadConfig
js/page.js            buildPageModel (pure) + renderPage (DOM)
js/message.js         buildMessage, whatsappUrl, missingForMessage
assets/logo.png       Art of Living Children & Teens logo
sample-data.csv       fixture = today's winter batch (also used for ?data=sample preview)
sheet-template.csv    empty template Karan imports into Google Sheets
docs/sheet-setup.md   Karan's phone-friendly setup steps
tests/*.test.js       node --test
package.json          {"type":"module","scripts":{"test":"node --test tests/"}}
```

## The Sheet layout (decided here; used by Tasks 1, 4)

Three columns: `Key | What to fill | Value`. Code reads column A (key) and C (value); Karan only edits C. Keys, in row order:

| Key | Required | Example (sample-data.csv) |
|---|---|---|
| season_look | no (default Winter) | Winter |
| season_title | yes | Winter Vacations Special |
| area | yes | North Delhi |
| teachers | yes | Karan Rohera |
| dates | yes | 31st Dec 2026 to 3rd Jan 2027 |
| message_time | yes | 10 AM onwards |
| venue | yes | Mandir Hall, Dharam Kunj Appt., Sector 9, Rohini Delhi |
| juniors_timing | yes | 7:00 – 9:00 PM |
| kids_timing | yes | 10:00 AM – 3:30 PM |
| teens_timing | yes | 1:00 – 6:15 PM |
| link_juniors_new | yes | (winter fresher URL from today) |
| link_juniors_repeat | yes | … |
| link_kids_new | yes | … |
| link_kids_repeat | yes | … |
| link_utkarsh_repeat | yes | … |
| link_teens_new | yes | … |
| link_teens_repeat | yes | … |
| link_medha_repeat | yes | … |
| phone_1 | yes | 97160 30423 |
| phone_2 | no | 9818734540 |

Sample links = the 8 URLs published to Linktree on 2026-12-05 (Juniors new `event_id=1078969…pkg_id=23903`, Kids new `1078973…23904`, Teens new `1080904…24209`, repeaters = same + their `dis_id`). Take them from `~/.claude/projects/-Users-karanrohera/memory/project_aol_linktree.md` context or ask Karan; do not invent.

---

### Task 1: Project setup, CSV parsing and config

**Files:**
- Create: `package.json`, `js/settings.js`, `js/sheet.js`, `sample-data.csv`, `sheet-template.csv`, `tests/sheet.test.js`, `.gitignore` (`.superpowers/`, `.DS_Store`)

**Interfaces:**
- Produces:
  - `settings.js`: `export const SHEET_CSV_URL = ''` (filled in Task 4); `export const FIXED = { registrationLinkText: 'karanthepm.github.io/ip', videoUrl: 'https://youtu.be/h_bq8gqWxyE' }`; `export const FIELDS` = array of `{ key, required }` in the table order above; `export const SEASONS = ['Winter','Christmas','Spring','Summer']`.
  - `sheet.js`: `parseCsv(text: string): string[][]` (RFC 4180: quoted fields, `""` escapes, commas and newlines inside quotes, `\r\n`); `toConfig(rows: string[][]): Config` where `Config` = object keyed by FIELDS keys, values trimmed strings (`''` if absent), plus `season` = normalised season name, plus `missing: string[]` = required keys whose value is `''`; `loadConfig(url: string, fetchFn = fetch): Promise<Config|null>` → `null` on network error / non-200 / empty body.

- [ ] **Step 1:** `git init` in the project folder; create `package.json` and `.gitignore`.
- [ ] **Step 2: Write failing tests** in `tests/sheet.test.js`:
  - `parseCsv keeps quoted venue with commas as one cell`: input `'venue,,"Mandir Hall, Dharam Kunj Appt., Sector 9, Rohini Delhi"'` → `[['venue','','Mandir Hall, Dharam Kunj Appt., Sector 9, Rohini Delhi']]`
  - `parseCsv handles "" escapes and CRLF`: `'a,,"say ""hi"""\r\nb,,x'` → `[['a','','say "hi"'],['b','','x']]`
  - `toConfig reads key from column A and value from column C, trimmed`
  - `toConfig lists empty required keys in missing` (blank `link_teens_repeat` → `missing` includes it; blank `phone_2` → not included)
  - `toConfig normalises season`: `' christmas '` → `'Christmas'`; `'Autumn'` and `''` → `'Winter'`
  - `toConfig ignores unknown keys and header row`
  - `loadConfig returns null when fetch rejects` and `when status is 404` (stub `fetchFn`)
  - `sample-data.csv parses with no missing fields` (read file with `node:fs`)
- [ ] **Step 3:** Run `npm test` → expect FAIL (module not found).
- [ ] **Step 4:** Implement `settings.js` and `sheet.js`; write `sample-data.csv` (header `Key,What to fill,Value` + all rows) and `sheet-template.csv` (same, Value column empty except `season_look` = `Winter`).
- [ ] **Step 5:** Run `npm test` → all PASS.
- [ ] **Step 6:** Commit `feat: sheet parsing and config`.

### Task 2: Parents' page

**Files:**
- Create: `js/page.js`, `index.html`, `css/style.css`, `assets/logo.png`, `tests/page.test.js`

**Interfaces:**
- Consumes: `Config`, `loadConfig`, `SHEET_CSV_URL`, `parseCsv`/`toConfig` (for `?data=sample`).
- Produces:
  - `buildPageModel(config: Config|null): PageModel` — `null` → `{ fallback: true, message: 'Program details are being updated. Please call the teacher.' }`; the phone numbers for this case come from a static fallback line hard-coded in `index.html` (both current numbers), since the Sheet is unavailable. Otherwise `{ fallback:false, season, heading, venue, dates, teachers, phones:[{display, tel}], cards:[{title, timing, buttons:[{label, href, isContact}]}] }` with titles/labels exactly as in Global Constraints.
  - `toTel(phone: string): string` — `'97160 30423'` → `'tel:9716030423'`; `'+91 97160-30423'` → `'tel:+919716030423'`.
  - `isLink(value: string): boolean` — true only for `http://` / `https://` after trim.
  - `renderPage(model: PageModel, root: HTMLElement): void` — DOM only, `textContent`, sets `document.body.dataset.season = model.season.toLowerCase()`.
- [ ] **Step 1: Write failing tests** in `tests/page.test.js` (use `sample-data.csv` via `toConfig(parseCsv(...))`):
  - `three cards in fixed order with fixed titles`
  - `button counts are 2, 3, 3 with exact labels`
  - `heading is "{season_title} Intuition Program for Kids and Teens"`
  - `missing link becomes Contact the teacher with tel of phone 1` (blank `link_medha_repeat`)
  - `non-URL text in a link cell is treated as missing` (`'coming soon'`) and `'  https://x.y  '` is kept trimmed
  - `toTel strips spaces/dashes and keeps leading +`
  - `null config gives fallback model`
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `page.js`. `index.html`: logo, `<main id="app">`, a static `<noscript>`/fallback line with both numbers, loads `js/page.js` as module; reads `?data=sample` (load `sample-data.csv` instead of `SHEET_CSV_URL`) and `?season=<name>` (override season, preview only). `style.css`: mobile-first, max-width 480px centred, cards white with radius 14px and soft shadow, two/three buttons in a row that wrap; palettes as CSS variables on `body[data-season=…]`:
  - winter: bg `linear-gradient(#9FD3F2, #E6F6FF)`, text `#0B2A4A`, primary `#0B2A4A`
  - christmas: bg `linear-gradient(#FFF8EC, #FDECEC)`, text `#3A1F1F`, primary `#B3121D`, accent `#1E6B3A`
  - spring: bg `linear-gradient(#DFF5E1, #F6FFF4)`, text `#1B3A1E`, primary `#2E7D32`
  - summer: bg `linear-gradient(#FFE29A, #FFB36B)`, text `#4A2A0A`, primary `#C2410C`
  - New-student button = filled primary; repeater buttons = outlined primary; Contact-the-teacher = muted grey outline.
- [ ] **Step 4:** Logo: ask Karan (via the controller) to supply the logo file or approve downloading the current Linktree profile image; save as `assets/logo.png`. Do not download without that approval.
- [ ] **Step 5:** `npm test` → PASS. Serve locally (`python3 -m http.server 8765` in the foreground for the check, then stop) and open `http://localhost:8765/?data=sample` at 390 px width: three cards, all buttons, no console errors.
- [ ] **Step 6:** Commit `feat: parents program page with season looks`.

### Task 3: WhatsApp message page

**Files:**
- Create: `js/message.js`, `share.html`, `tests/message.test.js`

**Interfaces:**
- Consumes: `Config`, `FIXED`, `loadConfig`.
- Produces: `buildMessage(config: Config): string` (template from `docs/design.md`; Contact line = `phone_1` alone if `phone_2` blank, else `` `${phone_1} , ${phone_2}` ``); `missingForMessage(config): string[]` (blank among season_title, area, teachers, dates, message_time, venue, phone_1); `whatsappUrl(text: string): string` = `'https://wa.me/?text=' + encodeURIComponent(text)`.
- [ ] **Step 1: Write failing tests:**
  - `buildMessage matches the template exactly for sample data` — assert full expected string (copy template from `docs/design.md`, substitute sample values).
  - `single phone gives "✍ Contact: 97160 30423"`
  - `two teachers appear verbatim in the "with" line`
  - `missingForMessage lists blank message fields`
  - `whatsappUrl encodes newlines and emojis` (decodeURIComponent round-trips to the input)
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `message.js`. `share.html`: same styling, shows the message in a read-only `<pre>`-like box (`white-space: pre-wrap`), a warning list if `missingForMessage` is non-empty, **Copy** (`navigator.clipboard.writeText`, show "Copied ✓"; fallback: select the text) and **Send on WhatsApp** (`<a href=whatsappUrl(...)>`). Supports `?data=sample`. `<meta name="robots" content="noindex">`.
- [ ] **Step 4:** `npm test` → PASS; local check of `share.html?data=sample`: text matches template, buttons present.
- [ ] **Step 5:** Commit `feat: whatsapp message page`.

### Task 4: Google Sheet setup guide (Karan does the Google steps)

**Files:**
- Create: `docs/sheet-setup.md`
- Modify: `js/settings.js` (`SHEET_CSV_URL`)

- [ ] **Step 1:** Write `docs/sheet-setup.md` in plain words for a phone/laptop: import `sheet-template.csv` into a new Google Sheet; add a dropdown (Data validation) on the season_look value cell with the 4 seasons; conditional formatting: column C, rule "is empty" → red, applied to required rows; protect columns A–B; File → Share → Publish to web → choose **the sheet tab** (not "Entire document"), format **CSV** → copy the link.
- [ ] **Step 2:** Controller hands the guide to Karan; Karan creates the Sheet, fills it (can start from `sample-data.csv` values), publishes, and sends back the CSV link. **Blocked until Karan provides it.**
- [ ] **Step 3:** Set `SHEET_CSV_URL`; run a foreground `curl -s "<url>" | head -5` to confirm CSV comes back; `npm test` still PASS.
- [ ] **Step 4:** Commit `chore: point page at published sheet`.

### Task 5: Update wizard + Apps Script save

**Files:**
- Create: `update.html`, `js/wizard.js`, `apps-script/Code.gs`, `docs/apps-script-setup.md`, `tests/wizard.test.js`
- Modify: `js/settings.js` (add `export const SAVE_URL = ''`)

**Interfaces:**
- Consumes: `FIELDS`, `SEASONS`, `loadConfig`, `isLink` (from `page.js`).
- Produces:
  - `WIZARD_STEPS`: `[{title:'Batch details', keys:['season_look','season_title','area','teachers','dates','message_time','venue']}, {title:'Timings', keys:['juniors_timing','kids_timing','teens_timing']}, {title:'Registration links', keys:[8 link keys in FIELDS order]}, {title:'Contacts', keys:['phone_1','phone_2']}]` then a Review & Save screen. Every FIELDS key appears exactly once.
  - `warningsFor(values: Record<string,string>): string[]` — one human-readable line per blank required field and per link field whose value is non-blank but not `isLink` (e.g. `"IP Teens repeater link is empty — parents will see Contact the teacher"`).
  - `toPayload(passcode: string, values): string` — `JSON.stringify({ passcode, values })` with only FIELDS keys, values trimmed.
  - `saveBatch(url, payload, fetchFn = fetch): Promise<{ok:boolean, error?:string}>` — POST with header `Content-Type: text/plain;charset=utf-8` (avoids CORS preflight to Apps Script); parses JSON reply; network failure → `{ok:false, error:'Could not reach Google. Check your internet and try again.'}`.
  - `Code.gs`: `doPost(e)` → reads JSON; passcode compared with Script Property `PASSCODE`; lockout via Script Property counter: 10 wrong attempts within 60 min → `{ok:false,error:'Too many wrong passcodes. Try again in an hour.'}`; on success writes value column C for rows whose column-A key is in the payload (ignores unknown keys), returns `{ok:true}` via `ContentService` JSON. Uses `LockService` around the write.
- [ ] **Step 1: Write failing tests** in `tests/wizard.test.js`:
  - `every FIELDS key appears in exactly one wizard step`
  - `warningsFor lists blank required fields but not blank phone_2`
  - `warningsFor flags "coming soon" in a link field`
  - `toPayload drops unknown keys and trims values`
  - `saveBatch sends text/plain POST and returns ok on {"ok":true}` (stub fetch, assert method/header/body)
  - `saveBatch returns friendly error when fetch rejects`
  - `saveBatch passes through server error text` (`{"ok":false,"error":"Wrong passcode"}`)
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `wizard.js`, `update.html` (one step per screen, Back/Next, large inputs, `type="url"` for links, `inputmode="tel"` for phones, season as a `<select>`; pre-fill from `loadConfig(SHEET_CSV_URL)`; Review screen lists all values + warnings; passcode `type="password"` field with an unchecked-by-default "Remember on this phone" (localStorage, try/catch); Save button disabled while saving; on success show "Saved ✓ — the page updates within about 5 minutes" + link to `share.html`; `<meta name="robots" content="noindex">`), `Code.gs`, and `docs/apps-script-setup.md` (plain steps: Extensions → Apps Script → paste → Project Settings → Script properties → add `PASSCODE` = a long passcode of Karan's choosing, typed by Karan only → Deploy → New deployment → Web app → Execute as **Me**, Who has access **Anyone** → Authorize → copy Web app URL).
- [ ] **Step 4:** `npm test` → PASS. Local check of `update.html?data=sample`: 5 screens, values pre-filled, warnings show for a blanked link.
- [ ] **Step 5:** Controller hands `docs/apps-script-setup.md` to Karan. **Blocked until Karan sends the Web app URL.** Never ask for, log, or type the passcode.
- [ ] **Step 6:** Set `SAVE_URL`; Karan does a test save from `update.html` (served locally) changing `message_time`, types the passcode himself; confirm the Sheet cell changed; Karan reverts it via the wizard. One deliberate wrong-passcode save shows the error.
- [ ] **Step 7:** Commit `feat: update wizard with passcode-protected save`.

### Task 6: Preview for Karan (approval gate)

- [ ] **Step 1:** Serve locally; capture phone-width screenshots of `index.html?season=winter|christmas|spring|summer` (live Sheet data), `share.html` and the wizard's first and review screens; also `index.html` with `SHEET_CSV_URL` temporarily pointed at a bad URL to show the fallback (revert after).
- [ ] **Step 2:** Show screenshots to Karan; apply colour/text tweaks he asks for (each tweak = edit + `npm test` + commit). **Do not proceed to Task 7 without his explicit go.**

### Task 7: Publish on GitHub Pages (only after Karan's go)

- [ ] **Step 1:** `gh repo create ip --public --source . --push` (foreground).
- [ ] **Step 2:** Enable Pages: `gh api -X POST repos/karanthepm/ip/pages -f 'source[branch]=main' -f 'source[path]=/'`.
- [ ] **Step 3:** Poll `gh api repos/karanthepm/ip/pages --jq .status` until `built` (foreground, max ~5 min).
- [ ] **Step 4:** Open `https://karanthepm.github.io/ip` and `/ip/share` in Chrome at phone width: real batch shows, buttons open the right artofliving.online pages (spot-check 2), Send on WhatsApp opens WhatsApp share.
- [ ] **Step 5:** Karan changes one harmless field via the live `https://karanthepm.github.io/ip/update` (e.g. message_time); confirm the parents' page and share page show it within ~5 minutes; Karan reverts.
- [ ] **Step 6:** Add `README.md` (what it is; how to update: the `/update` wizard, or edit the Sheet directly; how to change colours: `css/style.css`; how to change the passcode: Apps Script → Script properties) and commit + push.
