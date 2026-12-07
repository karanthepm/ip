# IP Program Automater — Handoff

## §0 Resume here — session end 2026-12-08 02:28 IST

**Where we are:** Version 1.1 (Intuition) is LIVE and untouched since the rollout. A new brainstorm is in progress: **more program sites + a cover page** — `/hp` Happiness, `/ssp` Sahaj Samadhi, `/yesplus` YES!+, `/aolprograms` cover, and renaming "Intuition Program" → **"Intuition Process"**. **Nothing built.** Everything decided so far, my proposals and the open questions are in **`docs/brainstorm-2026-12-08-more-programs.md`** — start there.

**First thing next session:** ask Karan for his OK on the list page, the two-slot batch page and the cover (mockups in `.superpowers/brainstorm/76522-1796676016/content/`; restart the viewer to show them), then lay out the build approaches in their own message. Karan approves every step, subagent and model; web searches/fetches need his yes + model choice.

**Loose ends:** `assets/aol-logo.png` (Karan's logo, copied in on his say-so) committed with this handoff; `.impeccable/config.json` (design-checker setting: padding check off for brainstorm mockups only) is untracked — leave out of git unless Karan wants it. Nothing pushed after 6d4c355.

**Parked:** "others get the same setup" / ~500 teachers — explained (database + per-teacher sign-in + pilot + custom domain); notes at the end of the brainstorm file. Karan said: only for himself first.

**Rollout record (2026-12-07):**
- Merged `v1.1-build` → `main` (fast-forward) and pushed 17:02 IST; Pages built 17:03; live JS matched local; live CSV A1 was `Key` beforehand.
- Sheet migrated 17:13 (after the 10-min cache wait) in Chrome, personal builder account confirmed: whole sheet Plain text → one Cmd+Shift+V paste of header + `winter-rohini` row + blank rows over old rows 3–21 (A1:Y21); old C2 dropdown rule moved to `season_look` F2:F1000; old red rule C3:C20 deleted. Published CSV flipped 17:14:29, every column matched the intended paste. Red-if-empty on required columns NOT added (wizard enforces required fields; not in handoff steps).
- Code.gs pasted + saved (editor SHA-1 = local file) and deployed by Claude at Karan's request: **Version 2 on Dec 7, 2026, 5:31 PM**, same deployment (`…-dnNLw`), Execute as Me, Access Anyone. (The deployment had still been on Version 1 from 6 Dec — the "hardened v1 redeploy" never happened; superseded.) Wrong-passcode check → `{"ok":false,"error":"Wrong passcode."}` (note: `curl -X POST -L` breaks on the Apps Script redirect; use `curl -L --data`).
- Live test (Karan typed the passcode; Claude never does): list showed `winter-rohini`; message time → `10 AM onwards (test)` → saved → Sheet K2, CSV (only that cell changed) and share.html showed it → reverted → CSV byte-identical to post-migration.
- Docs: `docs/sheet-setup.md` + `sheet-template.csv` rewritten for one row per batch; new `README.md` (passcode details removed at Karan's request; only "enter the passcode" step kept). Karan's call: passcode location may stay in `docs/apps-script-setup.md` and the Code.gs comment.
- Branch `v1.1-build` finished; workspace ledger moved to `.superpowers/Archive/2026-12-06-v1.1-batch-links/` (git-ignored; holds the 16 implementer rulings).

**Decisions still standing:** 10 wrong passcodes → 5-minute lockout (raised once; do not raise again); deferred minors: duplicate running names show two cards (hand-edited Sheet only); `suggestLastDay` can misread a time in the dates text.

## Live system (v1.1)

| Piece | Where |
|---|---|
| Parents' page | https://karanthepm.github.io/ip |
| WhatsApp message | https://karanthepm.github.io/ip/share.html |
| Update wizard | https://karanthepm.github.io/ip/update.html |
| Repo | github.com/karanthepm/ip (public), `main` = v1.1 + docs (2026-12-07) |
| Sheet | "IP Program Automater" on Karan's **personal builder Google account** (id `1XGV-3cm0rjEkhiphxCjtAASQM_6tt5FRa_QWwcBZIy8`), Sheet1 published as CSV; one row per batch (see `docs/sheet-setup.md`) |
| Save script | Apps Script "IP Program Automater" bound to that Sheet; deployed by Karan (Execute as Me, Access Anyone, `@OnlyCurrentDoc`); PASSCODE set by Karan — **Claude never sees it**; deployed **Version 2** (v1.1) 2026-12-07 |
| URLs in code | `js/settings.js` → `SHEET_CSV_URL`, `SAVE_URL` |

Tests: `npm test` → 110 passing. v1.1 live test passed 2026-12-07.

## Chrome profiles (Claude in Chrome)
- **Personal builder account** → use for this project (deviceId was `058849d3-…`, display name changes: "Karans MacBook Air"/"Browser 1"). Always confirm the signed-in account (Sheets avatar) before acting.
- **Forus work account** (`b83c6aa1-…`; display name swaps — on 2026-12-07 it was "Browser 1") → Forus work only. Pick by deviceId, not name.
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
