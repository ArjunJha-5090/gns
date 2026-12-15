<p align="center"><img src="gns-main/public/icon-192.png" width="72" height="72" alt=""></p>
<h1 align="center">Gyan Niketan School — website and admin</h1>
<p align="center">The school's public website, plus the admin portal staff use to edit it.<br>Built by <a href="https://github.com/shubhkashyap06">Shubh Kashyap</a>.</p>

| | Address |
| --- | --- |
| Website | https://www.gyanniketan.in (until the domain is moved: https://gyan-niketan-school-eight.vercel.app) |
| Admin portal | `/gyanadmin` on the website, e.g. https://www.gyanniketan.in/gyanadmin |
| Content API | https://gyan-niketan-api-delta.vercel.app (`/health` returns `{"ok":true}`) |

**Hosting this on your own Vercel account?** Follow [HOSTING.md](HOSTING.md) step by step.

## How it fits together

```
 Staff ──► /gyanadmin (admin portal) ──► Content API ──► Firestore + Cloud Storage
                                             │
                          Publish ──► deploy hook ──► Vercel rebuilds the website (~1 min)
                                                         │
 Visitors ◄── www.gyanniketan.in (static Next.js) ◄──────┘  content is pulled in at build time
```

- **Website** (`gns-main/`): Next.js. Every page is pre-rendered to static HTML, so it is fast and cheap to host. At build time `scripts/panelkit/pull.mjs` fetches the published content from the API and downloads uploaded images into the site.
- **Admin portal** (`dashboard/`): a React app on Firebase Hosting. The website serves it at `/gyanadmin` (a rewrite in `gns-main/next.config.ts`), so staff never leave the school's address.
- **Content API** (`api/`): Express on Vercel. It checks who is signed in and what they may do, stores drafts and published content in Firestore, and hands out upload links for Cloud Storage.

Everything is built on [PanelKit](PANELKIT.md), a headless CMS by the same author. `embed/` and `sdk/` are PanelKit's other ways to connect a website; this site doesn't need them.

## Editing the website (for staff)

1. Open `/gyanadmin` and sign in with your school account.
2. Pick a page in the sidebar, or open **Live site** and click anything on the real page to edit it.
3. Changes are saved as a **draft**: visitors don't see them yet.
4. Press **Publish**. The live editor shows *Updating your website* with a timer. About a minute later it reloads the preview and says *Your website is updated*.

- **Images:** upload them in any image field or in **Media**. They are stored in Cloud Storage and copied into the site on the next build, with phone-sized versions made automatically.
- **History:** every publish is recorded. **Activity** shows who changed what, and older versions can be restored from an item's history.
- **Team:** owners add staff under **Team** by email (role *editor* or *owner*). Public sign-up is switched off, so an invite is the only way to get an account.
- **If a change doesn't appear:** wait two minutes and reload. If it still hasn't appeared, an owner can press **Update website now** in **Settings**.

## Repository layout

| Folder | What it is |
| --- | --- |
| `gns-main/` | The school website (Next.js 16). See [gns-main/README.md](gns-main/README.md) for Gyanis AI, forms, notice alerts and the page structure. |
| `dashboard/` | The admin portal (React + Vite). |
| `api/` | The content API (Express + TypeScript, Vercel function in `api/api/index.ts`). |
| `firebase/` | Firestore and Storage security rules, indexes and the Hosting config for the admin portal. |
| `embed/`, `sdk/`, `examples/` | PanelKit's script-tag embed, JavaScript SDK and examples (not used by this site). |
| `scripts/` | The local demo for PanelKit (`npm run demo`). |

## Hosting

| Piece | Where | Notes |
| --- | --- | --- |
| Website | Vercel project, root directory `gns-main` | Builds on every push to `main` and when the deploy hook is called. |
| Content API | Vercel project, root directory `api` | Builds on every push to `main`. |
| Admin portal | Firebase Hosting, project **gnsp-bc1d4** | Deployed by hand (see below). |
| Data, files, sign-in | Firebase project **gnsp-bc1d4** (Blaze plan) | Firestore, Cloud Storage (`gnsp-bc1d4.firebasestorage.app`) and Authentication (email and password). |

### Environment variables

Values live in Vercel (**Project → Settings → Environment Variables**) and in local git-ignored `.env` files. Never commit them.

