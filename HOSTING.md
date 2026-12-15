# Hosting guide: Gyan Niketan on your own Vercel account with gyanniketan.in

This guide is for whoever takes over hosting. It works step by step for a person, and you can also hand it to Claude Code. Firebase (project `gnsp-bc1d4`: database, file storage, sign-in, admin portal) **stays exactly as it is**. You only host two things on Vercel, from this GitHub repository:

| Vercel project | Root directory | What it is |
| --- | --- | --- |
| `gyan-niketan-api` | `api` | The content API that the admin portal and the website talk to |
| `gyan-niketan-school` | `gns-main` | The school website, served at **www.gyanniketan.in** (the admin portal appears at `/gyanadmin`) |

Time needed: about 30–45 minutes, plus DNS time if the domain is new to Vercel.

---

## Notes for Claude Code (read first)

- **Secrets.** The secrets come in a separate file from Shubh (`.env.handoff`).
  - Never commit it, never paste its values into chat, logs or any tracked file, and never print the private key.
  - Set the values only in Vercel: in its dashboard, or with `vercel env add`, reading from the file.
- **Leave Firebase alone.**
  - Do **not** edit `firebase/firestore.rules` or `firebase/storage.rules`.
  - Do **not** run `firebase deploy`, except the single admin-portal Hosting deploy in Step 6, and only when the person asks for it.
- **Ask before you:**
  - remove a domain from any Vercel project;
  - delete a Vercel project;
  - change DNS records.
- **Steps that need a human:** some steps happen in a browser while signed in (Vercel login, GitHub access, the admin portal). They are marked **[browser]**. Guide the person through them and confirm each result before moving on.
- **Code changes.** No code changes are needed to host this. If a build fails, read the build log and fix the configuration (environment variables, root directory) before touching code.
- **Done means:** every box in Step 7 is ticked.

---

## What you need before starting

1. **A GitHub account that can see `ArjunJha-5090/gns`.**
   - Ask Shubh to add you under **Settings → Collaborators**.
   - If Vercel can't list the repository later, ask Shubh to transfer it to you or to the school's GitHub organization.
2. **The Vercel account that holds `gyanniketan.in`.**
   - Or any Vercel account, if the domain's DNS is managed somewhere else.
   - The free Hobby plan is enough.
3. **The env file `.env.handoff` from Shubh**, sent privately. It has three sections: `[API project]`, `[Website project]` and `[Admin portal build]`.
4. **Owner access to the admin portal**: the school's owner account, or ask an owner to invite you as **owner** under **Team**. You need this in Step 5 to save the deploy hook.
5. Optional, for Step 6 only:
   - Node.js 20+ and the Firebase CLI (`npm i -g firebase-tools`).
   - Being signed in to Firebase as an account with access to project `gnsp-bc1d4`.

---

## Step 1: Create the API project [browser]

1. In Vercel, choose **Add New… → Project** and import `ArjunJha-5090/gns` from GitHub.
2. Configure:
   - **Project name:** `gyan-niketan-api`
   - **Framework preset:** **Other**. Not Express, and not Next.js.
   - **Root directory:** `api`
   - Leave the build, output and install settings empty. `api/vercel.json` sets them.
3. **Environment Variables:** open the `[API project]` section of `.env.handoff`, copy all of its lines and paste them into the first *Key* box.
   - Vercel splits a pasted `.env` into separate variables.
   - Check that `FIREBASE_PRIVATE_KEY` starts with `-----BEGIN PRIVATE KEY-----` and still contains its `\n` sequences.
4. Click **Deploy**.
5. Check: open `https://<your-api-address>.vercel.app/health`. It must show `{"ok":true}`.
   - Write down this API address. The rest of the guide calls it **API_URL**: no trailing slash, e.g. `https://gyan-niketan-api-xyz.vercel.app`.
   - Second check: `API_URL/v1/sites/gyan-niketan/types` returns a list of content types.

> Tip: for an address that never changes, also add the domain `api.gyanniketan.in` to this project (**Settings → Domains**) and use `https://api.gyanniketan.in` as API_URL.

## Step 2: Create the website project [browser]

1. **Add New… → Project** again, and import the **same** repository again.
2. Configure:
   - **Project name:** `gyan-niketan-school`
   - **Framework preset:** **Next.js**
   - **Root directory:** `gns-main`
   - Leave the install and build commands as detected. `gns-main/vercel.json` sets them.
3. **Environment Variables** (from the `[Website project]` section):

   | Key | Value |
   | --- | --- |
   | `PANELKIT_API_URL` | API_URL from Step 1 |
   | `PANELKIT_SITE_ID` | `gyan-niketan` |
   | `NEXT_PUBLIC_SITE_URL` | `https://www.gyanniketan.in` |

   Optional: `ANTHROPIC_API_KEY` turns on AI answers in the Gyanis chat. Set a monthly spend limit in the Anthropic console first. Without it, Gyanis answers for free from the website's own content.
4. Click **Deploy**. In the build log, look for:
   ```
   panelkit: wrote 34 content file(s) from site gyan-niketan
   ```
   If the build stops at the `panelkit:` step with `HTTP 4xx/5xx`, `PANELKIT_API_URL` is wrong or the API is down. Fix it and redeploy.
5. Check: the `…vercel.app` address of this project shows the school website.

Both projects build on every push to `main`. That is expected.

## Step 3: Point gyanniketan.in at the new website [browser]

1. **If `gyanniketan.in` is attached to another Vercel project** (the old site):
   - Open that project → **Settings → Domains**.
   - **Remove** `www.gyanniketan.in` and `gyanniketan.in`.
   - This takes the old site offline for a minute, so do it when you're ready to do step 2 straight away.
