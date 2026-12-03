# Gyan Niketan School, Patna — website

Static Next.js site (`output: "export"`): pure HTML/CSS/JS, no server or database.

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
```

The static site is written to `out/`.

## Deploy to Vercel

1. Push this repository to GitHub.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository.
3. Leave the detected settings as they are (framework **Next.js**; install, build and headers come from `vercel.json`) and click **Deploy**.
4. Optional: under **Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to your live domain (for example `https://gyanniketan.in`) so the sitemap, robots.txt and social previews use it. It defaults to `https://gyanniketan.in`.

Every push to the production branch redeploys automatically; other branches get preview URLs.

## Admin panel (`/admin`)

School staff can edit the site at **https://your-domain/admin** without touching code. Every save is a commit to this GitHub repository, and Vercel redeploys the site, so changes go live in about a minute.

What can be edited: notice board, news & events, academic calendar, admissions (steps, documents, age rules), fees, transport routes, FAQs, results & toppers, gallery albums and YouTube videos, alumni stories, campus-tour map spots, "A day at Gyan Niketan", homepage slides and facts, and site settings (contact details, timings, announcement pop-up, admissions status, form delivery).

### Give someone access

1. They need a GitHub account with write access to this repository (**Settings → Collaborators** on GitHub).
2. They create a **fine-grained personal access token** at <https://github.com/settings/personal-access-tokens/new>:
   - *Repository access*: **Only select repositories** → this repository
   - *Permissions → Repository permissions*: **Contents: Read and write** (optionally **Commit statuses: Read-only**, so the panel can show when a change is live)
   - Choose an expiry date, then click **Generate token**.
3. They open `/admin`, paste the token and sign in. The token is kept only in their browser and sent only to GitHub. Revoke it on GitHub at any time.

By default the panel edits the repository's default branch (the one Vercel deploys to production). Another repository or branch can be chosen under **Repository settings** on the sign-in screen, or set `NEXT_PUBLIC_ADMIN_REPO` (e.g. `owner/name`) in Vercel.

**Pages.** About, Vision, Desk Messages, Student Council, Faculty, Academics, Facilities, Activities, Hostel Life, Careers, Mandatory Disclosure, Privacy Policy and Terms are block-based pages under **Admin → Pages**. Each page has a coloured banner and a list of sections (text with photo, cards, numbers, checklist, message/quote, people, alternating rows, information table, call to action, form, downloadable file) that can be added, edited, reordered or removed. Staff can also create new pages (e.g. `/annual-day-2026`) and tick “Link this page in the footer”. Text fields accept simple formatting: an empty line between paragraphs, `## ` for headings, `- ` for bullets, `**bold**` and `[link text](/page)`.

Uploaded photos are resized in the browser to at most 1600 px WebP and saved to `public/uploads/`; documents such as PDFs (up to 15 MB) are saved there as-is.

### Contact forms

Forms (admissions enquiry, contact, FAQ, alumni, newsletter) send through [Web3Forms](https://web3forms.com). Create a free access key with the school email and paste it in **Admin → Settings → Form delivery**. Without a key, forms fall back to opening the visitor's email app.

## Where things live

- `content/*.json` — all editable content (what the admin panel edits); `lib/content.ts` loads and types it
- `content/pages/*.json` — block-based pages, rendered by `app/[slug]/page.tsx` and `components/site/Blocks.tsx`
- `lib/i18n.ts` — English and Hindi interface text
- `lib/admin/schema.ts` — which fields the admin panel shows for each content file
- `public/sw.js`, `app/manifest.ts` — installable app and offline support
- `app/page.tsx` and `components/home/` — homepage sections
- `components/Navbar.tsx`, `components/Footer.tsx` — header, menu and footer
- `app/globals.css` — theme colours, fonts and shared styles
- `public/` — images
