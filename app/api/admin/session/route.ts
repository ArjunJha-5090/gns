import { cookies } from 'next/headers';
import { checkPassword, COOKIE, makeSession, passwordLoginEnabled, REPO, storeKind, validSession } from '@/lib/admin/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 10;
const fails = new Map<string, { n: number; at: number }>();

function ip(req: Request) {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
}

/** Is password sign-in set up, and is this browser signed in? */
export async function GET() {
  const store = await cookies();
  return Response.json(
    {
      enabled: passwordLoginEnabled(),
      signedIn: validSession(store.get(COOKIE)?.value),
      owner: REPO.owner,
      repo: REPO.repo,
      store: storeKind(),
      blob: !!process.env.BLOB_READ_WRITE_TOKEN,
      rebuild: !!process.env.VERCEL_DEPLOY_HOOK_URL,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

/** Sign in with the shared admin password. */
export async function POST(req: Request) {
  if (!passwordLoginEnabled()) return Response.json({ error: 'Password sign-in is not set up on this website.' }, { status: 404 });
  const key = ip(req);
  const f = fails.get(key);
  if (f && Date.now() - f.at < WINDOW_MS && f.n >= MAX_FAILS) {
    return Response.json({ error: 'Too many wrong attempts. Try again in 15 minutes.' }, { status: 429 });
  }
  let body: { password?: unknown; remember?: unknown } = {};
  try {
    body = await req.json();
  } catch {}
  if (!checkPassword(String(body.password ?? ''))) {
    const prev = f && Date.now() - f.at < WINDOW_MS ? f.n : 0;
    fails.set(key, { n: prev + 1, at: Date.now() });
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: 'Wrong password.' }, { status: 401 });
  }
  fails.delete(key);
  const remember = body.remember === true;
  const maxAge = remember ? 30 * 24 * 3600 : 12 * 3600;
  const store = await cookies();
  store.set(COOKIE, makeSession(maxAge), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/admin',
    ...(remember ? { maxAge } : {}),
  });
  return Response.json({ ok: true, owner: REPO.owner, repo: REPO.repo, store: storeKind() });
}

/** Sign out. */
export async function DELETE() {
  const store = await cookies();
  store.set(COOKIE, '', { httpOnly: true, sameSite: 'strict', path: '/api/admin', maxAge: 0 });
  return Response.json({ ok: true });
}
