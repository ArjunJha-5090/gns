# Gyan Niketan School, Patna — website

Next.js site. Every page is pre-rendered to static HTML at build time; the only server code is `/api/chat` (the Gyanis AI assistant) and `/api/admin/*` (password sign-in for the admin panel). There is no database: content lives in `content/` and is edited through `/admin`.

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
npm start
```

To try Gyanis AI locally, put `ANTHROPIC_API_KEY=...` in a `.env.local` file (never commit it).

## Deploy to Vercel

1. Push this repository to GitHub.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository.
3. Leave the detected settings as they are (framework **Next.js**; install, build and headers come from `vercel.json`) and click **Deploy**.
4. Optional: under **Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to your live domain (for example `https://gyanniketan.in`) so the sitemap, robots.txt and social previews use it. It defaults to `https://gyanniketan.in`.
5. Optional: add `ANTHROPIC_API_KEY` to turn on Gyanis AI answers (see below).

Every push to the production branch redeploys automatically; other branches get preview URLs.

## Admin panel (`/admin`)

School staff can edit the site at **https://your-domain/admin** without touching code. Every save is a commit to this GitHub repository, and Vercel redeploys the site, so changes go live in about a minute. Gyanis AI picks up every change automatically.

What can be edited: notice board, news & events, academic calendar, admissions (steps, documents, age rules), fees, transport routes, FAQs, results & toppers, gallery albums and YouTube videos, alumni stories, campus-tour map spots, "A day at Gyan Niketan", the whole homepage, the main menu, GNS Stories (blog), the 40-years timeline and memory wall, reviews, visit booking times, and site settings (contact details, timings, announcement pop-up, admissions status, form delivery).

The dashboard's **Website health** card lists what is still missing (real photos, form key, Google review link, fees for the calculator and so on) and links straight to each fix.

### Sign in with a password (recommended)

Staff can sign in with one shared password; nobody needs a GitHub account or token. Set these once in **Vercel → Project → Settings → Environment Variables** (Production), then redeploy:

| Variable | Value |
| --- | --- |
| `ADMIN_PASSWORD` | The password staff type at `/admin`. Use a long one (four or more random words). |
| `GITHUB_TOKEN` | A token from the **repository owner's** GitHub account: a fine-grained token at <https://github.com/settings/personal-access-tokens/new>, *Only select repositories* → this repository, *Repository permissions* → **Contents: Read and write** and **Commit statuses: Read-only**. |
| `ADMIN_SESSION_SECRET` | Optional. Any long random text; changing it signs everyone out. |

The token stays on the server: the panel saves through `/api/admin/gh`, which only allows this repository's content files, the preview branch and deploy statuses. Wrong passwords are slowed down and locked out for 15 minutes after 10 tries. To remove someone's access, change `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` and redeploy. If the panel says the website's token was not accepted, the `GITHUB_TOKEN` has expired or lacks access; create a new one and replace it.

### Save content in Neon and photos in Vercel Blob (no GitHub for editing)

With a database connected, the panel saves content to **Neon** (Postgres) and uploads to **Vercel Blob** instead of GitHub, keeps every earlier version (**Versions** button in each editor) and rebuilds the site after each save. Setup, all in Vercel:

1. **Storage → Create → Neon**, connect it to this project (Production and Preview). Vercel adds `DATABASE_URL`.
2. **Storage → Create → Blob**, connect it to this project. Vercel adds `BLOB_READ_WRITE_TOKEN`.
3. **Settings → Git → Deploy Hooks**: create a hook for the production branch (`main`), copy its URL and add it as the environment variable `VERCEL_DEPLOY_HOOK_URL`.
4. Add `ADMIN_PASSWORD` (see above). `GITHUB_TOKEN` is not needed in this mode.
5. Redeploy.

How it works: before every build, `scripts/pull-content.mjs` copies the saved content from the database into `content/`, then the site is built as usual. A file that was never edited in the panel comes from the repository. If the database can't be reached the build stops, and Vercel keeps the previous version live. Notes:

- Once a file has been saved in the panel, the database copy wins. A developer changing that file in Git should also save the change through the panel, or the database copy will override it.
- Preview before publishing is not available in this mode. Use **Versions** to undo a change.
- The panel shows a change as live once the rebuilt site reports the new content version (`/content-version.json`).

### Sign in with a GitHub token (alternative)

Without those variables, or via **Sign in with a GitHub token instead**, each person uses their own token:

1. They need a GitHub account with write access to this repository (**Settings → Collaborators** on GitHub).
2. They create a token:
   - **The repository owner's own account:** a **fine-grained token** at <https://github.com/settings/personal-access-tokens/new>. *Repository access*: **Only select repositories** → this repository. *Repository permissions*: **Contents: Read and write** (optionally **Commit statuses: Read-only**, so the panel can show when a change is live and give preview links).
   - **Any other account (a collaborator):** GitHub's fine-grained tokens cannot write to a repository owned by another person's account. Use a **classic token** at <https://github.com/settings/tokens/new> with the **repo** box ticked. A classic token reaches every repository that account can access, so a dedicated account for the school office (e.g. `gns-office`) that only has this repository is the safest choice. Alternatively, move the repository into a free GitHub organization; fine-grained tokens limited to this repository then work for everyone.
   - Choose an expiry date, then click **Generate token**.
3. They open `/admin`, paste the token and sign in. The token is kept only in their browser and sent only to GitHub. Revoke it on GitHub at any time.

If publishing says the token can read but not save changes, the token is missing **Contents: Read and write**, doesn't include this repository, or is a fine-grained token from a collaborator's account (see above).

