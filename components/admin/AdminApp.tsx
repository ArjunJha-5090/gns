'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, Bell, Braces, CalendarDays, CheckCircle2, ExternalLink, GraduationCap, HelpCircle, Home, Image as ImageIcon,
  FilePlus2, FileText, KeyRound, LayoutDashboard, Loader2, LogOut, Map, Menu, Megaphone, Newspaper, RotateCcw, Save, Settings, Sun, Trophy, Users, Wallet, Bus, X,
  Eye, Languages, PenSquare, Cake, Star, CalendarCheck2, ListTree, HeartPulse, Circle, History,
} from 'lucide-react';
import { newPage, newStory, pageFields, reservedSlugs, sections, storyFields, validate, type Field, type Section } from '@/lib/admin/schema';
import { checkAccess, commitDeploy, commitState, compressImage, deleteFile, fileHistory, fileVersion, GitHubError, listDir, listImages, PREVIEW_BRANCH, readJson, resetPreviewBranch, slugify, toBase64, writeFile, writeJson, type Repo } from '@/lib/admin/github';
import { upload as blobUpload } from '@vercel/blob/client';
import { FieldsEditor, ListEditor, MediaContext, inputCls, type Media } from './Fields';

type Obj = Record<string, unknown>;
const STORE = 'gns-admin';
const DEFAULT_REPO = process.env.NEXT_PUBLIC_ADMIN_REPO || 'ArjunJha-5090/gns';

const icons: Record<string, typeof Home> = {
  notices: Bell, events: Newspaper, calendar: CalendarDays, admissions: GraduationCap, fees: Wallet, transport: Bus, faqs: HelpCircle,
  results: Trophy, gallery: ImageIcon, alumni: Users, campus: Map, dayinlife: Sun, home: Home, settings: Settings,
  menu: ListTree, timeline: Cake, reviews: Star, visit: CalendarCheck2,
};

type Deploy = { sha: string; url: string; section: string; at: number; state: 'pending' | 'success' | 'failure' | 'error' | 'unknown' };

/* ---------------------------------------------------------------- login */

type ServerLogin = { enabled: boolean; signedIn: boolean; owner: string; repo: string; store?: 'db' | 'github'; blob?: boolean; rebuild?: boolean };

async function serverLogin(): Promise<ServerLogin | null> {
  try {
    const r = await fetch('/api/admin/session/', { cache: 'no-store' });
    return r.ok ? ((await r.json()) as ServerLogin) : null;
  } catch {
    return null;
  }
}

