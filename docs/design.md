# IP Program Page — Design

Date: 2026-12-05 · Status: approved 2026-12-05; amended same day (WhatsApp message page, full-address venue, teachers, area), additions confirmed by Karan for v1

## Why

Karan (Art of Living teacher) runs Intuition Program batches for kids and teens: one in winter, one in March, and two to three one after another in summer vacations. For each batch he currently edits Linktree (@IPFD) by hand: new dates, venue, and 8 registration links. It's slow, and Linktree has quirks (it renames titles when a URL changes, needs a separate Publish step). He wants to update a batch **from his phone**, **without Claude**, and parents should get **one link**.

## Goals

- Parents open one link and see the current batch: title, venue, dates, three program cards with timings and registration buttons.
- Karan updates everything by editing one Google Sheet on his phone. No publishing or redeploying step.
- Four season looks, picked from the Sheet.

## Non-goals (version 1)

- Reading dates/times automatically from the Art of Living registration pages (Karan types them).
- Sending the WhatsApp message automatically (Karan picks the group and taps send).
- Showing more than one batch at a time (summer batches are updated one after another).
- Changing or retiring the existing Linktree (Karan decides later).
- Collecting any parent data. Buttons go straight to artofliving.online.

## Anti-goals (would count as failure even if it works)

- A broken or empty page for parents if the Sheet has a gap. Missing data must degrade politely.
- Anything that needs a login, a password, or a server Karan has to look after.
- Anything that breaks when a third-party website redesigns.

## Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **A. Google Sheet + static page** | Edit a spreadsheet, not a guided form. Very little can break, free, phone-friendly. | **Chosen** |
| B. Small web app with login and phone form | Nicest experience, but login security, a database, upkeep: several times the work. | Rejected for v1; possible upgrade |
| C. Notion / Google Sites edited directly | No build, but still manual editing, like Linktree today. | Rejected |
| Updating via Google Form | Less to build, but retype all 8 links every batch, generic look, can't restrict who submits. | Rejected in favour of own wizard + Apps Script |
| Automating Linktree's website | No official free API; a script driving the site is fragile and may conflict with Linktree's terms. | Rejected |

## Decided by Karan

- **Address:** `https://karanthepm.github.io/ip` on GitHub Pages (his existing account; repo `ip`, public).
- **Layout B, one card per program, fixed** (all buttons mandatory, always in this order):
  1. **IP Juniors · Ages 5–8** + timing → *New student* · *Repeater*
  2. **IP Kids & Utkarsh Yoga · Ages 8–13** + timing → *New student* · *IP Kids repeater* · *Utkarsh Yoga repeater*
  3. **IP Teens & Medha Yoga · Ages 13–18** + timing → *New student* · *IP Teens repeater* · *Medha Yoga repeater*
- **Header:** Art of Living Children & Teens logo, season title, venue, dates.
- **Footer:** teacher phone numbers.
- **Missing link:** that button reads **"Contact the teacher"** and points to the numbers at the bottom.
- **Season looks** (dropdown in the Sheet): **Winter** (icy blue, as on the current Linktree), **Christmas** (red & green on cream), **Spring / March** (fresh green), **Summer** (warm yellow & orange). Layout identical across looks.
- **One batch at a time.**
- **Venue is the full address** (e.g. *Mandir Hall, Dharam Kunj Appt., Sector 9, Rohini Delhi*), one cell, shown on the page and in the message. It can change per batch.
- **Teachers** can change and can be more than one; one free-text cell (e.g. *Karan Rohera & Priya Sharma*), shown on the page near the phone numbers and in the message.
- **WhatsApp message page** at `https://karanthepm.github.io/ip/share` (for Karan; harmless if a parent finds it): shows the finished announcement with **Copy** and **Send on WhatsApp** buttons. Text follows Karan's existing template exactly:

```
🎉 Art Of Living 🎉 {Season title}
Intuition process at {Area} with {Teachers}

Kids : 5 to 8 Years
Children: 8+ to 13 Years
Teens - 13+ to 18 Years

📆 Date : {Dates}

⏰ Time : {Message time}

Includes 7 days online sessions post the program.

🔗 Registration Link : karanthepm.github.io/ip

🏡 Venue : {Venue}
✍ Contact: {Phone 1} , {Phone 2}

Watch the video : https://youtu.be/h_bq8gqWxyE
```

  Filled from the Sheet: season title, area, teachers, dates, message time, venue, phones. Everything else is fixed text.

- **Update wizard (Option 1, chosen 2026-12-05):** Karan updates batches through a step-by-step page at `https://karanthepm.github.io/ip/update` instead of editing the Sheet directly (direct Sheet editing still works as a fallback). Steps: 1 Batch details (season look, season title, area, teachers, dates, message time, venue) → 2 Timings → 3 The 8 links → 4 Contacts → 5 Review & Save. Every field is **pre-filled with the current values**, so he only changes what's new. Save is accepted only with **Karan's passcode**, which lives on Google's side and never appears in the website code. Costs nothing (Google Apps Script on his **personal** Google account; parents' page views never touch the script).

## How it works

1. **Google Sheet** (in Karan's Google account), one tab with fixed labelled cells:
   - Season look (dropdown: Winter / Christmas / Spring / Summer)
   - Season title (e.g. *Winter Vacations Special*), area (e.g. *North Delhi*), teachers, venue (full address), dates, message time (e.g. *10 AM onwards*)
   - Timing for each of the 3 programs
   - The 8 registration links
   - Teacher phone numbers (2)
   - Required cells that are empty turn red (conditional formatting).
2. Karan uses **File → Share → Publish to web** once, so the page can read it. Anyone with that published link can read the Sheet; it only holds public program info already on Linktree.
3. **The page** (one HTML file + logo, on GitHub Pages) fetches the published Sheet each time it opens and fills in the cards. Google may cache the published data for a few minutes, so changes appear within ~5 minutes.
4. If the Sheet can't be reached, the page shows a friendly message with the teacher numbers instead of a blank screen.
5. **Saving from the wizard:** a small Google Apps Script bound to the Sheet, deployed as a web app (runs as Karan, reachable by anyone, but useless without the passcode). The wizard sends the passcode + values; the script checks the passcode against a value stored in the script's private settings, writes only known fields, and refuses further attempts for an hour after 10 wrong passcodes. After saving, the wizard says the page will update within ~5 minutes and links to the WhatsApp message page.
6. Missing or non-link values are allowed to save (the page shows "Contact the teacher"), but the wizard warns before saving.

## Karan's one-time setup (he does these himself)

- Create the Google Sheet (personal Google account) from the template layout Claude provides, and click Publish to web.
- In the Sheet: Extensions → Apps Script, paste the provided script, set his passcode in the script's settings himself (Claude never sees it), Deploy as web app, and send Claude the web-app link.
- Create the GitHub repo `ip` / enable Pages if Claude can't do it from the terminal with his existing GitHub login (to be confirmed at build time).

## Left to the builder (Claude's calls)

- Exact colours per season (from the descriptions above), fonts, spacing; mobile-first.
- Whether tapping "Contact the teacher" starts a call (`tel:` to the first number) or scrolls to the numbers. **Proposal: start a call.**
- How the page reads the Sheet (published CSV), and the Sheet's exact cell layout.
- Logo file: taken from the current Linktree profile image unless Karan supplies a better one.
- A preview of all four season looks for Karan before going live.
