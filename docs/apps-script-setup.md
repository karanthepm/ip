# Connect the update wizard (one-time, about 5 minutes)

Do this on a laptop, signed in to the Google account that owns "My IP Automater".

1. Open the Sheet → **Extensions → Apps Script**.
2. Delete the sample code in `Code.gs` and paste everything from `apps-script/Code.gs` in this project. Click **Save** (disk icon). Name the project `IP Program Automater`.
3. Left sidebar → **Project Settings** (gear) → scroll to **Script properties** → **Add script property**:
   - Property: `PASSCODE`
   - Value: a passcode you choose — long is better, e.g. four random words. **Type it yourself; don't share it with anyone, including Claude.**
   - **Save script properties**.
4. Top right → **Deploy → New deployment** → gear icon → **Web app**:
   - Description: `wizard save`
   - Execute as: **Me**
   - Who has access: **Anyone** (not "Anyone with a Google Account" — that blocks the wizard)
   - **Deploy**.
5. Google asks for permission → **Authorize access** → pick your account → it may say "Google hasn't verified this app" → **Advanced → Go to IP Program Automater (unsafe)** → **Allow**. (It's your own script; the warning is normal for personal scripts.)
6. Copy the **Web app URL** (ends in `/exec`) and send it to Claude — the URL is not secret; the passcode is.

To change the passcode later: Project Settings → Script properties → edit `PASSCODE`. No redeploy needed.

If you ever edit `Code.gs`: **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy** so the same URL keeps working.