function Login({ onLogin }: { onLogin: (cfg: Repo, remember: boolean) => void }) {
  const [server, setServer] = useState<ServerLogin | null | undefined>(undefined);
  const [password, setPassword] = useState('');
  const [repo, setRepo] = useState(DEFAULT_REPO);
  const [branch, setBranch] = useState('');
  const [token, setToken] = useState('');
  const [useToken, setUseToken] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    serverLogin().then(setServer);
  }, []);

  const passwordMode = !!server?.enabled && !useToken;

  async function finish(cfg: Repo) {
    const info = await checkAccess(cfg);
    if (!info.canPush) {
      throw new Error(
        cfg.proxy
          ? 'The website’s GitHub token can read the repository but cannot save changes. In Vercel, replace GITHUB_TOKEN with a token that has “Contents: Read and write” on this repository.'
          : 'This token can read the repository but cannot save changes. Give it “Contents: Read and write” access.',
      );
    }
    const extra = 'rebuild' in info ? { rebuild: info.rebuild, blob: info.blob } : {};
    onLogin({ ...cfg, ...extra, branch: cfg.branch || info.defaultBranch }, remember);
  }

  async function submitPassword() {
    const r = await fetch('/api/admin/session/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, remember }),
    });
    const j = (await r.json().catch(() => ({}))) as { error?: string; owner?: string; repo?: string; store?: string };
    if (!r.ok) throw new Error(j.error || 'Could not sign in.');
    try {
      await finish(
        j.store === 'db'
          ? { owner: j.owner!, repo: j.repo!, branch: '', token: '', store: 'db' }
          : { owner: j.owner!, repo: j.repo!, branch: '', token: '', proxy: true },
      );
    } catch (e) {
      await fetch('/api/admin/session/', { method: 'DELETE' }).catch(() => {});
      if (j.store === 'db' && e instanceof GitHubError) throw new Error(`Your password is right, but the content database could not be reached: ${e.message}`);
      if (e instanceof GitHubError && (e.status === 401 || e.status === 404 || e.status === 403)) {
        throw new Error('Your password is right, but the website’s GitHub token (GITHUB_TOKEN in Vercel) was not accepted by GitHub or cannot see this repository. Ask whoever manages the website to replace it.');
      }
      throw e;
    }
  }

  async function submitToken() {
    const [owner, name] = repo.trim().replace(/^https:\/\/github\.com\//, '').split('/');
    if (!owner || !name) throw new Error('Enter the repository as owner/name.');
    try {
      await finish({ owner, repo: name, branch: branch.trim(), token: token.trim() });
    } catch (e) {
      if (e instanceof GitHubError && e.status === 401) throw new Error('That token was not accepted. Check it and try again.');
      if (e instanceof GitHubError && e.status === 404) throw new Error('Repository not found, or the token has no access to it.');
      if (e instanceof GitHubError && e.status === 403) throw new Error('GitHub refused this token for this repository. A fine-grained token must be created with the repository owner as “Resource owner”; otherwise use a classic token with the “repo” box ticked.');
      throw e;
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await (passwordMode ? submitPassword() : submitToken());
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (server === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-[#003a85] to-blue">
        <Loader2 className="animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-[#003a85] to-blue p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="h-14 w-14" />
        <h1 className="mt-5 text-2xl font-semibold text-slate-900">Website admin</h1>
        <p className="mt-1 text-[14px] text-slate-500">Sign in to edit notices, events, admissions, gallery and more.</p>
        <div className="mt-7 space-y-4">
          {passwordMode ? (
            <div>
              <label htmlFor="pw" className="mb-1.5 block text-[13px] font-semibold text-slate-700">Admin password</label>
              <input id="pw" type="password" required autoFocus autoComplete="current-password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="tok" className="mb-1.5 block text-[13px] font-semibold text-slate-700">GitHub access token</label>
                <input id="tok" type="password" required autoComplete="off" className={inputCls} value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_… or ghp_…" />
                <p className="mt-1.5 text-[12px] text-slate-500">
                  <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer" className="font-semibold text-blue hover:underline">Create a fine-grained token</a>{' '}
                  for this repository with <b>Contents: Read and write</b>.
                </p>
                {!server?.enabled && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-2.5 text-[12px] text-amber-800">
                    Tip: set <b>ADMIN_PASSWORD</b> and <b>GITHUB_TOKEN</b> in Vercel to let staff sign in with a password instead (see README).
                  </p>
                )}
              </div>
              <details className="rounded-lg bg-slate-50 p-3 text-[13px]">
                <summary className="cursor-pointer font-semibold text-slate-600">Repository settings</summary>
                <div className="mt-3 space-y-3">
                  <div>
                    <label htmlFor="repo" className="mb-1 block text-[12px] font-semibold text-slate-600">Repository (owner/name)</label>
                    <input id="repo" className={inputCls} value={repo} onChange={(e) => setRepo(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="br" className="mb-1 block text-[12px] font-semibold text-slate-600">Branch (empty = the live/default branch)</label>
                    <input id="br" className={inputCls} value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="main" />
                  </div>
                </div>
              </details>
            </>
          )}
          <label className="flex items-center gap-2 text-[14px] text-slate-600">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Keep me signed in on this device
          </label>
          {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-[14px] text-red-700">{err}</p>}
          <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy py-3 font-semibold text-white hover:bg-blue disabled:opacity-60">
            {busy ? <Loader2 size={18} className="animate-spin" /> : <KeyRound size={18} />} {busy ? 'Checking…' : 'Sign in'}
          </button>
          {server?.enabled && server.store !== 'db' && (
            <button type="button" onClick={() => { setUseToken(!useToken); setErr(''); }} className="w-full text-center text-[13px] font-semibold text-blue hover:underline">
              {useToken ? 'Sign in with the admin password' : 'Sign in with a GitHub token instead'}
            </button>
          )}
        </div>
        <p className="mt-6 text-[12px] leading-relaxed text-slate-400">
          {passwordMode
            ? 'Changes go live about a minute after you publish.'
            : 'The token stays in this browser and is sent only to GitHub. Changes go live about a minute after you publish.'}
        </p>
      </form>
    </div>
  );
}

/* --------------------------------------------------------------- editor */

function Editor({ cfg, section, onPublished, setDirty }: { cfg: Repo; section: Section; onPublished: (d: Deploy) => void; setDirty: (d: boolean) => void }) {
  const [orig, setOrig] = useState<string>('');
  const [data, setData] = useState<unknown>(null);
  const [sha, setSha] = useState<string>('');
  const [state, setState] = useState<'loading' | 'ready' | 'saving' | 'error'>('loading');
  const [msg, setMsg] = useState('');
  const [raw, setRaw] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ state: 'building' | 'ready' | 'failed'; url: string } | null>(null);
  const [versions, setVersions] = useState<{ id: string; at: string; deleted: boolean }[] | null>(null);

  async function toggleVersions() {
    if (versions) return setVersions(null);
    try {
      setVersions(await fileHistory(section.file));
    } catch (e) {
      setMsg(`Could not load earlier versions: ${(e as Error).message}`);
    }
  }

  async function restore(id: string) {
    try {
      const v = await fileVersion(section.file, id);
      setRaw(null);
      setData(v);
      setVersions(null);
      setMsg('');
    } catch (e) {
      setMsg(`Could not load that version: ${(e as Error).message}`);
    }
  }

  const [nonce, setNonce] = useState(0);
  const load = useCallback(() => {
    setState('loading');
    setMsg('');
    setRaw(null);
    setNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let live = true;
    readJson(cfg, section.file)
      .then((r) => {
        if (!live) return;
        setData(r.data);
        setOrig(JSON.stringify(r.data));
        setSha(r.sha);
        setState('ready');
      })
      .catch((e: Error) => {
        if (!live) return;
        setMsg(e.message);
        setState('error');
      });
    return () => {
      live = false;
    };
  }, [cfg, section.file, nonce]);

  const dirty = state !== 'loading' && data !== null && JSON.stringify(data) !== orig;
  useEffect(() => setDirty(dirty), [dirty, setDirty]);

  const errors = useMemo(() => {
    if (data === null) return [];
    if (section.root.type === 'list') return (Array.isArray(data) ? data : []).flatMap((it, i) => validate(section.root.fields, it, `#${i + 1}`));
    return validate(section.root.fields, data);
  }, [data, section]);

  /** Commits the change to a separate preview branch; Vercel builds a private preview of the whole site. */
  async function previewChanges() {
    if (errors.length) return setMsg('Please fill in the required fields first.');
    let payload = data;
    if (raw !== null) {
      try {
        payload = JSON.parse(raw);
      } catch (e) {
        return setMsg(`The JSON has a mistake: ${(e as Error).message}`);
      }
    }
    setMsg('');
    setPreview({ state: 'building', url: '' });
    try {
      await resetPreviewBranch(cfg);
      const pcfg = { ...cfg, branch: PREVIEW_BRANCH };
      const r = await writeJson(pcfg, section.file, payload, `Preview ${section.title.toLowerCase()} via admin panel`, sha || undefined);
      const started = Date.now();
      const poll = async () => {
        const d = await commitDeploy(cfg, r.commit.sha);
        if (d && d.state === 'success' && d.url) return setPreview({ state: 'ready', url: d.url });
        if (d && (d.state === 'failure' || d.state === 'error')) return setPreview({ state: 'failed', url: d.url });
        if (Date.now() - started > 8 * 60_000) return setPreview({ state: 'failed', url: '' });
        setTimeout(poll, 6000);
      };
      setTimeout(poll, 6000);
    } catch (e) {
      setPreview(null);
      setMsg(`Could not create a preview: ${(e as Error).message}`);
    }
  }

  async function publish() {
    let payload = data;
    if (raw !== null) {
      try {
        payload = JSON.parse(raw);
      } catch (e) {
        setMsg(`The JSON has a mistake: ${(e as Error).message}`);
        return;
      }
    }
    if (errors.length) {
      setMsg('Please fill in the required fields first.');
      return;
    }
    setState('saving');
    setMsg('');
    try {
      const r = await writeJson(cfg, section.file, payload, `Update ${section.title.toLowerCase()} via admin panel`, sha);
      setSha(r.content.sha);
      setData(payload);
      setOrig(JSON.stringify(payload));
      setRaw(null);
      setState('ready');
      onPublished({ sha: r.commit.sha, url: r.commit.html_url, section: section.title, at: Date.now(), state: 'pending' });
    } catch (e) {
      setState('ready');
      setMsg(
        e instanceof GitHubError && e.status === 409
          ? 'Someone else changed this page since you opened it. Click “Discard” to load the latest version, then make your change again.'
          : e instanceof GitHubError && e.status === 403 && cfg.proxy
            ? `Could not publish: ${e.message} If this keeps happening, the website’s GITHUB_TOKEN in Vercel needs “Contents: Read and write”.`
          : e instanceof GitHubError && e.status === 403
            ? 'Could not publish: your GitHub token can read the website but not save changes. On GitHub, edit the token and set Repository permissions → Contents to “Read and write”, with this repository selected. If the token was made on a different GitHub account than the repository owner’s, use a classic token with the “repo” box ticked instead (see README → Give someone access).'
            : `Could not publish: ${(e as Error).message}`,
      );
    }
  }

  const Icon = icons[section.id] ?? LayoutDashboard;

  return (
    <div className="pb-32">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue/10 text-blue">
            <Icon size={24} />
          </span>
          <div>
            <h1 className="text-[1.7rem] font-semibold leading-tight text-slate-900">{section.title}</h1>
            <p className="mt-1 text-[14px] text-slate-500">{section.description}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {section.root.type === 'object' && section.root.fields.some((f) => f.key === 'hi' && f.type === 'object') && state === 'ready' && (
            <button
              type="button"
              onClick={() => {
                const d = data as Obj;
                const has = Array.isArray((d.hi as Obj | undefined)?.blocks) && ((d.hi as Obj).blocks as unknown[]).length > 0;
                if (has && !confirm('Replace the current Hindi version with a copy of the English page?')) return;
                const hero = (d.hero ?? {}) as Obj;
                setData({ ...d, hi: { title: d.title, eyebrow: hero.eyebrow ?? '', intro: hero.intro ?? '', blocks: JSON.parse(JSON.stringify(d.blocks ?? [])) } });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-[13px] font-semibold text-slate-700 hover:bg-white"
              title="Start the Hindi version from a copy of the English page, then translate it"
            >
              <Languages size={14} /> Copy English into Hindi
            </button>
          )}
          <a href={section.preview} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-[13px] font-semibold text-slate-700 hover:bg-white">
            <ExternalLink size={14} /> View page
          </a>
          {cfg.store === 'db' && (
            <button
              type="button"
              onClick={toggleVersions}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[13px] font-semibold ${versions ? 'border-navy bg-navy text-white' : 'border-slate-300 text-slate-700 hover:bg-white'}`}
              title="See and restore earlier versions"
            >
              <History size={14} /> Versions
            </button>
          )}
          <button
            type="button"
            onClick={() => setRaw(raw === null ? JSON.stringify(data, null, 2) : null)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[13px] font-semibold ${raw !== null ? 'border-navy bg-navy text-white' : 'border-slate-300 text-slate-700 hover:bg-white'}`}
            title="Advanced: edit the raw data"
          >
            <Braces size={14} /> JSON
          </button>
        </div>
      </header>

      {versions && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[14px] font-semibold text-slate-800">Earlier versions</p>
          <p className="mt-0.5 text-[13px] text-slate-500">Load one into the editor, check it, then press Publish to put it back on the website.</p>
          {versions.length === 0 ? (
            <p className="mt-3 text-[13px] text-slate-500">No saved versions yet. The first one is kept when you publish.</p>
          ) : (
            <ul className="mt-3 max-h-72 divide-y divide-slate-100 overflow-auto">
              {versions.map((v, i) => (
                <li key={v.id} className="flex items-center gap-3 py-2 text-[14px]">
                  <span className="flex-1 text-slate-700">
                    {new Date(v.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    {i === 0 && <span className="ml-2 rounded bg-green/10 px-1.5 py-0.5 text-[11px] font-semibold text-green">current</span>}
                    {v.deleted && <span className="ml-2 text-[12px] text-slate-400">(deleted)</span>}
                  </span>
                  {i > 0 && !v.deleted && (
                    <button type="button" onClick={() => restore(v.id)} className="rounded-md border border-slate-300 px-3 py-1 text-[13px] font-semibold text-slate-700 hover:bg-slate-50">
                      Load
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {state === 'loading' && (
        <div className="flex items-center gap-3 rounded-xl bg-white p-8 text-slate-500">
          <Loader2 className="animate-spin" /> Loading…
        </div>
      )}
      {state === 'error' && (
        <div className="rounded-xl bg-red-50 p-6 text-red-700">
          <p className="font-semibold">Could not load {section.file}</p>
          <p className="mt-1 text-[14px]">{msg}</p>
          <button onClick={load} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-[13px] font-semibold text-white">Try again</button>
        </div>
      )}

      {(state === 'ready' || state === 'saving') && data !== null && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {raw !== null ? (
            <textarea aria-label="Raw JSON" spellCheck={false} className={`${inputCls} min-h-[60vh] font-mono text-[13px]`} value={raw} onChange={(e) => setRaw(e.target.value)} />
          ) : section.root.type === 'list' ? (
            <ListEditor fields={section.root.fields} summary={section.root.summary} addLabel={section.root.addLabel} addToTop={section.root.addToTop} value={data as Obj[]} onChange={setData} />
          ) : (
            <FieldsEditor fields={section.root.fields} value={data as Obj} onChange={setData} />
          )}
        </div>
      )}

      {preview && (
        <div role="status" className={`fixed inset-x-4 bottom-[84px] z-30 mx-auto flex max-w-5xl flex-wrap items-center gap-3 rounded-xl p-4 text-[14px] shadow-lg lg:left-[calc(18rem+1rem)] ${preview.state === 'failed' ? 'bg-red-50 text-red-700' : 'bg-[#e6f0fd] text-navy'}`}>
          {preview.state === 'building' ? <Loader2 size={16} className="animate-spin" /> : preview.state === 'ready' ? <Eye size={16} /> : <AlertTriangle size={16} />}
          <span className="flex-1">
            {preview.state === 'building'
              ? 'Building a private preview of the whole site with your changes… (about a minute). Nothing is live yet.'
              : preview.state === 'ready'
                ? 'Your preview is ready. Check it, then come back and press Publish.'
                : 'The preview could not be built. You can still publish, or check the Vercel dashboard.'}
          </span>
          {preview.url && preview.state === 'ready' && (
            <a href={`${preview.url.replace(/\/$/, '')}${section.preview}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-navy px-4 py-2 font-semibold text-white hover:bg-blue">
              Open preview
            </a>
          )}
          <button type="button" onClick={() => setPreview(null)} aria-label="Dismiss" className="rounded p-1 hover:bg-black/5">
            <X size={15} />
          </button>
        </div>
      )}

      {/* publish bar */}
      {(state === 'ready' || state === 'saving') && (dirty || raw !== null || msg) && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.2)] backdrop-blur lg:left-72">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3">
            <p className="flex-1 text-[14px]">
              {msg ? (
                <span className="flex items-center gap-2 text-red-700"><AlertTriangle size={16} /> {msg}</span>
              ) : errors.length ? (
                <span className="flex items-center gap-2 text-amber-700" title={errors.join('\n')}><AlertTriangle size={16} /> {errors[0]}{errors.length > 1 ? ` (+${errors.length - 1} more)` : ''}</span>
              ) : (
                <span className="text-slate-600">You have unpublished changes.</span>
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                if (!dirty || confirm('Discard your changes?')) load();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-[14px] font-semibold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw size={15} /> Discard
            </button>
            {cfg.store !== 'db' && (
            <button
              type="button"
              onClick={previewChanges}
              disabled={state === 'saving' || preview?.state === 'building'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2.5 text-[14px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              title="See your changes on a private copy of the site before publishing"
            >
              <Eye size={15} /> Preview
            </button>
            )}
            <button type="button" onClick={publish} disabled={state === 'saving'} className="inline-flex items-center gap-2 rounded-lg bg-[#008a59] px-5 py-2.5 text-[14px] font-semibold text-white hover:brightness-95 disabled:opacity-60">
              {state === 'saving' ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {state === 'saving' ? 'Publishing…' : 'Publish'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- pages */

type Collection = {
  kind: 'pages' | 'stories';
  dir: string;
  title: string;
  description: string;
  noun: string;
  url: (slug: string) => string;
  create: (slug: string, title: string) => unknown;
  reserved: string[];
  placeholder: string;
};

const collections: Record<'pages' | 'stories', Collection> = {
  pages: {
    kind: 'pages',
    dir: 'content/pages',
    title: 'Pages',
    description: 'About, academics, facilities, careers, policies — and any new page you create.',
    noun: 'page',
    url: (slug) => `/${slug}/`,
    create: (slug, title) => newPage(slug, title),
    reserved: reservedSlugs,
    placeholder: 'e.g. Annual Day 2026',
  },
  stories: {
    kind: 'stories',
    dir: 'content/stories',
    title: 'GNS Stories',
    description: 'Blog posts: events, achievements, projects and advice for parents. New stories start as drafts.',
    noun: 'story',
    url: (slug) => `/stories/${slug}/`,
    create: (_slug, title) => newStory(title),
    reserved: [],
    placeholder: 'e.g. Our Annual Sports Meet',
  },
};

const itemSection = (kind: 'pages' | 'stories', slug: string): Section =>
  kind === 'pages'
    ? {
        id: `page:${slug}`,
        file: `content/pages/${slug}.json`,
        title: `Page: /${slug}`,
        description: 'Edit the banner, then add, reorder or remove sections. Each section type has its own fields.',
        preview: `/${slug}/`,
        group: 'Site',
        root: { type: 'object', fields: pageFields },
      }
    : {
        id: `story:${slug}`,
        file: `content/stories/${slug}.json`,
        title: `Story: ${slug}`,
        description: 'Write the story, add a cover photo, then untick “Draft” and publish.',
        preview: `/stories/${slug}/`,
        group: 'Updates',
        root: { type: 'object', fields: storyFields as Field[] },
      };

function CollectionManager({ cfg, kind, open, onPublished }: { cfg: Repo; kind: 'pages' | 'stories'; open: (slug: string) => void; onPublished: (d: Deploy) => void }) {
  const c = collections[kind];
  const [files, setFiles] = useState<{ slug: string; sha: string }[] | null>(null);
  const [err, setErr] = useState('');
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let live = true;
    listDir(cfg, c.dir)
      .then((items) => {
        if (live) setFiles(items.filter((i) => i.type === 'file' && i.name.endsWith('.json')).map((i) => ({ slug: i.name.replace(/\.json$/, ''), sha: i.sha })));
      })
      .catch((e: Error) => live && setErr(e.message));
    return () => {
      live = false;
    };
  }, [cfg, c.dir, nonce]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const s = slugify(slug || title);
    if (!title.trim() && !slug.trim()) return setErr('Enter a title.');
    if (c.reserved.includes(s) || files?.some((f) => f.slug === s)) return setErr(`The address ${c.url(s)} is already used. Choose another.`);
    setBusy(true);
    setErr('');
    try {
      const r = await writeJson(cfg, `${c.dir}/${s}.json`, c.create(s, title.trim() || s), `Create ${c.noun} ${s} via admin panel`);
      onPublished({ sha: r.commit.sha, url: r.commit.html_url, section: `New ${c.noun} ${c.url(s)}`, at: Date.now(), state: 'pending' });
      open(s);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(f: { slug: string; sha: string }) {
    if (!confirm(`Delete the ${c.noun} ${c.url(f.slug)}? Links to it will stop working.`)) return;
    try {
      const r = await deleteFile(cfg, `${c.dir}/${f.slug}.json`, f.sha, `Delete ${c.noun} ${f.slug} via admin panel`);
      onPublished({ sha: r.commit.sha, url: r.commit.html_url, section: `Deleted ${c.url(f.slug)}`, at: Date.now(), state: 'pending' });
      setNonce((n) => n + 1);
    } catch (x) {
      setErr((x as Error).message);
    }
  }

  const Icon = kind === 'pages' ? FileText : PenSquare;
  return (
    <div className="pb-24">
      <header className="mb-8 flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue/10 text-blue">
          <Icon size={24} />
        </span>
        <div>
          <h1 className="text-[1.7rem] font-semibold leading-tight text-slate-900">{c.title}</h1>
          <p className="mt-1 text-[14px] text-slate-500">{c.description}</p>
        </div>
      </header>
      {err && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-[14px] text-red-700">{err}</p>}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {files === null ? (
          <p className="flex items-center gap-3 p-6 text-slate-500"><Loader2 className="animate-spin" /> Loading…</p>
        ) : files.length === 0 ? (
          <p className="p-6 text-slate-500">Nothing here yet — create the first one below.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {(kind === 'stories' ? [...files].reverse() : files).map((f) => (
              <li key={f.slug} className="flex items-center gap-3 px-5 py-3">
                <button onClick={() => open(f.slug)} className="flex-1 text-left">
                  <span className="font-medium text-slate-900">{c.url(f.slug)}</span>
                </button>
                <a href={c.url(f.slug)} target="_blank" rel="noopener noreferrer" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" title="View" aria-label={`View ${c.url(f.slug)}`}>
                  <ExternalLink size={15} />
                </a>
                <button onClick={() => open(f.slug)} className="rounded-md bg-slate-100 px-3 py-1.5 text-[13px] font-semibold text-slate-700 hover:bg-blue hover:text-white">Edit</button>
                <button onClick={() => remove(f)} className="rounded-md px-2 py-1.5 text-[13px] text-slate-400 hover:text-coral" aria-label={`Delete ${c.url(f.slug)}`}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form onSubmit={create} className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-6">
        <h2 className="flex items-center gap-2 font-semibold text-slate-900"><FilePlus2 size={18} /> {kind === 'pages' ? 'Create a new page' : 'Write a new story'}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="np-title" className="mb-1.5 block text-[13px] font-semibold text-slate-700">Title</label>
            <input id="np-title" className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={c.placeholder} />
          </div>
          <div>
            <label htmlFor="np-slug" className="mb-1.5 block text-[13px] font-semibold text-slate-700">Address</label>
            <input id="np-slug" className={inputCls} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={title ? slugify(title) : 'annual-day-2026'} />
            <p className="mt-1 text-[12px] text-slate-500">It will be at {c.url(slugify(slug || title) || '…')}</p>
          </div>
        </div>
        <button disabled={busy} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-blue disabled:opacity-60">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <FilePlus2 size={16} />} {kind === 'pages' ? 'Create page' : 'Create story'}
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------ dashboard */

function Dashboard({ go, deploys, cfg }: { go: (id: string) => void; deploys: Deploy[]; cfg: Repo }) {
  const groups = ['Updates', 'Admissions', 'School life', 'Site'] as const;
  return (
    <div className="pb-24">
      <h1 className="text-[2rem] font-semibold text-slate-900">Welcome back 👋</h1>
      <p className="mt-1 text-slate-500">What would you like to update today?</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { id: 'notices', label: 'Post a notice', icon: Bell, bg: 'bg-yellow text-navy' },
          { id: 'stories', label: 'Write a story', icon: PenSquare, bg: 'bg-purple text-white' },
          { id: 'settings', label: 'Edit announcement', icon: Megaphone, bg: 'bg-pink text-navy' },
        ].map((q) => (
          <button key={q.id} onClick={() => go(q.id)} className={`flex items-center gap-4 rounded-2xl p-6 text-left text-[17px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${q.bg}`}>
            <q.icon size={26} /> {q.label}
          </button>
        ))}
      </div>

      {cfg.store === 'db' && (!cfg.rebuild || !cfg.blob) && (
        <div role="status" className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[14px] text-amber-900">
          <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={16} /> Setup not finished</p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {!cfg.rebuild && <li>Changes are saved, but they appear on the website only after the next deployment. Add a Vercel deploy hook as <b>VERCEL_DEPLOY_HOOK_URL</b> (see README).</li>}
            {!cfg.blob && <li>Photo and file uploads need Vercel Blob. Connect a Blob store to this project in Vercel → Storage.</li>}
          </ul>
        </div>
      )}

      <SiteHealth cfg={cfg} go={go} />

      {deploys.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-[13px] font-bold uppercase tracking-wider text-slate-500">Recent changes</h2>
          <DeployList deploys={deploys} />
        </section>
      )}

      {groups.map((g) => (
        <section key={g} className="mt-10">
          <h2 className="mb-3 text-[13px] font-bold uppercase tracking-wider text-slate-500">{g}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(g === 'Site' || g === 'Updates') && (
              <button onClick={() => go(g === 'Site' ? 'pages' : 'stories')} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue/50 hover:shadow-sm">
                {g === 'Site' ? <FileText size={22} className="mt-0.5 shrink-0 text-blue" /> : <PenSquare size={22} className="mt-0.5 shrink-0 text-blue" />}
                <span>
                  <span className="block font-semibold text-slate-900">{collections[g === 'Site' ? 'pages' : 'stories'].title}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-slate-500">{collections[g === 'Site' ? 'pages' : 'stories'].description}</span>
                </span>
              </button>
            )}
            {sections
              .filter((s) => s.group === g)
              .map((s) => {
                const Icon = icons[s.id] ?? LayoutDashboard;
                return (
                  <button key={s.id} onClick={() => go(s.id)} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue/50 hover:shadow-sm">
                    <Icon size={22} className="mt-0.5 shrink-0 text-blue" />
                    <span>
                      <span className="block font-semibold text-slate-900">{s.title}</span>
                      <span className="mt-1 block text-[13px] leading-snug text-slate-500">{s.description}</span>
                    </span>
                  </button>
                );
              })}
          </div>
        </section>
      ))}
      <p className="mt-12 text-[12px] text-slate-400">
        Editing <b>{cfg.owner}/{cfg.repo}</b> on branch <b>{cfg.branch}</b>.
      </p>
    </div>
  );
}

/** Checklist of content that is still missing — the things that make the biggest difference to visitors. */
function SiteHealth({ cfg, go }: { cfg: Repo; go: (id: string) => void }) {
  const [checks, setChecks] = useState<{ ok: boolean; label: string; fix: string; to: string }[] | null>(null);
  useEffect(() => {
    let live = true;
    const get = (f: string) => readJson(cfg, f).then((r) => r.data as Obj).catch(() => null);
    Promise.all(['content/settings.json', 'content/reviews.json', 'content/alumni.json', 'content/results.json', 'content/timeline.json', 'content/pages/desk-messages.json', 'content/gallery.json'].map(get)).then(
      ([settings, reviews, alumni, results, timeline, desk, gallery]) => {
        if (!live) return;
        const arr = (v: unknown) => (Array.isArray(v) ? v : []);
        const toppers = arr(results?.years).flatMap((y) => arr((y as Obj).toppers));
        const deskText = JSON.stringify(desk ?? {});
        setChecks([
          { ok: !!((settings?.forms as Obj | undefined)?.web3formsKey as string)?.trim(), label: 'Forms are emailed to the school', fix: 'Add a free Web3Forms key so enquiries and visit bookings reach your inbox.', to: 'settings' },
          { ok: arr(reviews?.items).length >= 3, label: 'At least 3 parent testimonials', fix: 'Real words from real families build trust more than anything else.', to: 'reviews' },
          { ok: !!(reviews?.writeReviewUrl as string)?.trim(), label: 'Google review link added', fix: 'Paste your “Ask for reviews” link from Google Business Profile.', to: 'reviews' },
          { ok: toppers.length > 0 && toppers.every((t) => (t as Obj).photo), label: 'Toppers have photos', fix: 'Add photos of board toppers to the results wall.', to: 'results' },
          { ok: arr(alumni?.stories).length >= 5, label: 'At least 5 alumni stories', fix: 'Ask GYANOBA members for a short quote and photo.', to: 'alumni' },
          { ok: arr(timeline?.memories).length > 0, label: 'Memories on the 40-year wall', fix: 'Copy the best memories sent by email onto the wall.', to: 'timeline' },
          { ok: !/\"name\":\s*\"\"/.test(deskText), label: 'Principal and management names filled in', fix: 'Add names and photos on the Desk Messages page.', to: 'page:desk-messages' },
          { ok: arr(gallery?.albums).length >= 3, label: 'At least 3 photo albums', fix: 'Upload photos from recent events.', to: 'gallery' },
        ]);
      },
    );
    return () => {
      live = false;
    };
  }, [cfg]);
  if (!checks) return null;
  const done = checks.filter((c) => c.ok).length;
  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[17px] font-semibold text-slate-900">
          <HeartPulse size={20} className="text-coral" /> Website health
        </h2>
        <span className="text-[14px] font-semibold text-slate-600">
          {done} of {checks.length} done
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-green transition-all" style={{ width: `${(done / checks.length) * 100}%` }} />
      </div>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {checks.map((c) => (
          <li key={c.label}>
            <button onClick={() => go(c.to)} className="flex w-full items-start gap-3 rounded-lg p-2 text-left hover:bg-slate-50" title={c.fix}>
              {c.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green" /> : <Circle size={18} className="mt-0.5 shrink-0 text-slate-300" />}
              <span>
                <span className={`block text-[14px] font-medium ${c.ok ? 'text-slate-500' : 'text-slate-900'}`}>{c.label}</span>
                {!c.ok && <span className="block text-[12px] leading-snug text-slate-500">{c.fix}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DeployList({ deploys }: { deploys: Deploy[] }) {
  return (
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
      {deploys.map((d) => (
        <li key={d.sha} className="flex items-center gap-3 px-4 py-3 text-[14px]">
          {d.state === 'success' ? (
            <CheckCircle2 size={18} className="text-green" />
          ) : d.state === 'failure' || d.state === 'error' ? (
            <AlertTriangle size={18} className="text-coral" />
          ) : (
            <Loader2 size={18} className="animate-spin text-blue" />
          )}
          <span className="flex-1">
            <b>{d.section}</b>{' '}
            <span className="text-slate-500">
              {d.state === 'success' ? 'is live' : d.state === 'failure' || d.state === 'error' ? 'failed to deploy — check Vercel' : d.state === 'unknown' ? 'saved — live in about a minute' : 'publishing… live in about a minute'}
            </span>
          </span>
          <span className="text-[12px] text-slate-400">{new Date(d.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          {d.url && <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-[12px] font-semibold text-blue hover:underline">Commit</a>}
        </li>
      ))}
    </ul>
  );
}

/** Uploads a photo or file to Vercel Blob (database mode) and returns its public URL. */
async function toBlob(pathname: string, body: Blob) {
  try {
    const r = await blobUpload(pathname, body, { access: 'public', handleUploadUrl: '/api/admin/upload/', contentType: body.type || undefined });
    return r.url;
  } catch (e) {
    throw new Error((e as Error).message.replace(/^Vercel Blob:\s*/, '') || 'Upload failed.');
  }
}

/* ----------------------------------------------------------------- app */

const validView = (h: string) => sections.some((s) => s.id === h) || h === 'pages' || h === 'stories' || /^(page|story):[a-z0-9-]+$/.test(h);

export default function AdminApp() {
  const [cfg, setCfg] = useState<Repo | null>(null);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<string>('dashboard');
  const [dirty, setDirty] = useState(false);
  const [deploys, setDeploys] = useState<Deploy[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [nav, setNav] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(STORE) || localStorage.getItem(STORE);
    } catch {}
    let cancelled = false;
    (async () => {
      let restored: Repo | null = null;
      if (saved) {
        try {
          restored = JSON.parse(saved) as Repo;
        } catch {}
      }
      // A password session lives in an HttpOnly cookie: keep the saved settings only if it is still valid.
      if ((restored?.proxy || restored?.store === 'db') && !(await serverLogin())?.signedIn) {
        restored = null;
        try {
          sessionStorage.removeItem(STORE);
          localStorage.removeItem(STORE);
        } catch {}
      }
      if (cancelled) return;
      setCfg(restored);
      const hash = window.location.hash.slice(1);
      if (validView(hash)) setView(hash);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1);
      setView(validView(h) ? h : 'dashboard');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!cfg) return;
    listImages(cfg).then(setImages);
  }, [cfg]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // Follow deployments of recent commits until they settle.
  useEffect(() => {
    if (!cfg || !deploys.some((d) => d.state === 'pending')) return;
    const timer = setInterval(async () => {
      const next = await Promise.all(
        deploys.map(async (d) => {
          if (d.state !== 'pending') return d;
          if (Date.now() - d.at > 6 * 60_000) return { ...d, state: 'unknown' as const };
          const s = await commitState(cfg, d.sha);
          if (s === null) return { ...d, state: 'unknown' as const };
          return { ...d, state: s };
        }),
      );
      setDeploys(next);
    }, 8000);
    return () => clearInterval(timer);
  }, [cfg, deploys]);

  const go = (id: string) => {
    if (dirty && !confirm('You have unpublished changes. Leave without publishing?')) return;
    setDirty(false);
    setView(id);
    setNav(false);
    history.replaceState(null, '', id === 'dashboard' ? '#' : `#${id}`);
    window.scrollTo(0, 0);
  };

  const media: Media = useMemo(
    () => ({
      images,
      previews,
      upload: async (file: File) => {
        if (!cfg) throw new Error('Not signed in');
        if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
        const { bytes, previewUrl } = await compressImage(file);
        const stamp = new Date().toISOString().slice(0, 10);
        if (cfg.store === 'db') {
          const url = await toBlob(`uploads/${stamp}-${slugify(file.name)}.webp`, new Blob([bytes as BlobPart], { type: 'image/webp' }));
          setPreviews((p) => ({ ...p, [url]: previewUrl }));
          setImages((im) => [url, ...im]);
          return url;
        }
        const path = `public/uploads/${stamp}-${slugify(file.name)}-${Math.random().toString(36).slice(2, 6)}.webp`;
        await writeFile(cfg, path, toBase64(bytes), `Upload image ${file.name} via admin panel`);
        const url = '/' + path.replace(/^public\//, '');
        setPreviews((p) => ({ ...p, [url]: previewUrl }));
        setImages((im) => [url, ...im]);
        return url;
      },
      uploadFile: async (file: File) => {
        if (!cfg) throw new Error('Not signed in');
        if (file.size > 15 * 1024 * 1024) throw new Error('Files must be under 15 MB.');
        const ext = (file.name.match(/\.([a-z0-9]+)$/i)?.[1] ?? 'bin').toLowerCase();
        if (cfg.store === 'db') return toBlob(`uploads/${new Date().toISOString().slice(0, 10)}-${slugify(file.name)}.${ext}`, file);
        const path = `public/uploads/${new Date().toISOString().slice(0, 10)}-${slugify(file.name)}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
        await writeFile(cfg, path, toBase64(new Uint8Array(await file.arrayBuffer())), `Upload ${file.name} via admin panel`);
        return '/' + path.replace(/^public\//, '');
      },
    }),
    [cfg, images, previews],
  );

  if (!ready) return null;
  if (!cfg)
    return (
      <Login
        onLogin={(c, remember) => {
          try {
            (remember ? localStorage : sessionStorage).setItem(STORE, JSON.stringify(c));
          } catch {}
          setCfg(c);
        }}
      />
    );

  const section = view.startsWith('page:') ? itemSection('pages', view.slice(5)) : view.startsWith('story:') ? itemSection('stories', view.slice(6)) : sections.find((s) => s.id === view);
  const collectionOf = view === 'pages' || view.startsWith('page:') ? 'pages' : view === 'stories' || view.startsWith('story:') ? 'stories' : null;
  const signOut = () => {
    if (dirty && !confirm('You have unpublished changes. Sign out anyway?')) return;
    try {
      sessionStorage.removeItem(STORE);
      localStorage.removeItem(STORE);
    } catch {}
    if (cfg?.proxy || cfg?.store === 'db') fetch('/api/admin/session/', { method: 'DELETE' }).catch(() => {});
    setCfg(null);
  };

  const sidebar = (
    <nav aria-label="Admin sections" className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="h-9 w-9" />
        <div className="leading-tight">
          <p className="font-semibold text-white">Gyan Niketan</p>
          <p className="text-[12px] text-white/60">Website admin</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <button onClick={() => go('dashboard')} className={`mb-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium ${view === 'dashboard' ? 'bg-white text-navy' : 'text-white/80 hover:bg-white/10'}`}>
          <LayoutDashboard size={17} /> Dashboard
        </button>
        {(['Updates', 'Admissions', 'School life', 'Site'] as const).map((g) => (
          <div key={g} className="mb-3">
            <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-white/40">{g}</p>
            {(g === 'Site' || g === 'Updates') && (
              <button
                onClick={() => go(g === 'Site' ? 'pages' : 'stories')}
                aria-current={collectionOf === (g === 'Site' ? 'pages' : 'stories') ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium ${collectionOf === (g === 'Site' ? 'pages' : 'stories') ? 'bg-white text-navy' : 'text-white/80 hover:bg-white/10'}`}
              >
                {g === 'Site' ? <FileText size={17} /> : <PenSquare size={17} />} {g === 'Site' ? 'Pages' : 'GNS Stories'}
              </button>
            )}
            {sections
              .filter((s) => s.group === g)
              .map((s) => {
                const Icon = icons[s.id] ?? LayoutDashboard;
                return (
                  <button
                    key={s.id}
                    onClick={() => go(s.id)}
                    aria-current={view === s.id ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium ${view === s.id ? 'bg-white text-navy' : 'text-white/80 hover:bg-white/10'}`}
                  >
                    <Icon size={17} /> {s.title}
                  </button>
                );
              })}
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] text-white/80 hover:bg-white/10">
          <ExternalLink size={17} /> Open website
        </a>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] text-white/80 hover:bg-white/10">
          <LogOut size={17} /> Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <MediaContext.Provider value={media}>
      <div className="min-h-screen bg-slate-100 font-sans text-slate-900">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-navy lg:block">{sidebar}</aside>
        {nav && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setNav(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 bg-navy">{sidebar}</aside>
          </div>
        )}
        <div className="lg:pl-72">
          <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
            <button aria-label="Open menu" onClick={() => setNav(true)} className="rounded-md p-1.5 hover:bg-slate-100">
              {nav ? <X /> : <Menu />}
            </button>
            <p className="font-semibold">{section?.title ?? (collectionOf ? collections[collectionOf].title : 'Dashboard')}</p>
          </div>
          <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-12">
            {section && collectionOf && (
              <button onClick={() => go(collectionOf)} className="mb-6 mr-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-navy">
                <ArrowLeft size={15} /> {collectionOf === 'pages' ? 'All pages' : 'All stories'}
              </button>
            )}
            {section && !collectionOf && (
              <button onClick={() => go('dashboard')} className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-navy">
                <ArrowLeft size={15} /> Dashboard
              </button>
            )}
            {view === 'pages' || view === 'stories' ? (
              <CollectionManager
                key={view}
                cfg={cfg}
                kind={view}
                open={(slug) => go(`${view === 'pages' ? 'page' : 'story'}:${slug}`)}
                onPublished={(d) => setDeploys((ds) => [d, ...ds].slice(0, 8))}
              />
            ) : section ? (
              <Editor
                key={section.id}
                cfg={cfg}
                section={section}
                setDirty={setDirty}
                onPublished={(d) => setDeploys((ds) => [d, ...ds].slice(0, 8))}
              />
            ) : (
              <Dashboard go={go} deploys={deploys} cfg={cfg} />
            )}
            {section && deploys.length > 0 && (
              <div className="mt-6">
                <DeployList deploys={deploys.slice(0, 3)} />
              </div>
            )}
          </main>
        </div>
      </div>
    </MediaContext.Provider>
  );
}
