import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { list } from '@vercel/blob';
import { Conflict, dbEnabled, getEntry, history, historyVersion, listEntries, ping, putEntry } from '@/lib/admin/db';
import { signedIn } from '@/lib/admin/server';

/**
 * Content API for the admin panel when the site's content lives in Neon (DATABASE_URL).
 * Files not yet saved in the database are read from the website's own content/ folder.
 * After each save the site is rebuilt through VERCEL_DEPLOY_HOOK_URL.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FILE = /^content\/[a-z0-9-]+(\/[a-z0-9-]+)?\.json$/;
const DIR = /^content(\/[a-z0-9-]+)?$/;
const json = (o: unknown, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (status: number, message: string) => json({ message }, status);

async function repoFile(p: string) {
  try {
    return await readFile(path.join(process.cwd(), 'content', p.slice('content/'.length)), 'utf8');
  } catch {
    return null;
  }
}

async function guard() {
  if (!dbEnabled()) return fail(404, 'The content database is not set up.');
  if (!(await signedIn())) return fail(401, 'Your admin session has ended. Please sign in again.');
  return null;
}

async function rebuild() {
  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hook) return false;
  try {
    const r = await fetch(hook, { method: 'POST', cache: 'no-store' });
    return r.ok;
  } catch {
    return false;
  }
}

export async function GET(req: Request) {
  const g = await guard();
  if (g) return g;
  const u = new URL(req.url).searchParams;
  const op = u.get('op');
  const p = u.get('path') || '';
  try {
    if (op === 'ping') {
      await ping();
      return json({ ok: true, rebuild: !!process.env.VERCEL_DEPLOY_HOOK_URL, blob: !!process.env.BLOB_READ_WRITE_TOKEN });
    }
    if (op === 'images') {
      if (!process.env.BLOB_READ_WRITE_TOKEN) return json([]);
      const out: { url: string; at: number }[] = [];
      let cursor: string | undefined;
      do {
        const r = await list({ prefix: 'uploads/', cursor, limit: 1000 });
        for (const b of r.blobs) if (/\.(webp|png|jpe?g|gif|svg|avif)$/i.test(b.pathname)) out.push({ url: b.url, at: new Date(b.uploadedAt).getTime() });
        cursor = r.hasMore ? r.cursor : undefined;
      } while (cursor && out.length < 5000);
      return json(out.sort((a, b) => b.at - a.at).map((x) => x.url));
    }
    if (op === 'read') {
      if (!FILE.test(p)) return fail(400, 'Bad file name.');
      const e = await getEntry(p);
      if (e) return e.data === null ? fail(404, 'Not Found') : json({ text: e.data, sha: e.version });
      const text = await repoFile(p);
      return text === null ? fail(404, 'Not Found') : json({ text, sha: 'file' });
    }
    if (op === 'list') {
      if (!DIR.test(p)) return fail(400, 'Bad folder name.');
      const files = new Map<string, string>();
      try {
        for (const f of await readdir(path.join(process.cwd(), 'content', p.slice('content'.length)))) if (f.endsWith('.json')) files.set(`${p}/${f}`, 'file');
      } catch {}
      for (const e of await listEntries(p + '/')) {
        if (e.path.slice(p.length + 1).includes('/')) continue;
        if (e.deleted) files.delete(e.path);
        else files.set(e.path, e.version);
      }
      return json([...files].map(([fp, sha]) => ({ name: fp.slice(p.length + 1), path: fp, sha, type: 'file' })));
    }
    if (op === 'history') {
      if (!FILE.test(p)) return fail(400, 'Bad file name.');
      return json(await history(p));
    }
    if (op === 'version') {
      if (!FILE.test(p)) return fail(400, 'Bad file name.');
      const text = await historyVersion(p, u.get('id') || '0');
      return text === null ? fail(404, 'Not Found') : json({ text });
    }
    return fail(400, 'Unknown request.');
  } catch (e) {
    console.error('admin store', e);
    return fail(503, 'Could not reach the content database. Try again in a moment.');
  }
}

/** Save a file: { path, text, sha }. Without sha the file must not exist yet. */
export async function PUT(req: Request) {
  const g = await guard();
  if (g) return g;
  const b = (await req.json().catch(() => ({}))) as { path?: string; text?: string; sha?: string };
  if (!b.path || !FILE.test(b.path)) return fail(400, 'Bad file name.');
  if (typeof b.text !== 'string' || b.text.length > 2_000_000) return fail(400, 'Bad content.');
  try {
    JSON.parse(b.text);
  } catch {
    return fail(400, 'The content is not valid JSON.');
  }
  return save(b.path, b.text, b.sha);
}

/** Delete a page or story: { path, sha }. */
export async function DELETE(req: Request) {
  const g = await guard();
  if (g) return g;
  const b = (await req.json().catch(() => ({}))) as { path?: string; sha?: string };
  if (!b.path || !/^content\/(pages|stories)\/[a-z0-9-]+\.json$/.test(b.path)) return fail(400, 'Only pages and stories can be deleted.');
  if (!b.sha) return fail(400, 'Missing version.');
  return save(b.path, null, b.sha);
}

async function save(p: string, text: string | null, sha: string | undefined) {
  try {
    let expected = sha;
    if (!expected) {
      // Creating a new file: refuse if it already exists (a deleted one may be re-created).
      const e = await getEntry(p);
      if (e ? e.data !== null : (await repoFile(p)) !== null) return fail(409, 'A file with this name already exists.');
      expected = e ? e.version : 'file';
    }
    const version = await putEntry(p, text, expected);
    const rebuilt = await rebuild();
    return json({ content: { sha: version, path: p }, commit: { sha: version, html_url: '' }, rebuilt });
  } catch (e) {
    if (e instanceof Conflict) return fail(409, 'Someone else changed this since you opened it.');
    console.error('admin store save', e);
    return fail(503, 'Could not save to the content database. Try again in a moment.');
  }
}
