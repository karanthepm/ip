# Google Sheet setup

The live Sheet ("IP Program Automater", on Karan's personal builder Google account) was set up on 2026-12-06 (moved from an earlier Sheet). Use these steps only if it ever has to be recreated.

1. Create a new Google Sheet on your **personal** Google account.
2. **File → Import → Upload** `sheet-template.csv` → "Replace current sheet".
3. Select column **C** → **Format → Number → Plain text** (keeps phone numbers and dates exactly as typed).
4. Click **C2** → **Data → Data validation → Add rule → Dropdown** with items **Winter, Christmas, Spring, Summer**.
5. Select **C3:C20** → **Format → Conditional formatting** → "Is empty" → light red fill. (C21, phone 2, is optional.)
6. Fill column **C** with the current batch (or use the update wizard once it is connected).
7. **File → Share → Publish to web** → choose the **sheet tab** (not "Entire document") and **Comma-separated values (.csv)** → **Publish** → OK.
8. Copy the link (ends in `output=csv`) and put it in `js/settings.js` as `SHEET_CSV_URL`.

Rules for editing by hand:
- Only change **column C**. Column A keys are read by the page; renaming them breaks it.
- Leave a link blank if it's not ready: parents see "Contact the teacher" on that button.
- Changes reach the page within about 5 minutes (Google caches the published copy).
- Saving from the update page rewrites every batch row as plain text: a formula becomes its value, and a date typed as a date becomes `YYYY-MM-DD` text. Keep the Sheet to typed values.
