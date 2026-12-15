import { cookies } from 'next/headers';
import { COOKIE, REPO, validSession } from '@/lib/admin/server';
import { PREVIEW_BRANCH } from '@/lib/admin/github';

/**
 * Forwards the admin panel's GitHub requests using the server's GITHUB_TOKEN, so staff never
 * handle a GitHub token. Only this website's repository and only the calls the panel makes
 * are allowed. The GitHub path is passed as ?p=/repos/owner/name/...
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function allowed(method: string, p: string) {
  const base = `/repos/${REPO.owner}/${REPO.repo}`;
  if (p.includes('..') || p.includes('\\') || p.includes('#')) return false;
  const path = p.split('?')[0];
  if (path === base) return method === 'GET';
  if (!path.startsWith(base + '/')) return false;
  const rest = path.slice(base.length + 1);
  switch (method) {
    case 'GET':
      return /^(contents(\/|$)|git\/ref\/heads\/|git\/trees\/|commits\/[0-9a-f]{7,40}\/status$)/.test(rest);
    case 'PUT':
    case 'DELETE':
      return rest.startsWith('contents/');
    case 'PATCH':
      return rest === `git/refs/heads/${PREVIEW_BRANCH}`;
    case 'POST':
      return rest === 'git/refs';
    default:
      return false;
  }
}

async function forward(req: Request) {
  const store = await cookies();
  if (!validSession(store.get(COOKIE)?.value)) {
    return Response.json({ message: 'Your admin session has ended. Please sign in again.' }, { status: 401 });
  }
  const p = new URL(req.url).searchParams.get('p') || '';
  if (!p.startsWith('/') || !allowed(req.method, p)) {
    return Response.json({ message: 'This action is not allowed from the admin panel.' }, { status: 403 });
  }
  if (req.method === 'POST') {
    // Only creating the preview branch is allowed.
    const body = await req.clone().json().catch(() => null);
    if (body?.ref !== `refs/heads/${PREVIEW_BRANCH}`) return Response.json({ message: 'This action is not allowed from the admin panel.' }, { status: 403 });
  }
  const body = req.method === 'GET' ? undefined : await req.text();
  const api = process.env.GITHUB_API_URL?.replace(/\/$/, '') || 'https://api.github.com';
  const res = await fetch(`${api}${p}`, {
    method: req.method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'gns-admin',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body,
    cache: 'no-store',
  });
  return new Response(await res.text(), {
    status: res.status,
    headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' },
  });
}

export { forward as GET, forward as PUT, forward as DELETE, forward as PATCH, forward as POST };
