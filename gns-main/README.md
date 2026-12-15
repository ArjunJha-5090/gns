# Gyan Niketan School, Patna — website

Next.js site. Every page is pre-rendered to static HTML at build time; the only server code is `/api/chat` (the Gyanis AI assistant). Content is edited in the PanelKit admin portal at `/gyanadmin` and pulled into `content/` at the start of every build (`scripts/panelkit/pull.mjs`). See the [repository README](../README.md) and [HOSTING.md](../HOSTING.md).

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
4. Optional: under **Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to your live domain (for example `https://www.gyanniketan.in`) so the sitemap, robots.txt and social previews use it. It defaults to `https://www.gyanniketan.in`.
5. Optional: add `ANTHROPIC_API_KEY` to turn on Gyanis AI answers (see below).

Every push to the production branch redeploys automatically; other branches get preview URLs.

For this school's setup (root directory `gns-main`, the required `PANELKIT_API_URL` and `PANELKIT_SITE_ID`, the domain and the publish deploy hook), follow [HOSTING.md](../HOSTING.md).

## Admin portal (`/gyanadmin`)

Staff edit the site in the PanelKit admin portal at **https://www.gyanniketan.in/gyanadmin**: notices, news and events, calendar, admissions, fees, transport, FAQs, results, gallery, alumni, campus tour, the homepage, the menu, GNS Stories, block-based pages and site settings. **Live site** lets them click anything on the real page to edit it.

Pressing **Publish** calls a Vercel deploy hook, and the site rebuilds in about a minute. At the start of each build, `npm run prebuild` runs two scripts:

- `scripts/panelkit/pull.mjs` fetches all published content from `PANELKIT_API_URL` (site `PANELKIT_SITE_ID`) into `content/`. It also downloads uploaded images into `public/uploads/pk/` and writes `public/panelkit-build.json`, which the admin uses to tell when the new version is live. `scripts/panelkit/config.json` maps PanelKit content types to content files.
- `scripts/mobile-images.mjs` makes phone-sized copies of every WebP photo.

Without `PANELKIT_API_URL`, the build uses the content already in `content/`.

The old built-in `/admin` editor (GitHub-based) is retired, and `/admin` now redirects to `/gyanadmin`. Its code in `app/admin`, `app/api/admin` and `lib/admin` stays switched off unless `ADMIN_PASSWORD` and `GITHUB_TOKEN` are set. Leave them unset.

### Notice alerts

Visitors can tap **Get notice alerts** on the homepage or `/notices`. Their browser then checks `/notices.json` for new notices and shows a notification. This works best when the site is installed as an app: Chrome and Android check in the background about once a day, while iPhones (iOS 16.4+, installed to the home screen) check each time the app is opened. No server or push service is needed.

### Gyanis AI (chat assistant)

The chat button on every page opens **Gyanis**, which answers parents' questions in English, Hindi or Hinglish. It uses everything published on the site: fees, admissions and age rules, notices, the calendar, transport, every page and story, plus anything typed into **Settings in the admin portal → Gyanis AI → Extra things Gyanis should know**. Visitors can also speak their question and tap **Listen** to hear the answer. It runs on Anthropic's Claude.

To turn it on:
1. Create an API key at <https://console.anthropic.com> → **API keys** (add a little credit under **Billing**; set a monthly spend limit there too).
2. In Vercel, open the project → **Settings → Environment Variables**, add `ANTHROPIC_API_KEY` with the key, for **Production** (and Preview if you like), and redeploy.

**Free mode (no key).** Without a key, or with **Use AI answers** switched off in Settings, Gyanis still answers instantly and for free, straight from the website's content: fees for a given class, which class a child can join from the date of birth or age, upcoming holidays and exams, timings, bus routes, documents, notices, contact details and anything in the FAQ list, in English or Hindi. Nothing is sent to an outside service in this mode. If the AI service fails (for example, no credit left), Gyanis falls back to free mode automatically.

To check which mode the live site is in, open `/api/chat/` in a browser: it shows `"status": "ready"` (AI on), `"no_key"` or `"switched_off"`. The server limits each visitor to 30 questions per 10 minutes and only answers requests from this website. Optional: set `GYANIS_MODEL` to use a different Claude model.

### Visitor statistics

Vercel Web Analytics and Speed Insights are built in. Turn them on in the Vercel project under **Analytics** and **Speed Insights**. Besides page views, the site records a few events: enquiry sent, visit booked, memory shared, notice alerts turned on.

### Contact forms

Forms (admissions enquiry, contact, FAQ, alumni, newsletter, visit booking, memory wall) send through [Web3Forms](https://web3forms.com). Create a free access key with the school email and paste it in **Settings in the admin portal → Form delivery**. Without a key, forms fall back to opening the visitor's email app.

## Where things live

- `content/*.json` — all editable content, generated from PanelKit at build time; `lib/content.ts` loads and types it
- `content/pages/*.json` — block-based pages, rendered by `app/[slug]/page.tsx` and `components/site/Blocks.tsx`
- `lib/i18n.ts` — English and Hindi interface text
- `lib/admin/schema.ts` — which fields the admin panel shows for each content file
- `public/sw.js`, `app/manifest.ts` — installable app and offline support
- `content/stories/*.json` — GNS Stories posts (`lib/stories.ts`)
- `app/page.tsx` and `components/home/` — homepage sections (data in `content/home.json`)
- `components/Navbar.tsx`, `components/Footer.tsx` — header, menu (data in `content/menu.json`) and footer
- `app/globals.css` — theme colours, fonts and shared styles
- `public/` — images
