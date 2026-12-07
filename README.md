# IP Program page

A small website for Art of Living Intuition Program batches. Each batch gets its own page with dates, venue, timings, registration buttons and the teachers' phone numbers. The batch details live in a Google Sheet, and they're changed from a passcode-protected update page, not by editing code.

## Links

| Link | For |
|---|---|
| `karanthepm.github.io/ip/?batch=<name>` | Parents: one batch's page (e.g. `?batch=winter-rohini`). |
| `karanthepm.github.io/ip` | The main link: shows the one batch marked "Show on main link". |
| `karanthepm.github.io/ip/share.html?batch=<name>` | The batch's WhatsApp message, with Copy and Send on WhatsApp buttons. |
| `karanthepm.github.io/ip/update.html` | The update page (passcode). |

Each page shows **one** batch only; parents never see a list of other batches.

## Adding a batch

1. Open the update page and enter the passcode.
2. **Add new batch** → **Start from which batch?** Pick an earlier batch to copy its details, or **Blank (start empty)**.
3. **Which look?** Winter, Christmas, Spring or Summer.
4. Type the **link name** (small letters, numbers, dashes). It becomes `…/ip/?batch=<name>` and can't be changed after the first save.
5. Fill in or check the details. Check the **last day** the page suggests from the dates.
6. Save. Then open the batch's **WhatsApp message** and send it. The message carries the batch's own link.

The page shows new details within about 5 minutes.

## Running and ending batches

- **Edit** changes a running batch's details.
- **Show on main link** moves the main link to that batch (one at a time).
- A batch ends by itself **15 days after its last day**, or straight away with **End batch**. Its link then says "This program has ended", with the phone numbers.
- An ended batch is read-only. **Use as starting point** copies it into a new batch. **Reopen** works only if its last day hasn't passed and its name isn't taken by a running batch.
- Batches are never deleted; ended ones stay in the Sheet as history.

## Setup and maintenance

- Google Sheet: `docs/sheet-setup.md`
- Save script and passcode: `docs/apps-script-setup.md` (the passcode lives in Apps Script → Project Settings → Script properties → `PASSCODE`)
- Sheet and script addresses: `js/settings.js`
- Colours and layout: `css/style.css`
- Tests: `npm test`
