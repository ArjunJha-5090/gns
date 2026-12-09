import { Pool, type PoolClient } from 'pg';

/**
 * Content store in Postgres (Neon). Used when DATABASE_URL is set: the admin panel saves here
 * instead of GitHub, and scripts/pull-content.mjs copies it into content/ before each build.
 * Each saved version is kept in site_content_history, so changes can be undone.
 */

export const dbUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
export const dbEnabled = () => !!dbUrl();

let pool: Pool | null = null;
let ready: Promise<void> | null = null;

function db() {
  pool ??= new Pool({ connectionString: dbUrl(), max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 15_000 });
  ready ??= pool
    .query(
      `create table if not exists site_content (path text primary key, data text, version bigint not null, updated_at timestamptz not null default now());
       create table if not exists site_content_history (id bigserial primary key, path text not null, data text, saved_at timestamptz not null default now());
       create index if not exists site_content_history_path on site_content_history (path, id desc);`,
    )
    .then(() => undefined)
    .catch((e) => {
      ready = null;
      throw e;
    });
  return { pool, ready };
}

async function q<T>(fn: (c: Pool) => Promise<T>) {
  const { pool, ready } = db();
  await ready;
  return fn(pool);
}

export class Conflict extends Error {}

/** A saved file: data is null when the file was deleted. Null when it was never saved here. */
export async function getEntry(path: string) {
  const r = await q((p) => p.query<{ data: string | null; version: string }>('select data, version from site_content where path = $1', [path]));
  return r.rows[0] ?? null;
}

export async function listEntries(prefix: string) {
  const r = await q((p) => p.query<{ path: string; deleted: boolean; version: string }>('select path, data is null as deleted, version from site_content where path like $1', [prefix.replace(/[%_]/g, '\\$&') + '%']));
  return r.rows;
}

/**
 * Saves a file (or deletes it with data = null). `expected` is the version the editor loaded
 * ('file' when it came from the website's own files); a different current version means
 * someone else saved in between.
 */
export async function putEntry(path: string, data: string | null, expected: string) {
  return q(async (p) => {
    const c: PoolClient = await p.connect();
    try {
      await c.query('begin');
      const cur = await c.query<{ version: string }>('select version from site_content where path = $1 for update', [path]);
      const current = cur.rows[0]?.version ?? 'file';
      if (current !== expected) throw new Conflict('changed');
      const h = await c.query<{ id: string }>('insert into site_content_history (path, data) values ($1, $2) returning id', [path, data]);
      const version = h.rows[0].id;
      await c.query(
        `insert into site_content (path, data, version, updated_at) values ($1, $2, $3, now())
         on conflict (path) do update set data = excluded.data, version = excluded.version, updated_at = now()`,
        [path, data, version],
      );
      await c.query('commit');
      return version;
    } catch (e) {
      await c.query('rollback').catch(() => {});
      throw e;
    } finally {
      c.release();
    }
  });
}

export async function history(path: string) {
  const r = await q((p) => p.query<{ id: string; saved_at: Date; deleted: boolean }>('select id, saved_at, data is null as deleted from site_content_history where path = $1 order by id desc limit 30', [path]));
  return r.rows.map((x) => ({ id: x.id, at: x.saved_at.toISOString(), deleted: x.deleted }));
}

export async function historyVersion(path: string, id: string) {
  const r = await q((p) => p.query<{ data: string | null }>('select data from site_content_history where path = $1 and id = $2', [path, id]));
  return r.rows[0]?.data ?? null;
}

export async function ping() {
  await q((p) => p.query('select 1'));
}