By default the panel edits the repository's default branch (the one Vercel deploys to production). Another repository or branch can be chosen under **Repository settings** on the sign-in screen, or set `NEXT_PUBLIC_ADMIN_REPO` (e.g. `owner/name`) in Vercel.

**Pages.** About, Vision, Desk Messages, Student Council, Faculty, Academics, Facilities, Activities, Hostel Life, Careers, Mandatory Disclosure, Privacy Policy and Terms are block-based pages under **Admin → Pages**. Each page has a coloured banner and a list of sections (text with photo, cards, numbers, checklist, message/quote, people, alternating rows, information table, call to action, form, downloadable file) that can be added, edited, reordered or removed. Staff can also create new pages (e.g. `/annual-day-2026`) and tick “Link this page in the footer”. Text fields accept simple formatting: an empty line between paragraphs, `## ` for headings, `- ` for bullets, `**bold**` and `[link text](/page)`.

Uploaded photos are resized in the browser to at most 1600 px WebP and saved to `public/uploads/`; documents such as PDFs (up to 15 MB) are saved there as-is.

**Homepage and menu.** **Admin → Homepage** edits every homepage section (slides, intro, pillars, journey, community stories, “Discover” tabs, facts, call to action) and has a switch to hide or show each section. **Admin → Menu** edits the top menu groups and their links.

**Preview before publishing.** In any editor, **Preview** saves the change to a separate `admin-preview` branch instead of the live site. Vercel builds it as a preview deployment and the panel shows an **Open preview** link when it is ready (usually 1–2 minutes). If the link asks you to log in to Vercel, either sign in or turn off *Vercel Authentication* under **Project → Settings → Deployment Protection**. When happy, click **Publish** to put the change live. The preview branch is reset from the live site each time, so it never needs cleaning up.

**GNS Stories.** **Admin → GNS Stories** (under Updates) is a simple blog: title, cover photo, summary, author, date and body text. Body text accepts the usual formatting, plus a photo on its own line as `![caption](/uploads/photo.webp)` and a YouTube link on its own line to embed the video. Tick *Draft* to keep a story hidden. Stories appear at `/stories`, on the homepage and in an RSS feed at `/stories/rss.xml`.

**Notices with dates.** A notice can have a *Show from* date and a *Hide after* date. It appears and disappears on those days automatically, without anyone editing it again.

**Hindi.** Most text fields have a Hindi twin (marked “Hindi”). If a Hindi field is empty, Hindi visitors see the English text. On block-based pages, **Copy English into Hindi** duplicates the sections so they can be translated in place.

### Notice alerts

Visitors can tap **Get notice alerts** on the homepage or `/notices`. Their browser then checks `/notices.json` for new notices and shows a notification. This works best when the site is installed as an app: Chrome and Android check in the background about once a day, while iPhones (iOS 16.4+, installed to the home screen) check each time the app is opened. No server or push service is needed.

### Gyanis AI (chat assistant)

The chat button on every page opens **Gyanis**, which answers parents' questions in English, Hindi or Hinglish. It uses everything published on the site: fees, admissions and age rules, notices, the calendar, transport, every page and story, plus anything typed into **Admin → Settings → Gyanis AI → Extra things Gyanis should know**. Visitors can also speak their question and tap **Listen** to hear the answer. It runs on Anthropic's Claude.

To turn it on:
1. Create an API key at <https://console.anthropic.com> → **API keys** (add a little credit under **Billing**; set a monthly spend limit there too).
2. In Vercel, open the project → **Settings → Environment Variables**, add `ANTHROPIC_API_KEY` with the key, for **Production** (and Preview if you like), and redeploy.

**Free mode (no key).** Without a key, or with **Use AI answers** switched off in Settings, Gyanis still answers instantly and for free, straight from the website's content: fees for a given class, which class a child can join from the date of birth or age, upcoming holidays and exams, timings, bus routes, documents, notices, contact details and anything in the FAQ list, in English or Hindi. Nothing is sent to an outside service in this mode. If the AI service fails (for example, no credit left), Gyanis falls back to free mode automatically.

To check which mode the live site is in, open `/api/chat/` in a browser: it shows `"status": "ready"` (AI on), `"no_key"` or `"switched_off"`. The server limits each visitor to 30 questions per 10 minutes and only answers requests from this website. Optional: set `GYANIS_MODEL` to use a different Claude model.

### Visitor statistics

Vercel Web Analytics and Speed Insights are built in. Turn them on in the Vercel project under **Analytics** and **Speed Insights**. Besides page views, the site records a few events: enquiry sent, visit booked, memory shared, notice alerts turned on.

### Contact forms

Forms (admissions enquiry, contact, FAQ, alumni, newsletter, visit booking, memory wall) send through [Web3Forms](https://web3forms.com). Create a free access key with the school email and paste it in **Admin → Settings → Form delivery**. Without a key, forms fall back to opening the visitor's email app.

## Where things live

- `content/*.json` — all editable content (what the admin panel edits); `lib/content.ts` loads and types it
- `content/pages/*.json` — block-based pages, rendered by `app/[slug]/page.tsx` and `components/site/Blocks.tsx`
- `lib/i18n.ts` — English and Hindi interface text
- `lib/admin/schema.ts` — which fields the admin panel shows for each content file
- `public/sw.js`, `app/manifest.ts` — installable app and offline support
- `content/stories/*.json` — GNS Stories posts (`lib/stories.ts`)
- `app/page.tsx` and `components/home/` — homepage sections (data in `content/home.json`)
- `components/Navbar.tsx`, `components/Footer.tsx` — header, menu (data in `content/menu.json`) and footer
- `app/globals.css` — theme colours, fonts and shared styles
- `public/` — images
