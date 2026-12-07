# IP Program Automater — Handoff

## §0 Resume here — session end 2026-12-07 16:45 IST

**Where we are:** Version 1 is still LIVE (`main`). Version 1.1 (one link per batch) is **BUILT and REVIEWED** on branch `v1.1-build` (HEAD `d8b8c47`, 110 tests passing). Plan Tasks 1–5 done; Opus 5.5 final review done and its fixes committed. **Nothing published, live Sheet and live Apps Script untouched.** Only **Task 6 (rollout)** is left.

**First thing next session — Task 6, Karan approves EACH step (ask "go" per step):**
1. *(Optional)* Karan previews locally. Start the preview server (see "Notes for the next builder"), then:
   - parents' page `http://127.0.0.1:8765/?data=sample11` (+ `&batch=winter-rohini-2`, `&batch=summer-old`, `&today=2027-01-19`)
   - wizard `http://127.0.0.1:8765/update.html?data=sample11&mock=1` (pretend script; any passcode except "wrong")
2. **Before publishing:** check cell A1 of the live published CSV (`SHEET_CSV_URL` in `js/settings.js`) — only the first line. Expected `Key` (the new code reads anything except `batch` as the old layout, so `Key` or any label is fine). Then merge `v1.1-build` → `main`, push; GitHub Pages rebuilds. Verify live: main link still shows today's winter batch (now as `winter-rohini`), `?batch=winter-rohini` works, `share.html` message carries `…/ip/?batch=winter-rohini`.
3. **Wait at least 10 minutes** after publishing (Pages lets phones cache the JS ~10 min; old v1 JS on the new Sheet layout would show "details being updated"). Then migrate the Sheet in Chrome, **personal profile (Browser 1, `058849d3…`)**, confirm the signed-in account first: replace Sheet1 with the header row (`BATCH_COLUMNS` order in `js/settings.js`) + the `winter-rohini` row (current values, `show_on_main=TRUE`, `last_day=2027-01-03`, `created_at` empty) **pasted in one go** (so Google's 5-minute copy never catches a header-only Sheet); whole range Plain text; dropdown Winter/Christmas/Spring/Summer on `season_look`. Verify the published CSV (via curl) shows the new layout and the live page still shows `winter-rohini`.
4. Karan pastes the new `apps-script/Code.gs` and redeploys **Manage deployments → edit → New version** (same URL; steps in `docs/apps-script-setup.md` → "Updating to version 1.1"). Claude verifies with a deliberately wrong passcode → "Wrong passcode." (Until this step the new wizard says "The save script needs updating to version 1.1…", which is expected.)
5. Karan's live test on `update.html`: passcode → list shows `winter-rohini`; edit message time → save → revert; optionally add a throwaway batch, open its message + link, End it, check the ended page.
6. Then: update `docs/sheet-setup.md` for the row layout + README "Adding a batch"; finish the branch (superpowers:finishing-a-development-branch); delete the git-ignored workspace `.superpowers/sdd/2026-12-06-v1.1-batch-links/`.

**Decisions made this session (Karan):** 10 wrong passcodes → **5-minute** lockout; Add batch asks **"Start from which batch?"** (any batch or Blank, no default) then **"Which look?"** (no default, never copied; season title IS copied); **last day suggested from the dates text** (Karan checks it); ended page says "Call" before numbers; every batch's history stays as a row in the Sheet (History-tab option offered, not chosen); final review run **before** publishing.

**Final review (Opus 5.5) result:** no Critical; nothing leaks one batch onto another's page; no XSS; passcode not leaked; rollout window safe; all 5 Review Focus items hold. Fixed (d8b8c47): new/reopened batch's WhatsApp message works before Google's copy catches up; a new batch can't have a past last day; **postponing dates in Edit re-suggests the last day** (Karan's question — otherwise a postponed batch's page ended early); any A1 other than `batch` = old layout; reopen hint about main link; no double taps; Sheet-rewrite note in `docs/sheet-setup.md`.
- **Deferred minors:** (a) wizard shows two cards for duplicate running names — hand-edited Sheet only; (b) `suggestLastDay` can misread dates text that contains a time ("3rd Jan 10 AM onwards" → 10 Jan).
- **Raised once, Karan's call:** a 5-minute lockout allows ~2,900 guesses a day; a long passcode (e.g. four random words) is the real protection. Do not raise again.
- All implementer rulings (16) are in the ledger `.superpowers/sdd/2026-12-06-v1.1-batch-links/progress.md` (git-ignored) and were listed to Karan on 2026-12-07.

## Live system (v1)

| Piece | Where |
|---|---|
| Parents' page | https://karanthepm.github.io/ip |
| WhatsApp message | https://karanthepm.github.io/ip/share.html |
| Update wizard | https://karanthepm.github.io/ip/update.html |
| Repo | github.com/karanthepm/ip (public), `main` = 549342e |
| Sheet | "IP Program Automater" on Karan's **personal builder Google account** (id `1XGV-3cm0rjEkhiphxCjtAASQM_6tt5FRa_QWwcBZIy8`), Sheet1 published as CSV |
| Save script | Apps Script "IP Program Automater" bound to that Sheet; deployed by Karan (Execute as Me, Access Anyone, `@OnlyCurrentDoc`); PASSCODE set by Karan — **Claude never sees it** |
| URLs in code | `js/settings.js` → `SHEET_CSV_URL`, `SAVE_URL` |

Tests: `npm test` → 54 passing. Karan's live test save on the new account **worked** (2026-12-06).

## Chrome profiles (Claude in Chrome)
- **Personal builder account** → use for this project (deviceId was `058849d3-…`, display name changes: "Karans MacBook Air"/"Browser 1"). Always confirm the signed-in account (Sheets avatar) before acting.
- **Forus work account** ("Browser 2", `b83c6aa1-…`) → Forus work only.
- Google "Publish / Stop publishing" pop-ups are native browser dialogs — **leave that click to Karan** (they freeze the extension).

## Version 1.1 decisions (all in `docs/design-v1.1.md`, APPROVED)
- Each batch has its own link `?batch=<name>`; each page shows **one** batch only; **no list** of batches anywhere (parents must not see other batches). Visibility Level 1.
- Main link shows the batch marked **Show on main link** (Karan rotates); none running → "New programs coming soon" + numbers.
- Karan names links himself (lowercase/numbers/dashes, unique among running, locked after first save, reserved names blocked); ended names **reusable**; two batches in the same place get distinct names (e.g. `winter-rohini-2`).
- Auto-end **15 days after last day** (new last-day date field) + manual **End batch**; ended link → "This program has ended" + numbers.
- Per batch: everything incl. teachers/phones; **Add new batch asks "Start from which batch?" (any batch or Blank, no default) then "Which look?" (no default, never copied)**; season title is copied; one look + one WhatsApp message per batch (message carries the batch's own link).
- Storage: **one row per batch** in the same published Sheet; current batch migrates as `winter-rohini` (featured, last day 2027-01-03).
- Lockout: 10 wrong passcodes → **5 minutes** (changed from 60, 2026-12-06).
- Batch history: every batch stays as a row in the published Sheet forever (ended rows publicly readable in the CSV — Level 1); no delete button; "History tab" option offered, not chosen.
- Wizard **passcode first**; ended batches read-only ("Use as starting point"); **Reopen** only if last day not passed and name free.
- Rollout plan keeps zero downtime: new site reads the old layout too → publish site, then migrate Sheet, then Karan redeploys script.

## Deferred minors from v1 final review
WRONG_COUNT never decays / nuisance lockout via public /exec; season dropdown pre-fill uses raw value; passcode trailing-space; no fetch timeout; `?data=sample` unguarded in wizard.

## Notes for the next builder
- Local preview: python `http.server` can't serve in the background here — use the tiny Node server at scratchpad `serve.mjs` (`node serve.mjs <root> <port>`, started with `nohup … &` and sandbox disabled). Scratchpad may be cleared; recreate if missing (it's ~20 lines: static files + correct `image/svg+xml` type).
- Karan approves every build step, subagent and model; reviews on Opus.
- Ledger for v1 build: `.superpowers/sdd/2026-12-05-ip-program-page/progress.md` (git-ignored).
