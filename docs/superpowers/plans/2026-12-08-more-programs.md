# More Programs + Cover Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Happiness (`/hp`), Sahaj Samadhi (`/ssp`) and YES!+ / HPY (`/yesplus`) program sites, a cover page (`/aolprograms`) and an update page for them, and rename "Intuition Program" → "Intuition Process" in the live `/ip` site, without ever breaking `/ip`.

**Architecture:** Approach C from the spec. The `ip` repo keeps serving `/ip`; it gets only the rename and a backward-compatible extension of the shared Apps Script (`apps-script/Code.gs`, which lives in the `ip` repo). A new GitHub user-site repo `karanthepm/karanthepm.github.io` serves `/hp`, `/ssp`, `/yesplus`, `/aolprograms` as folders that share one set of plain ES-module code under `/shared/`. Data: two new tabs ("Programs", "Settings") in the existing Google Sheet, each published as its own CSV; saves go through the same Apps Script deployment and passcode.

**Tech Stack:** Static HTML + vanilla ES modules + CSS on GitHub Pages; Google Sheets published CSV; Google Apps Script web app; tests with `node --test` (no dependencies), same as the `ip` repo.

**Spec:** `docs/superpowers/specs/2026-12-08-more-programs-design.md` (APPROVED 2026-12-08). Read it alongside this plan.

## Global Constraints

