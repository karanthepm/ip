# Google Sheet setup

The live Sheet ("IP Program Automater", on Karan's personal builder Google account) holds **one row per batch** since version 1.1 (moved over on 2026-12-07). Use these steps only if it ever has to be recreated.

1. Create a new Google Sheet on your **personal** Google account.
2. **File → Import → Upload** `sheet-template.csv` → "Replace current sheet". Row 1 now holds the column names; there are no batches yet.
3. Click the box above row 1 / left of column A (selects the whole sheet) → **Format → Number → Plain text** (keeps phone numbers, `TRUE` and dates exactly as typed).
4. Select **F2:F1000** (`season_look`) → **Data → Data validation → Add rule → Dropdown** with items **Winter, Christmas, Spring, Summer**.
5. **File → Share → Publish to web** → choose the **sheet tab** (not "Entire document") and **Comma-separated values (.csv)** → **Publish** → OK.
6. Copy the link (ends in `output=csv`) and put it in `js/settings.js` as `SHEET_CSV_URL`.
7. Set up the save script (`docs/apps-script-setup.md`), then add the first batch from the update page (`/ip/update.html` → **Add new batch**).

Until a batch is added, the main link shows "New programs coming soon" with the fixed phone numbers built into `index.html`.

## Columns

| Column | Name | What it holds |
|---|---|---|
| A | `batch` | The link name: `…/ip/?batch=<name>`. Lowercase letters, numbers and dashes, up to 40 characters. Locked once saved. |
| B | `show_on_main` | `TRUE` on the one batch the main link (`…/ip`) shows; empty on the rest. |
| C | `ended` | Empty while the batch runs. The date it was ended (`YYYY-MM-DD`) once **End batch** is pressed. |
| D | `last_day` | Last day of the program, `YYYY-MM-DD`. The link stays live until **15 days** after it, then shows "This program has ended". Empty = never ends by itself. |
| E | `created_at` | Filled in by the update page when a batch is added. |
| F–Y | `season_look` … `phone_2` | The batch's details, the same fields the update page asks for. All required except `season_look` (defaults to Winter) and `phone_2`. |

## Editing by hand

The update page is the safe way to change batches. If you do edit the Sheet directly:
- Don't rename or remove anything in **row 1**; the page and the save script find columns by these names.
- Never delete a row. Ended batches stay as rows (their old links show "This program has ended"); an ended batch's name can be used again by a new batch.
- Keep `show_on_main` on **one** running batch. If two have it, the main link shows the newer one.
- Leave a link blank if it's not ready: parents see "Contact the teacher" on that button.
- Changes reach the page within about 5 minutes (Google caches the published copy).
- Saving from the update page rewrites every batch row as plain text: a formula becomes its value, and a date typed as a date becomes `YYYY-MM-DD` text. Keep the Sheet to typed values.
