/**
 * Runs before `next build`.
 * 1. When DATABASE_URL is set (Neon), copies the content saved through /admin into content/
 *    so the site is built from it. If the database cannot be reached the build stops, so the
 *    live site is never replaced by older content.
 * 2. Writes public/content-version.json (lets /admin see when a change is live) and
 *    public/admin-images.json (the images the admin image picker offers).
 */
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const root = process.cwd();
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const FILE = /^content\/[a-z0-9-]+(\/[a-z0-9-]+)?\.json$/;
let version = 0;

if (url) {
  const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 20_000 });
  await client.connect();
  try {
    const exists = await client.query("select to_regclass('public.site_content') as t");
    if (exists.rows[0].t) {
      const { rows } = await client.query('select path, data, version from site_content order by path');
      let written = 0;
      let removed = 0;
      for (const r of rows) {
        version = Math.max(version, Number(r.version));
        if (!FILE.test(r.path)) continue;
        const file = path.join(root, r.path);
        if (r.data === null) {
          if (fs.existsSync(file)) {
            fs.unlinkSync(file);
            removed++;
          }
          continue;
        }
        JSON.parse(r.data); // never build from broken content
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, r.data.endsWith('\n') ? r.data : r.data + '\n');
        written++;
      }
      console.log(`[content] ${written} file(s) from the database, ${removed} removed, version ${version}`);
    } else {
      console.log('[content] database is empty; using the content files in the repository');
    }
  } finally {
    await client.end();
  }
} else {
  console.log('[content] DATABASE_URL not set; using the content files in the repository');
}

const IMAGE = /\.(webp|png|jpe?g|gif|svg|avif)$/i;
const images = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (IMAGE.test(f.name)) images.push('/' + path.relative(path.join(root, 'public'), p).split(path.sep).join('/'));
  }
})(path.join(root, 'public'));
images.sort();

fs.writeFileSync(path.join(root, 'public/content-version.json'), JSON.stringify({ version }) + '\n');
fs.writeFileSync(path.join(root, 'public/admin-images.json'), JSON.stringify(images) + '\n');