- **`/ip` must never break or change**, apart from the rename. After every task that touches the `ip` repo, the Sheet or the Apps Script, check `https://karanthepm.github.io/ip`, `/ip/share.html`, `/ip/update.html` still work.
- **Apps Script requests without a `tab` field behave exactly as today** (first tab, Intuition rules). All 110 existing `ip` tests keep passing unchanged (except the rename's heading strings).
- **Passcode:** Claude never sees, types or stores it. Karan types it. Lockout stays 10 wrong → 5 minutes (do not change).
- **Never put personal data in a published tab.** Programs/Settings tabs hold only program details.
- **No statistics, percentages or medical claims on pages.** WhatsApp messages use Karan's texts word for word (Sahaj keeps "Boosts immunity").
- **Copy (fixed):**
  - Program names: "Happiness Program", "Sahaj Samadhi Meditation", "YES!+ / HPY" with "Happiness Program for Youth" spelled out; "Intuition Process".
  - Default who-for lines: hp/ssp `Offline · for adults, 18+`; yesplus `College students and youth, 18–30`.
  - Health note (Happiness only): `If you have asthma, high blood pressure, a heart condition or back pain, please tell the teacher before the program.`
  - Interest box: `Can't make these dates?` / `Register your interest and we'll tell you about the next one.` Button `Register your interest`. Empty state: `New dates coming soon.`
  - Cover: heading `Upcoming programs`, place `Rohini, Delhi`; Intuition button `See timings & register` beside `3 age groups`; links `All Happiness Programs`, `All Sahaj Samadhi programs`, `All YES!+ / HPY programs`.
  - Ended page: `This program has ended.` + phones.
  - Fallback phones: `9716030423`, `9818734540`.
- **Interest form default link:** `https://docs.google.com/forms/d/e/1FAIpQLSettZZAp591-hmZ8Rla_x3yvCHdsF0qbs5jCvMNo8FazpaINQ/viewform`
- **Dates:** a batch runs on back-to-back days, stored as `first_day` and `last_day` (`YYYY-MM-DD`). "Today" is always `todayInIndia()`. An adult batch is **upcoming** while `today <= last_day`; from the next day it is off the list, off the cover, and its `?batch=` page shows the ended page. Intuition keeps its 15-day grace.
- **Steps only Karan does:** typing the passcode; "Publish to web" dialogs; saying yes before creating the repo, before each push that goes live, before each Apps Script deploy, before downloading photos/fonts.
- **Git:** commit locally after each task; push only with Karan's yes. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Tests run in the foreground**, never in the background.

## Review Focus

1. **A CSV fetch fails or a tab is empty / still unpublished** → every list, batch page and cover tile shows `New dates coming soon.` (or the fallback message) plus phones; never a blank or broken page. *(Tests in Tasks 6, 8.)*
2. **The last day, near midnight India time, on a phone set to another time zone** → still listed all of the last day; gone the next day. *(Test in Task 4.)*
3. **The same batch name in two programs** (`dec-rohini` in hp and ssp) → each program's page shows only its own batch; the update page allows it. *(Tests in Tasks 3, 4.)*
4. **A batch with only one slot, or a hand-edited row with a slot time but no link** → only complete slots (time + link) are shown; no empty Register button. *(Test in Task 6.)*
5. **A hand-edited row with bad dates** (blank, `last_day` before `first_day`, not `YYYY-MM-DD`) or a program value like ` HP ` → batch skipped from lists/cover (not a crash); program value trimmed and lower-cased. *(Tests in Task 4.)*

---

## File map

**`ip` repo** (`~/Claude Projects/IP Program Automater`, branch `more-programs`):
- Modify `js/page.js:66`, `index.html:6-7`, `share.html:7`, `update.html:7`, `README.md:3`, `tests/page.test.js:41-42,115` — rename.
- Modify `apps-script/Code.gs` — `tab` field; Programs and Settings tab actions.
- Modify `tests/apps-script.test.js` — new tests; existing ones untouched.
- Modify `docs/sheet-setup.md` — the two new tabs.

**New repo** `karanthepm/karanthepm.github.io`, local folder `~/Claude Projects/karanthepm.github.io`, work on branch `build`; `main` holds only `README.md` until rollout:
- `package.json` (`"type": "module"`, `"test": "node --test tests/*.test.js"`)
- `shared/js/csv.js` — CSV parse + fetch (copied from `ip` `js/sheet.js` `parseCsv`, `fetchRows`)
- `shared/js/dates.js` — India today, date maths, dates/days text
- `shared/js/config.js` — URLs, phones, form link, program definitions
- `shared/js/programs.js` — Programs/Settings rows → batches/settings; upcoming/next/resolve rules
- `shared/js/program-page.js` — list + batch page model and render; `startProgramPage`
- `shared/js/message.js` — WhatsApp messages; `startShare`
- `shared/js/cover.js` — featured Intuition batch, cover model and render; `startCover`
- `shared/js/update.js` — update page logic + UI; `startUpdate`
- `shared/css/base.css`, `shared/css/hp.css`, `shared/css/ssp.css`, `shared/css/yesplus.css`, `shared/css/cover.css`
- `shared/assets/aol-logo.png` (copy of `ip` `assets/aol-logo.png`), `shared/assets/photos/*.jpg`, `shared/assets/fonts/*.woff2`
- `shared/sample/programs.csv`, `shared/sample/settings.csv`, `shared/sample/intuition.csv` — local preview data (`?data=sample`)
- `hp/index.html`, `hp/share.html`, `ssp/index.html`, `ssp/share.html`, `yesplus/index.html`, `yesplus/share.html`, `aolprograms/index.html`, `aolprograms/update.html`
- `tests/*.test.js`
- **No `index.html` at the repo root** (reserved for Karan's portfolio).

---

### Task 1: Prove `/ip` survives a user-site repo

No code. **Needs Karan's yes** to create the public repo.

- [ ] **Step 1: Record `/ip` before.** `curl -sL https://karanthepm.github.io/ip/ | shasum` and the same for `/ip/js/page.js`; save the two hashes in the task notes.
- [ ] **Step 2: Ask Karan's yes**, then create public repo `karanthepm/karanthepm.github.io` with only `README.md` ("Karan's site. Program pages live in folders; the home page is reserved."). Clone to `~/Claude Projects/karanthepm.github.io`. Enable Pages from `main` / root (`gh api` or Settings → Pages).
- [ ] **Step 3: Wait for the Pages build** (`gh api repos/karanthepm/karanthepm.github.io/pages/builds/latest` → `status: built`).
- [ ] **Step 4: Check `/ip` after.** Repeat Step 1. Expected: both hashes unchanged, HTTP 200. `curl -sI https://karanthepm.github.io/` → 404 (no root page) is expected and fine.
- [ ] **Step 5: If `/ip` changed or failed,** stop and tell Karan; delete nothing yourself.

### Task 2: Rename to "Intuition Process" (`ip` repo)

**Files:** Modify `js/page.js:66`, `index.html:6-7`, `share.html:7`, `update.html:7`, `README.md:3`, `tests/page.test.js:41-42,115`.

- [ ] **Step 1:** `git switch -c more-programs` in the `ip` repo.
- [ ] **Step 2: Update tests first.** In `tests/page.test.js` the test title and both expected headings become `Winter Vacations Special Intuition Process for Kids and Teens`.
- [ ] **Step 3: Run** `npm test` → the two heading assertions FAIL.
- [ ] **Step 4: Rename** in the files listed: page heading `${config.season_title} Intuition Process for Kids and Teens`; titles `Intuition Process · Art of Living Children & Teens`, `WhatsApp Message · Intuition Process`, `Update Batch · Intuition Process`; meta description and README wording. Do not rename the repo, links, file names, or older docs under `docs/`.
- [ ] **Step 5: Run** `npm test` → 110 pass. `git grep -n "Intuition Program" -- js index.html share.html update.html README.md tests` → no matches.
- [ ] **Step 6: Commit** `feat: rename Intuition Program to Intuition Process`. (Goes live in Task 11.)

### Task 3: Apps Script — Programs and Settings tabs (`ip` repo)

**Files:** Modify `apps-script/Code.gs`, `tests/apps-script.test.js`, `docs/sheet-setup.md`.

**Interfaces — Produces (request bodies, JSON, all with `passcode`):**
- No `tab` → today's behaviour, unchanged (first sheet, `list/create/update/end/reopen/feature`).
- `tab: 'programs'` → sheet named `Programs`. Headers (row 1, this order):
  `program, batch, ended, first_day, last_day, created_at, teachers, venue, maps_link, slot1_label, slot1_time, slot1_link, slot2_label, slot2_time, slot2_link, phone_1, phone_2`
  - `list` → `{ ok, rows: [{header: value}] }` (all programs, ended too)
  - `create { values }` → `values.program ∈ {hp, ssp, yesplus}`; name rules as today but "already used" only among **running batches of the same program**; `first_day`, `last_day` ISO, `first_day <= last_day`, `last_day >= today`. Returns `{ ok, batch }`.
  - `update { program, batch, values }` → the running row with that program + name; locked fields `program, batch, ended, created_at`; same date checks when dates are sent.
  - `end { program, batch }` → sets `ended` = today.
  - Running (script side) = `ended === ''` and `today <= last_day` (no grace).
- `tab: 'settings'` → sheet named `Settings`, headers `program, for_line, interest_form`.
  - `list` → rows; `update { program, values }` → updates that program's row, adds it if missing.
- Unknown `tab` → `{ ok: false, error: 'Unknown tab.' }`. Missing named sheet → `{ ok: false, error: 'The Sheet has no "Programs" tab yet.' }` (or `"Settings"`).
- The passcode check and lockout run **before** any tab handling, once, as today.

- [ ] **Step 1: Write failing tests** in `tests/apps-script.test.js` (extend the fake spreadsheet so `getSheets()` returns `[sheet1, programs, settings]` and add `getSheetByName(name)`):
  - `no tab field: list still reads the first sheet` — rows equal the Intuition fixture.
  - `programs create: adds an hp batch` — row has `program=hp`, `ended=''`, `created_at` set.
  - `programs create: same name allowed in another program` — `dec-rohini` in hp, then in ssp → both ok.
  - `programs create: same name refused in the same program while running` — error contains `already used`.
  - `programs create: last day before first day is refused` — `{ok:false}`.
  - `programs update: cannot change program or batch` — row's `program`/`batch` unchanged after sending them.
  - `programs: batch is not running the day after its last day` — `update` on it with `today = last_day + 1` → `{ok:false}`.
  - `programs end: sets ended to today`.
  - `settings update: adds a missing program row, then updates it`.
  - `unknown tab is refused` and `missing Programs sheet gives a clear error`.
  - `wrong passcode with tab: programs still counts toward the lockout`.
- [ ] **Step 2: Run** `npm test` → new tests FAIL, existing pass.
- [ ] **Step 3: Implement** in `Code.gs`: a `TABS` table `{ programs: { sheetName: 'Programs', requiredHeaders: […], actions: PROGRAM_ACTIONS }, settings: { … SETTINGS_ACTIONS } }`; `doPost` picks `ACTIONS` + `getSheets()[0]` when `data.tab` is absent, else the named tab. Reuse `readTable_`, `writeTable_`, `nameError_`-style helpers; scope running-name checks by `program`. Update the header comment to list the new request shapes.
- [ ] **Step 4: Run** `npm test` → all pass (110 old + new).
- [ ] **Step 5: Document** in `docs/sheet-setup.md`: the two tab names, their header rows (exact, above), "tabs go after Sheet1", "publish each tab as CSV".
- [ ] **Step 6: Commit** `feat(apps-script): Programs and Settings tabs; no-tab requests unchanged`.

### Task 4: New repo — CSV, dates, program rules

**Files:** Create `package.json`, `shared/js/csv.js`, `shared/js/dates.js`, `shared/js/config.js`, `shared/js/programs.js`, `tests/dates.test.js`, `tests/programs.test.js`. Work in `~/Claude Projects/karanthepm.github.io` on branch `build`.

**Interfaces — Produces:**
- `csv.js`: `parseCsv(text) → string[][]`, `fetchRows(url, fetchFn = fetch) → Promise<string[][] | null>` (copy from `ip` `js/sheet.js`, same behaviour: non-200, empty or HTML → `null`).
- `dates.js`: `todayInIndia(now = new Date()) → 'YYYY-MM-DD'`, `addDays(iso, n)`, `isIsoDate(v) → boolean`, `datesText(first, last) → string`, `daysText(first, last) → string`.
- `config.js`: `PROGRAMS_CSV_URL`, `SETTINGS_CSV_URL`, `INTUITION_CSV_URL` (= `ip` `js/settings.js` `SHEET_CSV_URL`), `SAVE_URL` (= `ip` `SAVE_URL`), `IP_BASE = 'https://karanthepm.github.io/ip'`, `FALLBACK_PHONES = ['9716030423', '9818734540']`, `PLACE = 'Rohini, Delhi'`, `INTEREST_FORM_URL` (Global Constraints), `PROGRAMS` = `{ hp, ssp, yesplus }`, each `{ key, path: '/hp/', name, fullName?, forLine, doLine?, takeaways: string[], healthNote?: string, interest: boolean, allLink }`. `PROGRAM_ORDER = ['hp', 'ssp', 'yesplus']`. The two new CSV URLs are placeholders `''` until Task 7.
- `programs.js`:
  - `toProgramBatches(rows) → Batch[]` where `Batch = { program, batch, ended, firstDay, lastDay, createdAt, teachers, venue, mapsLink, slots: [{label, time, link}], phones: string[] }`; `program` trimmed + lower-cased; `slots` keeps only slots with both time and link; `phones` = non-empty phone_1, phone_2.
  - `toSettings(rows) → { [program]: { forLine, interestForm } }`
  - `hasValidDates(b) → boolean` (both ISO, `firstDay <= lastDay`)
  - `isUpcoming(b, today) → boolean` = valid dates, `ended === ''`, `today <= lastDay`
  - `upcomingFor(batches, program, today) → Batch[]` sorted by `firstDay`, then `createdAt`
  - `nextFor(batches, program, today) → Batch | null`
  - `resolveProgramBatch(batches, program, name, today) → { status: 'running'|'ended'|'unknown', batch? }` (running = upcoming; newest `createdAt` wins among same name)

- [ ] **Step 1:** Create `package.json`, copy `csv.js` from `ip` `js/sheet.js` (only `parseCsv`, `fetchRows`), and copy `assets/aol-logo.png` to `shared/assets/`.
- [ ] **Step 2: Write failing tests** `tests/dates.test.js`:
  - `datesText same month` → `datesText('2026-12-24','2026-12-27') === '24th to 27th December 2026'`
  - `datesText across months` → `('2026-11-28','2026-12-01') === '28th November to 1st December 2026'`
  - `datesText across years` → `('2026-12-30','2027-01-02') === '30th December 2026 to 2nd January 2027'`
  - `datesText one day` → `('2027-02-06','2027-02-06') === '6th February 2027'`
  - ordinals: `1st 2nd 3rd 4th 11th 12th 13th 21st 22nd 23rd`
  - `daysText` → `('2026-12-24','2026-12-27') === 'Thursday to Sunday'`; one day → `'Saturday'` for `2027-02-06`
  - `todayInIndia near midnight` → `todayInIndia(new Date('2026-12-27T18:29:00Z')) === '2026-12-27'` and `…'2026-12-27T18:31:00Z'` → `'2026-12-28'`
- [ ] **Step 3: Write failing tests** `tests/programs.test.js`:
  - `isUpcoming on its last day` true; `the day after` false; `ended batch` false; `bad dates` false (blank, `2026-13-01`, last before first)
  - `upcomingFor sorts soonest first and keeps only that program`
  - `same name in two programs resolves per program` (`dec-rohini` hp vs ssp)
  - `resolveProgramBatch: past last day → ended; unknown name → unknown`
  - `slots: incomplete slot dropped` (slot2 time without link → one slot)
  - `program value " HP " counts as hp`
  - `toSettings reads for_line and interest_form per program`
- [ ] **Step 4: Run** `npm test` → FAIL (modules missing).
- [ ] **Step 5: Implement** `dates.js`, `config.js`, `programs.js` to the interfaces above. Day and month names in English, computed in UTC from the ISO date (no time-zone drift).
- [ ] **Step 6: Run** `npm test` → PASS.
- [ ] **Step 7: Commit** `feat: shared csv, dates and program rules`.

### Task 5: Looks, assets and page shells

**Files:** Create `shared/css/base.css`, `hp.css`, `ssp.css`, `yesplus.css`, `cover.css`; `shared/assets/photos/`, `shared/assets/fonts/`; `hp/index.html`, `ssp/index.html`, `yesplus/index.html`, `aolprograms/index.html` (shells only: logo, `<main id="app">`, fallback phones footer, `<noscript>` with phones; the module script that calls `startProgramPage` / `startCover` is added by Task 6 / Task 8).

Looks come from the approved mockups — copy the CSS values, do not redesign:
`.superpowers/brainstorm/76522-1796676016/content/merged-designs.html` (A Sunrise, B Still lake, C Campus energy), `.superpowers/brainstorm/78288-1796677224/content/hp-list-and-two-slots.html`, `.superpowers/brainstorm/78288-1796677224/content/cover-aolprograms-v5.html` (all in the `ip` repo folder, git-ignored).

- [ ] **Step 1: Ask Karan's yes to download**, stating each file and size: the three Unsplash photos (`W1wqMFMPmQ0` Zetong Li, `puiEPnbtF9k` Howard Walsh, `0_92Evj4rOc` Andrei Castanha) at ~1600 px wide, and the woff2 files for Marcellus, Cormorant Garamond, Baloo 2 (latin subset, weights used in the mockups). Save each download into its own new empty folder first, then copy the final files into `shared/assets/`.
- [ ] **Step 2:** Compress photos to ≤ 250 KB each (`sips -Z 1600` + JPEG quality ~70).
- [ ] **Step 3:** Write the CSS files with `@font-face` pointing at `/shared/assets/fonts/…`; credits line style in the footer.
- [ ] **Step 4:** Write the four shells. Titles: `Happiness Program · Art of Living`, `Sahaj Samadhi Meditation · Art of Living`, `YES!+ / HPY · Happiness Program for Youth · Art of Living`, `Upcoming programs · Art of Living · Rohini, Delhi`. Favicon and logo `/shared/assets/aol-logo.png` on a white plate.
- [ ] **Step 5: Check** by serving the repo locally (`npx http-server` is not installed — use a small node static server in the scratchpad, as in the `ip` project) and opening each shell at phone width: fonts load from `/shared/assets/fonts`, no request goes to `fonts.googleapis.com` or `unsplash.com` (check the browser network log).
- [ ] **Step 6: Commit** `feat: program looks, assets and page shells`.

### Task 6: Program list and batch pages

**Files:** Create `shared/js/program-page.js`, `tests/program-page.test.js`, `shared/sample/programs.csv`, `shared/sample/settings.csv`.

**Interfaces:**
- Consumes: Task 4 `programs.js`, `dates.js`, `config.js`.
- Produces:
  - `programSettings(programKey, settings) → { forLine, interestForm }` (Settings row wins; else `PROGRAMS[key].forLine` and `INTEREST_FORM_URL`)
  - `mapsUrl(batch) → string` (= `mapsLink` if set; else `https://www.google.com/maps/search/?api=1&query=` + encoded venue)
  - `buildListModel(programKey, batches, settings, today) → { kind: 'list', program, forLine, cards: [{ dates, days, venue, slots, detailsHref }], interest?: { url, primary: boolean }, phones }` — `interest` only for yesplus; `primary` true when `cards` is empty
  - `buildBatchModel(programKey, batches, settings, name, today) → { kind: 'batch' | 'ended' | 'unknown', … }` — `batch`: name, forLine, dates, days, slots, healthNote (hp only), venue, mapsUrl, doLine, takeaways, interest (yesplus), phones; `ended`/`unknown`: message + that batch's phones or fallback
  - `renderProgramPage(model, root)`; `startProgramPage(root, programKey)` — reads `?batch=`, `?data=sample`, `?today=` (sample only), fetches both CSVs; any fetch `null` → list model with no cards
- Detail link: `${PROGRAMS[key].path}?batch=${name}`. Register buttons open in a new tab.

- [ ] **Step 1: Write failing tests:**
  - `list: two upcoming hp batches, soonest first, ssp batch not shown`
  - `list: two slots give two Register buttons with their own links`
  - `list: nothing upcoming → no cards, fallback phones` and for yesplus `interest.primary === true`
  - `list: yesplus with dates → interest present, primary false`; `hp list has no interest`
  - `list: failed fetch (batches null) → no cards, fallback phones`
  - `batch: hp shows the health note; ssp does not`
  - `batch: the day after the last day → kind 'ended', message 'This program has ended.', batch's own phones`
  - `batch: unknown name → kind 'unknown'`
  - `mapsUrl uses the pasted link, else a search for the venue`
  - `programSettings: Settings row overrides defaults; blank row keeps defaults`
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** to the interfaces; render matches the approved `hp-list-and-two-slots.html` layout ("Upcoming programs. Pick the dates and time that suit you.", "Choose one time:", "What you'll take away", "Full details", "Open in Maps").
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Sample data** with two hp batches (one two-slot), one ssp, none for yesplus; open `/hp/?data=sample`, `/hp/?data=sample&batch=dec-rohini`, `/ssp/?data=sample`, `/yesplus/?data=sample` locally at phone width and compare with the mockups.
- [ ] **Step 6: Commit** `feat: program list and batch pages`.

### Task 7: Sheet tabs, publish, Apps Script deploy (live, Karan present)

No new code beyond filling `config.js` URLs. **Needs Karan's yes and presence.** Chrome: personal builder browser; confirm the signed-in account is the builder account before acting.

- [ ] **Step 1:** In the Sheet "IP Program Automater", add tab `Programs` then `Settings`, **after Sheet1**, header rows exactly as in Task 3. Set both tabs to Plain text format. Sheet1 untouched.
- [ ] **Step 2: Karan publishes** each new tab: File → Share → Publish to web → that tab → CSV. Copy the two CSV links into `config.js` (`PROGRAMS_CSV_URL`, `SETTINGS_CSV_URL`); commit in the new repo.
- [ ] **Step 3: Check** `curl -sL "$PROGRAMS_CSV_URL" | head -1` → the header row; `curl -sL` the Sheet1 CSV → byte-identical to before Step 1.
- [ ] **Step 4: Karan's yes, then paste** Task 3's `Code.gs` into the bound script editor, save, and deploy a **new version of the same deployment** (URL unchanged). Record the version number.
- [ ] **Step 5: Live checks** — wrong-passcode reply via `curl -L --data '{"passcode":"x","action":"list"}' "$SAVE_URL"` → `{"ok":false,"error":"Wrong passcode."}`; Karan opens `/ip/update.html`, types the passcode, list shows `winter-rohini` → the old path works.
- [ ] **Step 6:** Merge `more-programs` into `main` in the `ip` repo locally (not pushed yet), so the deployed script and `main` match.

### Task 8: Cover page

**Files:** Create `shared/js/cover.js`, `tests/cover.test.js`, `shared/sample/intuition.csv`.

**Interfaces:**
- Consumes: Tasks 4 and 6 (`nextFor`, `programSettings`, `datesText`, `daysText`).
- Produces:
  - `featuredIntuition(rows, today) → { batch, dates, venue } | null` — rows from the Intuition CSV (header row starts with `batch`); the row with `show_on_main` true, `ended` blank, and `today <= last_day + 15` (blank/invalid `last_day` → still running); newest `created_at` wins. **This duplicates the rule in `ip` `js/batches.js` (`featuredBatch`, `isRunning`)** — say so in a comment naming that file; a change to one must go into the other.
  - `buildCoverModel(intuitionRows, batches, settings, today) → { heading, place, tiles: [...] }` — tiles in order intuition, hp, ssp, yesplus. Intuition tile: dates (the row's own `dates` text), venue, button `See timings & register` → `${IP_BASE}/?batch=${name}`; none → `New dates coming soon.` Adult tile: `nextFor` batch → dates, venue, slots, `All … programs` link to its path; none → `New dates coming soon.` YES!+ / HPY tile: interest box (primary when empty). Footer phones = fallback phones.
  - `startCover(root)` — fetches the three CSVs; any `null` makes only that tile empty.
- [ ] **Step 1: Write failing tests:** `tile order is fixed`; `intuition tile links to the featured batch`; `intuition: ended or past grace → coming soon`; `hp tile shows only the next batch with its slot buttons`; `ssp with nothing upcoming → coming soon`; `yesplus empty → interest primary`; `yesplus with dates → interest box below, not primary`; `intuition CSV fails → only that tile is coming soon`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement**; render matches `cover-aolprograms-v5.html`. **Step 4: Run** → PASS.
- [ ] **Step 5:** Local check `/aolprograms/?data=sample` at phone width.
- [ ] **Step 6: Commit** `feat: cover page`.

### Task 9: WhatsApp messages and share pages

**Files:** Create `shared/js/message.js`, `tests/message.test.js`, `hp/share.html`, `ssp/share.html`, `yesplus/share.html`.

**Interfaces:**
- Consumes: Tasks 4, 6 (`resolveProgramBatch`, `datesText`, `daysText`, `mapsUrl`).
- Produces: `buildMessage(programKey, batch) → string`; `whatsappUrl(text)` (as in `ip`); `startShare(root, programKey)` — needs `?batch=<name>`; without it, or for an ended/unknown batch, shows "Open the message for a batch from the update page." Copy button + Open in WhatsApp button, as `/ip/share.html`.
- Templates: **exactly** the two texts in the spec section "WhatsApp messages", with `{dates}` = `datesText`, `{days}` = `daysText`, `{maps link}` = `mapsUrl(batch)`, `{teachers}`, phones `phone_1, phone_2` (`, phone_2` omitted when blank). One `🕐 … |Register at: …` line per slot (hp/yesplus); Sahaj: one `Time:` line per slot and one link line per slot. yesplus = hp template with the heading `Art of Living Presents Offline YES!+ / HPY (Happiness Program for Youth)`.
- [ ] **Step 1: Write failing tests:** `hp message matches Karan's text for the 24–27 Dec sample` (full expected string, from the spec, with `6-9 PM` / `aolt.in/1054337`, venue `D 10, Parvana Vihar Sector 9 Rohini Delhi`, maps `tiny.cc/aolsec9`, phones `9716030423, 9818734540`); `sahaj message matches Karan's text for a 12–14 May sample, including "Boosts immunity"`; `two slots give two time lines`; `yesplus uses the hp text with the YES!+ / HPY heading`; `blank phone_2 leaves no trailing comma`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: WhatsApp messages for hp, ssp, yesplus`.

### Task 10: Update page

**Files:** Create `shared/js/update.js`, `tests/update.test.js`, `aolprograms/update.html` (`<meta name="robots" content="noindex">`, title `Update programs · Art of Living`).

**Interfaces:**
- Consumes: Task 3 request shapes (`tab: 'programs' | 'settings'`); Task 4 (`toProgramBatches`, `isUpcoming`, `todayInIndia`); `callScript(url, body, fetchFn)` copied from `ip` `js/wizard.js:202-225`.
- Produces (pure, tested): `BATCH_FIELDS` (order: `first_day, last_day, teachers, venue, maps_link, slot1_label, slot1_time, slot1_link, slot2_label, slot2_time, slot2_link, phone_1, phone_2`; required: `first_day, last_day, teachers, venue, slot1_time, slot1_link, phone_1`); `batchErrors(values, { isNew, name, program, batches, today }) → string[]`; `draftFrom(batch) → values` (for "Start from which batch?" — copies everything except dates and name); `changedValues(loaded, current)`.
- Flow (UI): passcode screen (remember-on-this-device option as in `ip`) → **Which program?** (Happiness / Sahaj Samadhi / YES!+ / HPY) → that program's batches (upcoming first, then ended, greyed) with **Edit**, **End**, **WhatsApp message** (→ `<path>share.html?batch=<name>`) and **Add batch** (asks "Start from which batch?" incl. "Blank") → one form with the fields above → Save → status. A **Program settings** section per program: who-for line, and for YES!+ / HPY the interest form link (`tab: 'settings'`, `update`). Use the script's `list` reply for the batch list (fresh), not the CSV. After a save, note: "The public pages update within about 5 minutes."
- [ ] **Step 1: Write failing tests:** `new batch needs a name`; `name rules as ip (small letters, numbers, dashes)`; `same running name in the same program refused, in another program allowed`; `last day before first day refused`; `last day in the past refused for a new batch`; `slot 2 needs both time and link or neither`; `link fields must look like links (http/https, or aolt.in/…, tiny.cc/…)`; `draftFrom copies venue, slots, phones but not dates or name`; `callScript sends tab and program in the body`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** (copying and trimming from `ip` `js/wizard.js` is fine; do not change the `ip` wizard). **Step 4: Run** → PASS.
- [ ] **Step 5: Local UI check** with a mock script (as `ip` `js/wizard-mock.js`) via `?data=sample`: add, edit, end, settings save — no real script calls.
- [ ] **Step 6: Commit** `feat: update page for hp, ssp, yesplus`.

### Task 11: Go live and check (Karan present)

**Needs Karan's yes for each push.**

- [ ] **Step 1: Run all tests** in both repos → pass. Review the branch diff of the new repo once.
- [ ] **Step 2: Push `ip` `main`** (rename + Code.gs source). Wait for Pages; `/ip` heading now says "Intuition Process"; share and update pages still work.
- [ ] **Step 3: Merge `build` into `main`** in the new repo and push. Wait for Pages build.
- [ ] **Step 4: Live checks:** `/hp/`, `/ssp/`, `/yesplus/`, `/aolprograms/` load at phone width with the empty states (Programs tab still empty); `curl -sI https://karanthepm.github.io/` → still 404 (nothing at root).
- [ ] **Step 5: Real batch, Karan types the passcode:** on `/aolprograms/update.html` add a real Happiness batch from Karan's details → appears on `/hp/` and the cover within ~5 minutes; its share page message matches his text; then Karan decides whether it stays.
- [ ] **Step 6: Re-check `/ip`** page, share, update one last time.
- [ ] **Step 7:** Update `HANDOFF.md` (both repos: a short README in the new one), the memory note, and archive the brainstorm mockups reference; commit.

---

## Self-review notes

- Spec coverage: looks (T5), list/batch pages (T6), cover incl. Intuition button and YES!+ interest box (T8), name + `/yesplus` (T4 config, T5 titles), interest form link + settings (T3, T6, T10), messages (T9), drop-off at end of last day (T4, T6, T8), adult batch pages end at midnight (T6), maps link (T6, T10), no root page (file map, T11), self-hosted photos/fonts + credits (T5), Sheet tabs + publish (T7), same passcode/lockout (T3), rename (T2), `/ip` safety (T1, T7, T11).
- Not in this plan (spec non-goals or later): portfolio at the root; YES!+ / HPY real message text; other teachers.
