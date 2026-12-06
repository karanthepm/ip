# IP Program Page — Version 1.1 Design: one link per batch

Date: 2026-12-06 · Status: APPROVED by Karan 2026-12-06 (Opus builder check done; 2 questions answered) · Builds on `docs/design.md` (v1, live at https://karanthepm.github.io/ip)

## Why

Karan runs 2–3 Intuition Program batches at the same time in winter and summer vacations, sometimes two in the same place and season (e.g. two Rohini winter batches). Version 1 holds one batch. Each batch has its own audience of parents, and **parents must only see the batch whose link they were given** — never a list of other batches.

## Goals

- **One link per batch:** `https://karanthepm.github.io/ip/?batch=<name>`. Each page shows exactly one batch: its look, header, three program cards, buttons, contacts.
- **Main link** `https://karanthepm.github.io/ip` shows the one batch Karan marks **Show on main link**; he can rotate it between batches.
- **One WhatsApp message per batch**, carrying that batch's own `?batch=` link.
- **Wizard** handles several batches: pick a batch to edit, **Add new batch** (asks which batch to start from and which look), **End batch**, **Show on main link**.
- Batches end on their own **15 days after their last day**.

## Non-goals (v1.1)

- Any page listing several batches (a "choose your program" page was considered and dropped).
- True secrecy between batches (Level 2): Karan accepted **Level 1** — other batches are hidden on screen, but all batches live in one published Sheet and link names are guessable.
- Clean-path links (`/ip/winter-rohini`) — rejected; they rely on GitHub's 404 page and can lose WhatsApp previews.
- Reading dates from Art of Living pages (still typed by Karan).

## Anti-goals

- A parent of one batch ever seeing another batch's details through anything on the site (links, lists, navigation).
- A shared link breaking because a batch was renamed.
- A page with no way to reach the teacher (every empty/ended/unknown state shows phone numbers).

## Approaches considered (storage)

| Option | Trade-off | Decision |
|---|---|---|
| **A. One row per batch** in the single published Sheet | One published CSV, same security as v1, tidy history; wide (~27 columns) but edited via wizard | **Chosen** |
| B. One column per batch (v1 layout extended) | Closest to v1, but grows sideways forever; awkward history | Rejected |
| C. One tab per batch | Readable by hand, but needs the whole Sheet "anyone with link can view"; fragile | Rejected |

Link styles: `?batch=<name>` **chosen** over the clean-path 404 trick (preview loss, name clashes, workaround).

## Decided by Karan

- **Link names are chosen by Karan.** Lowercase letters, numbers, dashes; the wizard lowercases and turns spaces into dashes. Must be unique among **running** batches (wizard warns and suggests `-2`). **Locked after the first save.** Names of **ended** batches may be **reused** — the link then opens the new running batch; the old row stays as history.
- **Reserved names** blocked: `share`, `update`, `assets`, `css`, `js`, `docs`, `index`, `apps-script`, `tests` (builder may extend).
- **Per batch:** link name, show-on-main switch, season look, season title, area, teachers, dates (free text), **last day** (a real date, new), message time, venue (full address), 3 timings, 8 registration links, phone 1, phone 2 (optional).
- **Add new batch** asks, in order: (1) **Start from which batch?** — every batch, running and ended, newest first, plus **Blank**; nothing pre-selected, a choice is required; (2) **link name**; (3) **Which look?** — Winter / Christmas / Spring / Summer, nothing pre-selected, required, never copied; (4) the v1 detail steps pre-filled from the chosen batch (the last-day date box is suggested from the dates text when readable, Karan checks it) (season look not shown again; season title IS copied and editable); last day, show-on-main and ended start empty; (5) review & save. "Use as starting point" on an ended batch opens this flow with that batch already chosen in step 1. Editing an existing batch keeps season look editable in its first step (Karan, 2026-12-06).
- **Show on main link:** exactly one batch at a time; turning it on for one turns it off for the others.
- **Ending:** automatic 15 days after `last_day` (the batch is "ended" from the 16th day), plus a manual **End batch** button in the wizard (ends immediately; also turns off show-on-main).
- **States parents can see:**
  - Running batch link → that batch's page.
  - Ended batch link → "This program has ended" + the phone numbers stored on that batch; no links to other programs.
  - Unknown name (`?batch=typo`) → "We couldn't find this program — please check the link or call" + the hard-coded fallback numbers.
  - Main link with no running featured batch → "New programs coming soon" + the hard-coded fallback numbers.
  - Sheet unreachable → v1 fallback (message + hard-coded numbers).
- **Share page** works per batch: `share.html?batch=<name>`; message's registration line uses `karanthepm.github.io/ip/?batch=<name>`. The wizard's "Open the WhatsApp message" button opens the share page for the batch just saved.
- **Migration:** today's single batch becomes the first row with link name **`winter-rohini`**, last day **2027-01-03**, **Show on main link = on**. `karanthepm.github.io/ip` keeps showing it unchanged.
- **Visibility Level 1** accepted for parent-facing pages.
- **Wizard asks for the passcode first** (Karan, 2026-12-06). `/update` shows only a passcode box; batch details load only after the passcode is checked by the Apps Script. Wrong tries count toward the 10-try lockout, now **5 minutes** (was 60; Karan, 2026-12-06); "Remember on this phone" still available.
- **Ended batches** (Karan, 2026-12-06): read-only in the wizard. **"Use as starting point"** copies one into a new batch. **Reopen** (publish as-is again) is allowed only if its **last day has not yet passed** (i.e. it was ended by mistake) **and** no running batch currently uses its name; otherwise the wizard explains why and offers "Use as starting point".

## How it works

1. **Sheet "IP Program Automater"** (Karan's personal builder Google account; same published CSV link as v1). Row 1 = column keys (`batch`, `show_on_main`, `ended`, `last_day`, `season_look`, `season_title`, `area`, `teachers`, `dates`, `message_time`, `venue`, `juniors_timing`, `kids_timing`, `teens_timing`, the 8 `link_*` keys, `phone_1`, `phone_2`, `created_at`). One row per batch underneath. Column B or a header comment can carry human labels; the builder decides the exact header/label arrangement.
2. **Pages** fetch the CSV once, pick the row(s) they need, and render as in v1. A batch is **running** if `ended` is not set and today ≤ `last_day + 15 days` (in the viewer's local date; India). If two rows share a name, the running one wins; if several running rows share a name (shouldn't happen — wizard prevents it), the most recently created wins.
3. **Wizard** (`/update`): first screen is the passcode box. After the script confirms the passcode, it returns all batch rows and the wizard lists running batches by name (plus "Add new batch"); ended batches sit behind a "Show ended" toggle, read-only, with "Use as starting point" and (when allowed) "Reopen". Edit flow = v1 steps plus link name (new batches only), last day, show-on-main. Saves send only changed fields + the batch name; Add sends a full row.
4. **Apps Script** gains: check passcode + return all rows (for the wizard), create row, update row by batch name (refuses ended rows), end batch, reopen batch (only if last day not passed and the name is free), set show-on-main (clears others in the same write). Name-clash check runs on create and on reopen. Same passcode, lockout (10 wrong → **5 minutes**), `@OnlyCurrentDoc`, plain-text column format, single-write semantics. Karan redeploys once (Manage deployments → New version; URL unchanged).
5. Google's ~5-minute CSV cache is handled as in v1 (recent-save overlay), now keyed per batch.

## Karan's steps

- Approve this design, then the plan.
- Redeploy the updated Apps Script once (paste + New version).
- Approve a preview (main link, a second batch link, ended/unknown pages, wizard) before publishing.

## Left to the builder

- Exact Sheet header/label layout and the migration mechanism (script run, wizard, or Claude in Chrome on the personal profile).
- Wizard visuals for the batch picker; wording of the empty/ended/unknown pages (keep phone numbers prominent).
- Whether `ended` is a checkbox or a date; how `created_at` is stamped.
- Reserved-name list extensions; name-validation messages.
- Keeping v1 links working (`share.html` with no `?batch=` → featured batch).
