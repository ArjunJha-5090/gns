/** Minimal GitHub REST client used by the admin panel (runs in the browser). */
/** `proxy: true` = signed in with the admin password; requests go through /api/admin/gh with the server's token. */
/** `store: 'db'` = content is kept in the Neon database (photos in Vercel Blob) instead of GitHub. */
export type Repo = { owner: string; repo: string; branch: string; token: string; proxy?: boolean; store?: 'db'; rebuild?: boolean; blob?: boolean };

const API = 'https://api.github.com';

export class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function gh<T>(cfg: Repo, path: string, init: RequestInit = {}): Promise<T> {
  const url = cfg.proxy ? `/api/admin/gh/?p=${encodeURIComponent(path)}` : `${API}${path}`;
  const res = await fetch(url, {
    ...init,
    ...(cfg.proxy ? { credentials: 'same-origin' as const } : {}),
    headers: {
      Accept: 'application/vnd.github+json',
      ...(cfg.proxy ? {} : { Authorization: `Bearer ${cfg.token}` }),
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      msg = (await res.json()).message || msg;
    } catch {}
    throw new GitHubError(res.status, msg);
  }
  return res.json() as Promise<T>;
}

/* ---- database store (Neon), used when cfg.store === 'db' ---- */

async function st<T>(method: 'GET' | 'PUT' | 'DELETE', query: Record<string, string>, body?: unknown): Promise<T> {
  const res = await fetch(`/api/admin/store/?${new URLSearchParams(query)}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    ...(body ? { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } } : {}),
  });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      msg = (await res.json()).message || msg;
    } catch {}
    throw new GitHubError(res.status, msg);
  }
  return res.json() as Promise<T>;
}

/** Version of the content the live website was built from (written by scripts/pull-content.mjs). */
async function liveVersion() {
  try {
    const r = await fetch(`/content-version.json?t=${Date.now()}`, { cache: 'no-store' });
    return r.ok ? Number((await r.json()).version) || 0 : null;
  } catch {
    return null;
  }
}

/** Saved versions of one file, newest first (database store only). */
export function fileHistory(path: string) {
  return st<{ id: string; at: string; deleted: boolean }[]>('GET', { op: 'history', path });
}

export async function fileVersion(path: string, id: string) {
  const r = await st<{ text: string }>('GET', { op: 'version', path, id });
  return JSON.parse(r.text) as unknown;
}

export function toBase64(bytes: Uint8Array) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const fromBase64 = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');

export async function checkAccess(cfg: Repo) {
  if (cfg.store === 'db') {
    const r = await st<{ rebuild: boolean; blob: boolean }>('GET', { op: 'ping' });
    return { defaultBranch: 'live', fullName: 'Website content', canPush: true, rebuild: r.rebuild, blob: r.blob };
  }
  const r = await gh<{ default_branch: string; full_name: string; permissions?: { push?: boolean } }>(cfg, `/repos/${cfg.owner}/${cfg.repo}`);
  return { defaultBranch: r.default_branch, fullName: r.full_name, canPush: !!r.permissions?.push };
}

export async function readJson(cfg: Repo, path: string) {
  if (cfg.store === 'db') {
    const r = await st<{ text: string; sha: string }>('GET', { op: 'read', path });
    return { data: JSON.parse(r.text) as unknown, sha: r.sha };
  }
  const r = await gh<{ content: string; sha: string }>(cfg, `/repos/${cfg.owner}/${cfg.repo}/contents/${enc(path)}?ref=${encodeURIComponent(cfg.branch)}`);
  return { data: JSON.parse(fromBase64(r.content)) as unknown, sha: r.sha };
}

type PutResult = { content: { sha: string; path: string }; commit: { sha: string; html_url: string } };

export async function writeFile(cfg: Repo, path: string, base64: string, message: string, sha?: string) {
  if (cfg.store === 'db') {
    if (!path.endsWith('.json')) throw new GitHubError(400, 'Files are uploaded to photo storage, not saved here.');
    const text = new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
    return st<PutResult>('PUT', {}, { path, text, ...(sha ? { sha } : {}) });
  }
  return gh<PutResult>(cfg, `/repos/${cfg.owner}/${cfg.repo}/contents/${enc(path)}`, {
    method: 'PUT',
    body: JSON.stringify({ message, content: base64, branch: cfg.branch, ...(sha ? { sha } : {}) }),
  });
}

export function writeJson(cfg: Repo, path: string, data: unknown, message: string, sha?: string) {
  const text = JSON.stringify(data, null, 2) + '\n';
  return writeFile(cfg, path, toBase64(new TextEncoder().encode(text)), message, sha);
}

const IMAGE = /\.(webp|png|jpe?g|gif|svg|avif)$/i;

/** Every image under public/ (newest uploads first), for the image picker. */
export async function listImages(cfg: Repo) {
  if (cfg.store === 'db') {
    const [site, uploads] = await Promise.all([
      fetch('/admin-images.json', { cache: 'no-store' }).then((r) => (r.ok ? (r.json() as Promise<string[]>) : [])).catch(() => [] as string[]),
      st<string[]>('GET', { op: 'images' }).catch(() => [] as string[]),
    ]);
    const rank = (p: string) => (/^https:|^\/uploads\//.test(p) ? 0 : p.startsWith('/images/') ? 1 : 2);
    return [...uploads, ...site.filter((p) => !uploads.includes(p))].sort((a, b) => rank(a) - rank(b));
  }
  try {
    const t = await gh<{ tree: { path: string; type: string }[]; truncated: boolean }>(cfg, `/repos/${cfg.owner}/${cfg.repo}/git/trees/${encodeURIComponent(cfg.branch)}?recursive=1`);
    const all = t.tree.filter((it) => it.type === 'blob' && it.path.startsWith('public/') && IMAGE.test(it.path)).map((it) => '/' + it.path.slice('public/'.length));
    const rank = (p: string) => (p.startsWith('/uploads/') ? 0 : p.startsWith('/images/') ? 1 : 2);
    return all.sort((a, b) => rank(a) - rank(b) || (rank(a) === 0 ? b.localeCompare(a) : a.localeCompare(b)));
  } catch {
    // Fallback: a few known folders.
    const out: string[] = [];
    for (const d of ['public/uploads', 'public/images', 'public/images/campus', 'public']) {
      try {
        const items = await gh<{ name: string; path: string; type: string }[]>(cfg, `/repos/${cfg.owner}/${cfg.repo}/contents/${enc(d)}?ref=${encodeURIComponent(cfg.branch)}`);
        for (const it of items) if (it.type === 'file' && IMAGE.test(it.name)) out.push('/' + it.path.replace(/^public\//, ''));
      } catch {}
    }
    return out;
  }
}

/** Combined commit status (Vercel reports deployments here). Null if not readable. */
export async function commitState(cfg: Repo, sha: string): Promise<'pending' | 'success' | 'failure' | 'error' | null> {
  if (cfg.store === 'db') {
    const live = await liveVersion();
    return live === null ? null : live >= Number(sha) ? 'success' : 'pending';
  }
  try {
    const r = await gh<{ state: string; total_count: number }>(cfg, `/repos/${cfg.owner}/${cfg.repo}/commits/${sha}/status`);
    if (!r.total_count) return 'pending';
    return r.state as 'pending' | 'success' | 'failure' | 'error';
  } catch {
    return null;
  }
}

/** Resizes an image in the browser and returns WebP bytes (keeps the repo light). */
export async function compressImage(file: File, max = 1600, quality = 0.82): Promise<{ bytes: Uint8Array; previewUrl: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  const blob: Blob = await new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('Could not process image'))), 'image/webp', quality));
  return { bytes: new Uint8Array(await blob.arrayBuffer()), previewUrl: URL.createObjectURL(blob) };
}

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/\.[a-z0-9]+$/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'image'
  );
}

export function youtubeId(input: string) {
  const s = input.trim();
  const m = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : s;
}

export async function listDir(cfg: Repo, dir: string) {
  if (cfg.store === 'db') return st<{ name: string; path: string; sha: string; type: string }[]>('GET', { op: 'list', path: dir });
  try {
    return await gh<{ name: string; path: string; sha: string; type: string }[]>(cfg, `/repos/${cfg.owner}/${cfg.repo}/contents/${enc(dir)}?ref=${encodeURIComponent(cfg.branch)}`);
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) return [];
    throw e;
  }
}

export async function deleteFile(cfg: Repo, path: string, sha: string, message: string) {
  if (cfg.store === 'db') return st<{ commit: { sha: string; html_url: string } }>('DELETE', {}, { path, sha });
  return gh<{ commit: { sha: string; html_url: string } }>(cfg, `/repos/${cfg.owner}/${cfg.repo}/contents/${enc(path)}`, {
    method: 'DELETE',
    body: JSON.stringify({ message, sha, branch: cfg.branch }),
  });
}

/** Status of a commit plus the deployment link Vercel attaches to it. */
export async function commitDeploy(cfg: Repo, sha: string): Promise<{ state: 'pending' | 'success' | 'failure' | 'error'; url: string } | null> {
  if (cfg.store === 'db') {
    const s = await commitState(cfg, sha);
    return s === null ? null : { state: s, url: '' };
  }
  try {
    const r = await gh<{ state: string; total_count: number; statuses: { state: string; target_url: string | null; context: string }[] }>(cfg, `/repos/${cfg.owner}/${cfg.repo}/commits/${sha}/status`);
    if (!r.total_count) return { state: 'pending', url: '' };
    const v = r.statuses.find((s) => /vercel/i.test(s.context)) ?? r.statuses[0];
    return { state: (v?.state ?? r.state) as 'pending' | 'success' | 'failure' | 'error', url: v?.target_url ?? '' };
  } catch {
    return null;
  }
}

export const PREVIEW_BRANCH = 'admin-preview';

/** Resets the preview branch to the live branch, so a preview shows exactly one pending change. */
export async function resetPreviewBranch(cfg: Repo) {
  if (cfg.store === 'db') throw new GitHubError(400, 'Previews are not available when content is saved in the database.');
  const base = `/repos/${cfg.owner}/${cfg.repo}/git`;
  const head = await gh<{ object: { sha: string } }>(cfg, `${base}/ref/heads/${encodeURIComponent(cfg.branch)}`);
  try {
    await gh(cfg, `${base}/refs/heads/${PREVIEW_BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: head.object.sha, force: true }) });
  } catch (e) {
    if (!(e instanceof GitHubError) || (e.status !== 404 && e.status !== 422)) throw e;
    await gh(cfg, `${base}/refs`, { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${PREVIEW_BRANCH}`, sha: head.object.sha }) });
  }
}
