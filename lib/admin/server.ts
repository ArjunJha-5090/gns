import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { dbEnabled } from './db';

/**
 * Password sign-in for /admin. Staff type one shared password; the server holds the GitHub
 * token (GITHUB_TOKEN) and saves changes on their behalf through /api/admin/gh.
 * Set in Vercel → Project → Settings → Environment Variables:
 *   ADMIN_PASSWORD        the password staff type at /admin
 *   GITHUB_TOKEN          a GitHub token with Contents: Read and write on this repository
 *                         (not needed when DATABASE_URL is set: then content is saved in Neon)
 *   ADMIN_SESSION_SECRET  optional; any long random text (changing it signs everyone out)
 *   ADMIN_REPO            optional; owner/name, defaults to ArjunJha-5090/gns
 */

export const COOKIE = 'gns_admin';
const [OWNER, NAME] = (process.env.ADMIN_REPO?.trim() || process.env.NEXT_PUBLIC_ADMIN_REPO?.trim() || 'ArjunJha-5090/gns').split('/');
export const REPO = { owner: OWNER, repo: NAME };

export function passwordLoginEnabled() {
  return !!(process.env.ADMIN_PASSWORD && (process.env.GITHUB_TOKEN || dbEnabled()));
}

/** Where password sign-in saves: Neon when DATABASE_URL is set, otherwise GitHub. */
export const storeKind = () => (dbEnabled() ? 'db' : 'github');

export async function signedIn() {
  const store = await cookies();
  return validSession(store.get(COOKIE)?.value);
}

function secret() {
  return process.env.ADMIN_SESSION_SECRET || `${process.env.ADMIN_PASSWORD}\u0000${process.env.GITHUB_TOKEN}`;
}

function sign(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

function same(a: string, b: string) {
  const x = createHmac('sha256', 'cmp').update(a).digest();
  const y = createHmac('sha256', 'cmp').update(b).digest();
  return timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  return !!expected && typeof input === 'string' && same(input, expected);
}

export function makeSession(maxAgeSeconds: number) {
  const exp = String(Date.now() + maxAgeSeconds * 1000);
  return `${exp}.${sign(exp)}`;
}

export function validSession(value: string | undefined) {
  if (!value || !passwordLoginEnabled()) return false;
  const [exp, mac] = value.split('.');
  if (!exp || !mac || !same(mac, sign(exp))) return false;
  return Number(exp) > Date.now();
}
