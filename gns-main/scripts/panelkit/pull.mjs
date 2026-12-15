// Runs before every build: fetches the published content from PanelKit and writes
// it into content/**/*.json in exactly the shape the site already reads, so no
// page code changes. Uploaded images and files are downloaded into
// public/uploads/pk/ and served by this site (fast, and no storage downloads).
//
//   PANELKIT_API_URL=https://… node scripts/panelkit/pull.mjs [--out <dir>]
//
// Without PANELKIT_API_URL it does nothing, so local development keeps using the
// committed content files. With it, any error stops the build: the host then
// keeps the previous version of the site online instead of publishing a broken one.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fromPanelKit } from './mapping.mjs';

const API = (process.env.PANELKIT_API_URL ?? '').replace(/\/+$/, '');
if (!API) {
  console.log('panelkit: PANELKIT_API_URL not set, using the content files in the repo');
  process.exit(0);
}

const outIdx = process.argv.indexOf('--out');
const ROOT = outIdx > 0 ? path.resolve(process.argv[outIdx + 1]) : process.cwd();
const config = JSON.parse(await readFile(new URL('./config.json', import.meta.url), 'utf8'));
const SITE = process.env.PANELKIT_SITE_ID || config.siteId;
const UPLOADS = path.join(ROOT, 'public', 'uploads', 'pk');
const base = `${API}/v1/sites/${encodeURIComponent(SITE)}`;

async function get(url, { allow404 = false } = {}) {
  let last;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { Accept: 'application/json' } });
      if (res.status === 404 && allow404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.json();
    } catch (err) {
      last = err;
      if (String(err.message).includes('HTTP 4')) break; // not worth retrying
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw last;
}

async function listAll(typeId) {
  const rows = [];
  for (let offset = 0; ; offset += 100) {
    const page = await get(`${base}/content/${encodeURIComponent(typeId)}?limit=100&offset=${offset}&sort=order`);
    rows.push(...page.data);
    if (!page.hasMore) return rows;
  }
}

/** Published data without the API's own keys. */
const clean = ({ id, _meta, ...data }) => data;

/* ---------------------------- media files ---------------------------- */

const downloads = new Map(); // remote url -> local url
const URL_RE = /https?:\/\/[^\s"'<>()\]]+/g;

/** Files PanelKit stores for this site: served by the API itself, or from the Firebase Storage bucket. */
function isPanelKitFile(u) {
  if (u.startsWith(`${base}/files/`)) return true;
  try {
    const url = new URL(u);
    const p = decodeURIComponent(url.pathname);
    return /(^|\.)(firebasestorage|storage)\.googleapis\.com$/.test(url.hostname) && p.includes(`tenants/${SITE}/media/`);
  } catch {
    return false;
  }
}

function localNameFor(u) {
  const p = decodeURIComponent(new URL(u).pathname);
  const m = /media\/([^/]+)\/([^/]+)$/.exec(p) ?? /files\/([^/]+)\/([^/]+)$/.exec(p);
  const name = (m ? `${m[1]}-${m[2]}` : createHash('sha1').update(u).digest('hex').slice(0, 16))
    .toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  return name.length > 120 ? name.slice(-120) : name;
}

function collectUrls(value) {
  if (typeof value === 'string') {
    for (const u of value.match(URL_RE) ?? []) if (isPanelKitFile(u)) downloads.set(u, null);
  } else if (Array.isArray(value)) value.forEach(collectUrls);
  else if (value && typeof value === 'object') Object.values(value).forEach(collectUrls);
}

function rewriteUrls(value) {
  if (typeof value === 'string') return value.replace(URL_RE, (u) => downloads.get(u) ?? u);
  if (Array.isArray(value)) return value.map(rewriteUrls);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rewriteUrls(v)]));
  return value;
}

async function downloadAll() {
  if (!downloads.size) return;
  await mkdir(UPLOADS, { recursive: true });
  const queue = [...downloads.keys()];
  let fetched = 0;
  async function worker() {
    for (let u = queue.shift(); u; u = queue.shift()) {
      const name = localNameFor(u);
      const file = path.join(UPLOADS, name);
      if (!existsSync(file)) {
        const res = await fetch(u, { signal: AbortSignal.timeout(60_000) });
        if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${u}`);
        await writeFile(file, Buffer.from(await res.arrayBuffer()));
        fetched++;
      }
      downloads.set(u, `/uploads/pk/${name}`);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  console.log(`panelkit: ${downloads.size} uploaded file(s) (${fetched} downloaded)`);
}

/* ------------------------------- main ------------------------------- */

const types = new Map((await get(`${base}/types`)).data.map((t) => [t.id, t]));
const writes = []; // [absolute path, data]
const folders = []; // [absolute dir, Set of file names to keep]

for (const typeId of Object.keys(config.types)) {
  if (!types.has(typeId)) throw new Error(`Content type "${typeId}" is missing in PanelKit (site ${SITE})`);
}
// Fetch every section at once (keeps builds fast), then process in a fixed order.
const fetched = await Promise.all(Object.entries(config.types).map(async ([typeId, c]) => [
  typeId,
  c,
  c.kind === 'single'
    ? await get(`${base}/single/${encodeURIComponent(typeId)}`, { allow404: true })
    : await listAll(typeId),
]));

for (const [typeId, c, result] of fetched) {
  const type = types.get(typeId);

  if (c.kind === 'single') {
    if (!result) { console.warn(`panelkit: "${typeId}" is not published, keeping ${c.file}`); continue; }
    writes.push([path.join(ROOT, c.file), fromPanelKit(type.fields, clean(result.data))]);
    continue;
  }

  const rows = result;
  if (c.file) {
    const items = rows.map((row) => {
      const data = fromPanelKit(type.fields, clean(row));
      return c.idField ? { [c.idField]: row.id, ...data } : data;
    });
    writes.push([path.join(ROOT, c.file), items]);
    continue;
  }

  // One file per entry, named after its web address.
  const dir = path.join(ROOT, c.dir);
  const keep = new Set();
  for (const row of rows) {
    const data = fromPanelKit(type.fields, clean(row));
    const slug = String(data[c.slugField] ?? '').trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || (c.reserved ?? []).includes(slug) || keep.has(`${slug}.json`)) {
      console.warn(`panelkit: skipping ${typeId} "${data.title ?? row.id}": web address "${slug}" is invalid, reserved or used twice`);
      continue;
    }
    if (!c.keepSlug) delete data[c.slugField];
    keep.add(`${slug}.json`);
    writes.push([path.join(dir, `${slug}.json`), data]);
  }
  folders.push([dir, keep]);
}

writes.forEach(([, data]) => collectUrls(data));
await downloadAll();

for (const [file, data] of writes) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(rewriteUrls(data), null, 2) + '\n');
}
// Pages and stories removed (or unpublished) in PanelKit leave the site too.
for (const [dir, keep] of folders) {
  for (const f of await readdir(dir)) {
    if (f.endsWith('.json') && !keep.has(f)) {
      await rm(path.join(dir, f));
      console.log(`panelkit: removed ${path.relative(ROOT, path.join(dir, f))}`);
    }
  }
}
// Build marker: the PanelKit live editor polls this to know when a new version is online.
await mkdir(path.join(ROOT, 'public'), { recursive: true });
await writeFile(path.join(ROOT, 'public', 'panelkit-build.json'), JSON.stringify({ builtAt: new Date().toISOString() }) + '\n');
console.log(`panelkit: wrote ${writes.length} content file(s) from site ${SITE}`);