**API project**:
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET`: from a Firebase service-account key.
- `MEDIA_STORAGE=cloud-storage`, `MAX_STORAGE_MB`, `MAX_UPLOAD_MB`.
- `DASHBOARD_URL`, `DASHBOARD_ORIGINS`: the addresses the admin portal is opened from.
- `ALLOW_SELF_SERVE_SITES=false`, `PUBLIC_CACHE_SECONDS`.

[api/.env.example](api/.env.example) explains each one.

**Website project**:
- `PANELKIT_API_URL` and `PANELKIT_SITE_ID=gyan-niketan` (required).
- Optional: `NEXT_PUBLIC_SITE_URL`, `ANTHROPIC_API_KEY` (Gyanis AI; set a spend limit first), `GYANIS_MODEL`.

**Admin portal build** (`dashboard/.env.production`, git-ignored):
- The Firebase web config: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`.
- `VITE_API_URL`, `VITE_BASE_PATH=gyanadmin`, and `VITE_DEVELOPER_TOOLS=false`, which hides PanelKit's developer pages.

See [dashboard/.env.example](dashboard/.env.example).

The deploy hook URL is not an environment variable. It is stored server-side in Firestore (`siteSecrets/gyan-niketan`), where no browser can read it, and owners can replace it in **Settings**.

## Development

Needs Node 20+.

```bash
npm install                 # api, dashboard, embed, sdk (npm workspaces)
npm run typecheck
npm test                    # API and embed tests
npm run dev:api             # API on http://localhost:4000 (needs api/.env)
npm run dev:dashboard       # admin portal on http://localhost:5173

cd gns-main && npm install
npm run dev                 # website on http://localhost:3000
```

The website pulls content from `PANELKIT_API_URL` on every build. Set `PANELKIT_API_URL` and `PANELKIT_SITE_ID` to build it locally. With the variables unset, the pull step keeps the content already committed in `gns-main/content/`.

## Deploying

**Website and API:** push to `main`. Both Vercel projects build automatically (the website takes about a minute).

**Admin portal:** build it and deploy to Firebase Hosting:

```bash
npm run build -w dashboard                  # reads dashboard/.env.production
rm -rf firebase/dist && cp -r dashboard/dist firebase/dist
cd firebase && firebase deploy --only hosting --project gnsp-bc1d4
```

After an update, staff may need one hard refresh (Ctrl+Shift+R).

**Security rules and indexes:** these change rarely. Review the diff first, then run:

```bash
cd firebase && firebase deploy --only firestore,storage --project gnsp-bc1d4
```

**Storage CORS** (which sites may upload files) is in `gns-main/scripts/panelkit/storage-cors.json`. If the website gets a new address, add it there and apply it:

```bash
gcloud storage buckets update gs://gnsp-bc1d4.firebasestorage.app --cors-file=gns-main/scripts/panelkit/storage-cors.json
```

If the website moves to a new address, also add it in three other places:
- Firebase **Authentication → Settings → Authorized domains**.
- The API's `DASHBOARD_ORIGINS`.
- The site's allowed websites in Firestore (`tenants/gyan-niketan.allowedOrigins`).

## Security

- **Server-side changes only.** Every change goes through the API, which verifies the Firebase sign-in on each request and checks the user's role for this site. The Firestore and Storage rules refuse all writes from browsers.
- **Public data.** Only published content and uploaded media are public. Drafts, team members, history and the deploy hook are not.
- **Uploads.** Uploads use short-lived signed links, a 10 MB size limit and an allowlist of file types (no SVG or HTML). The API checks each file again after upload.
- **Rich text and links.** Rich text is sanitised, and links may only be `http(s)`, `mailto` or `tel`.
- **Accounts.** Public sign-up is disabled in Firebase Authentication. Staff accounts are created only by invitation.
- **Secrets stay out of git.** Keys come from environment variables. `.env*`, service-account keys and Google key downloads (`gnsp-bc1d4-*.json`) are git-ignored.
- **Headers.** The website sends `nosniff`, `SAMEORIGIN` framing, HSTS and a strict referrer policy. The admin portal has a strict Content Security Policy and is marked `noindex`.

To report a security problem, contact the repository owner privately instead of opening a public issue.

## Credits

Website, admin portal and PanelKit designed and built by **[Shubh Kashyap](https://github.com/shubhkashyap06)** for Gyan Niketan School, Patna.
