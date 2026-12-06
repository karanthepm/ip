# IP Program Automater — Handoff

## §0 Resume here — session end 2026-12-06 (night)

**Where we are:** Version 1 is LIVE and working. Version 1.1 (one link per batch) is **designed + approved** and its **implementation plan is written** — waiting for Karan to review the plan, choose how to build, and say **"build"**.

**First thing in the morning (in this order):**
1. **2026-12-06: plan APPROVED** (with two changes: 5-minute lockout; "Start from which batch?" + "Which look?" add flow). Build option chosen: **Claude builds in-session on Opus 5.5, task by task; final review by a separate Opus 5.5 reviewer.** Still wait for Karan's **"build"** before Task 1.
2. Branch `v1.1-build` already exists (design + plan committed on it). Build there; `main` = live v1.
3. Old Sheet "My IP Automater" — **deleted by Karan** (2026-12-06, his word).
4. Build progress: ledger `.superpowers/sdd/2026-12-06-v1.1-batch-links/progress.md` (git-ignored) + `git log`. Karan says "build" per task.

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