2. Open **gyan-niketan-school → Settings → Domains**:
   - Add `www.gyanniketan.in` and make it the primary domain.
   - Add `gyanniketan.in` and choose **Redirect to www.gyanniketan.in**.
3. **DNS:**
   - If the domain already pointed at Vercel, nothing changes.
   - Otherwise, set the exact records Vercel shows on that page at the domain registrar. That's usually an `A` record for `gyanniketan.in` and a `CNAME` for `www`.
   - Wait until both domains show **Valid Configuration**. HTTPS is issued automatically.
4. Check: `https://www.gyanniketan.in` shows the website, and `https://gyanniketan.in` redirects to it.

Firebase sign-in, file uploads and the content API already accept `gyanniketan.in` and `www.gyanniketan.in`, so nothing else needs the domain.

## Step 4: Let the API accept the admin portal [browser]

In **gyan-niketan-api → Settings → Environment Variables**, make sure these are set. They are already in `.env.handoff`; check them:

| Key | Value |
| --- | --- |
| `DASHBOARD_ORIGINS` | `https://www.gyanniketan.in,https://gyanniketan.in,https://gnsp-bc1d4.web.app` |
| `DASHBOARD_URL` | `https://www.gyanniketan.in/gyanadmin` |

If you changed anything, open **Deployments → latest → ⋯ → Redeploy**. Vercel only applies new environment variables after a redeploy.

## Step 5: Make **Publish** rebuild the new website [browser]

The website is static, so publishing in the admin portal triggers a rebuild through a *deploy hook*.

1. Open **gyan-niketan-school → Settings → Git → Deploy Hooks**. Create a hook named `PanelKit publish` for branch `main`, and copy its URL.
   - Treat this URL like a password: anyone who has it can trigger builds.
2. Sign in at `https://www.gyanniketan.in/gyanadmin` as an **owner**.
3. Open **Settings**. Under the update/deploy hook section, paste the URL into **Deploy hook URL** (or **Replace hook URL**) and save.
4. Press **Update website now**. A new deployment should appear in the website project within a few seconds.

Until you do this, publishing keeps rebuilding the *old* Vercel project.

## Step 6: Point the admin portal at your API

The admin portal (on Firebase Hosting) was built with Shubh's API address. If API_URL changed, rebuild and redeploy it once. Firebase itself stays the same; this only updates the portal's files.

You need Node 20+, the Firebase CLI, and access to project `gnsp-bc1d4` (`firebase login`). If you don't have that access, send API_URL to Shubh and he can run this.

```bash
git clone https://github.com/ArjunJha-5090/gns.git && cd gns
npm install
# Create dashboard/.env.production from the [Admin portal build] section of .env.handoff,
# with VITE_API_URL set to API_URL. This file is git-ignored: never commit it.
npm run build -w dashboard
rm -rf firebase/dist && cp -r dashboard/dist firebase/dist
cd firebase && firebase deploy --only hosting --project gnsp-bc1d4
```

On Windows PowerShell, replace the `rm`/`cp` line with:
`Remove-Item -Recurse -Force firebase/dist -ErrorAction SilentlyContinue; Copy-Item -Recurse dashboard/dist firebase/dist`

Check: open `https://www.gyanniketan.in/gyanadmin` and press Ctrl+Shift+R once. In the browser's developer tools → Network, requests go to API_URL.

## Step 7: Final checks

- [ ] `https://www.gyanniketan.in` loads, and `https://gyanniketan.in` redirects to it.
- [ ] `https://www.gyanniketan.in/gyanadmin` shows the sign-in page, and you can sign in.
- [ ] **Change and publish:** edit a small piece of text (e.g. a notice) and press **Publish**. The **Live site** page shows *Updating your website*, then *Your website is updated* within about 2 minutes, and the change is on the public site.
- [ ] **Image upload:** in **Media**, upload a photo, use it in a page, and publish. The photo appears on the website.
- [ ] `API_URL/health` shows `{"ok":true}`.
- [ ] Tell Shubh it's live, so he can retire his old Vercel projects.

---

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| API returns `500 FUNCTION_INVOCATION_FAILED` | Usually a broken `FIREBASE_PRIVATE_KEY` or another missing variable. Re-paste the `[API project]` section and redeploy. The cause is in **Project → Logs**. |
| API build fails with "No Output Directory" | The framework preset isn't **Other**, or the root directory isn't `api`. |
| Website build fails at `panelkit:` | `PANELKIT_API_URL` is wrong (no trailing slash), or the API is down. |
| Sign-in works, but every action shows a network/CORS error | The address you opened the admin from is missing in `DASHBOARD_ORIGINS`. Add it, then redeploy the API. |
| *Published — website update not started* | The deploy hook is missing or wrong. Redo Step 5. |
| **Live site** preview is blank | Open the admin from `https://www.gyanniketan.in/gyanadmin`, not from a `vercel.app` or `web.app` address. The website only allows itself to be framed by its own address. |
| Image upload fails | Same cause: use the admin on `www.gyanniketan.in`. Uploads are only accepted from the school's own addresses. |
| Can't sign in: *This operation is restricted to administrators only* | Public sign-up is off on purpose. Ask an owner to invite you under **Team**. |

## Command-line alternative (Vercel CLI)

For people who prefer the terminal, or for Claude Code. The Vercel login still opens a browser.

```bash
npm i -g vercel
vercel login
# API project: run from the repository root, choosing root directory "api" when asked
vercel link --project gyan-niketan-api
vercel env add FIREBASE_PROJECT_ID production    # repeat for each key in [API project]
vercel deploy --prod
```

Setting variables one by one this way avoids writing secrets into any file inside the repository. Delete `.env.handoff` once both projects are working.
