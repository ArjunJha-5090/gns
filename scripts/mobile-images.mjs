// Makes phone-sized copies of every WebP photo in /public before each build:
//   photo.webp -> photo.s.webp (640px wide) and photo.m.webp (1080px wide).
// lib/image-loader.ts sends phones these smaller files. The copies are build output (git-ignored),
// so photos uploaded through /admin get them automatically on the next deploy.
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.join(process.cwd(), 'public');
const SKIP = new Set(['icons', 'docs', 'admin']);
const SIZES = [['s', 640], ['m', 1080]];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) yield* walk(p); }
    else if (/\.webp$/i.test(e.name) && !/\.(s|m)\.webp$/i.test(e.name)) yield p;
  }
}

const mtime = (p) => stat(p).then((s) => s.mtimeMs, () => 0);
let made = 0;
for await (const file of walk(ROOT)) {
  const src = await mtime(file);
  for (const [tag, width] of SIZES) {
    const out = file.replace(/\.webp$/i, `.${tag}.webp`);
    if ((await mtime(out)) >= src) continue;
    await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality: 74 }).toFile(out);
    made++;
  }
}
console.log(`mobile-images: ${made} variant(s) written`);
