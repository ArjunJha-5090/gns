'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, Bell, Braces, CalendarDays, CheckCircle2, ExternalLink, GraduationCap, HelpCircle, Home, Image as ImageIcon,
  FilePlus2, FileText, KeyRound, LayoutDashboard, Loader2, LogOut, Map, Menu, Megaphone, Newspaper, RotateCcw, Save, Settings, Sun, Trophy, Users, Wallet, Bus, X,
} from 'lucide-react';
import { newPage, pageFields, reservedSlugs, sections, validate, type Section } from '@/lib/admin/schema';
import { checkAccess, commitState, compressImage, deleteFile, GitHubError, listDir, listImages, readJson, slugify, toBase64, writeFile, writeJson, type Repo } from '@/lib/admin/github';
import { FieldsEditor, ListEditor, MediaContext, inputCls, type Media } from './Fields';

type Obj = Record<string, unknown>;
const STORE = 'gns-admin';
const DEFAULT_REPO = process.env.NEXT_PUBLIC_ADMIN_REPO || 'ArjunJha-5090/gns';

const icons: Record<string, typeof Home> = {
  notices: Bell, events: Newspaper, calendar: CalendarDays, admissions: GraduationCap, fees: Wallet, transport: Bus, faqs: HelpCircle,
  results: Trophy, gallery: ImageIcon, alumni: Users, campus: Map, dayinlife: Sun, home: Home, settings: Settings,
};

type Deploy = { sha: string; url: string; section: string; at: number; state: 'pending' | 'success' | 'failure' | 'error' | 'unknown' };

/* ---------------------------------------------------------------- login */

function Login({ onLogin }: { onLogin: (cfg: Repo, remember: boolean) => void }) {
  const [repo, setRepo] = useState(DEFAULT_REPO);
  const [branch, setBranch] = useState('');
  const [token, setToken] = useState('');
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const [owner, name] = repo.trim().replace(/^https:\/\/github\.com\//, '').split('/');
    if (!owner || !name) return setErr('Enter the repository as owner/name.');
    setBusy(true);
    setErr('');
    try {
      const cfg: Repo = { owner, repo: name, branch: branch.trim(), token: token.trim() };
      const info = await checkAccess(cfg);
      if (!info.canPush) throw new Error('This token can read the repository but cannot save changes. Give it “Contents: Read and write” access.');
      onLogin({ ...cfg, branch: cfg.branch || info.defaultBranch }, remember);
    } catch (e) {
      setErr(e instanceof GitHubError && e.status === 401 ? 'That token was not accepted. Check it and try again.' : e instanceof GitHubError && e.status === 404 ? 'Repository not found, or the token has no access to it.' : (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-[#003a85] to-blue p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="h-14 w-14" />
        <h1 className="mt-5 text-2xl font-semibold text-slate-900">Website admin</h1>
        <p className="mt-1 text-[14px] text-slate-500">Sign in to edit notices, events, admissions, gallery and more.</p>
        <div className="mt-7 space-y-4">
          <div>
            <label htmlFor="tok" className="mb-1.5 block text-[13px] font-semibold text-slate-700">GitHub access token</label>
            <input id="tok" type="password" required autoComplete="off" className={inputCls} value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" />
            <p className="mt-1.5 text-[12px] text-slate-500">
              <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer" className="font-semibold text-blue hover:underline">Create a fine-grained token</a>{' '}
              for this repository with <b>Contents: Read and write</b>.
            </p>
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
          <label className="flex items-center gap-2 text-[14px] text-slate-600">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Keep me signed in on this device
          </label>
          {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-[14px] text-red-700">{err}</p>}
          <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy py-3 font-semibold text-white hover:bg-blue disabled:opacity-60">
            {busy ? <Loader2 size={18} className="animate-spin" /> : <KeyRound size={18} />} {busy ? 'Checking…' : 'Sign in'}
          </button>
        </div>
        <p className="mt-6 text-[12px] leading-relaxed text-slate-400">The token stays in this browser and is sent only to GitHub. Changes go live about a minute after you publish.</p>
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
        <div className="flex gap-2">
          <a href={section.preview} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-[13px] font-semibold text-slate-700 hover:bg-white">
            <ExternalLink size={14} /> View page
          </a>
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
            <button type="button" onClick={publish} disabled={state === 'saving'} className="inline-flex items-center gap-2 rounded-lg bg-green px-5 py-2.5 text-[14px] font-semibold text-white hover:brightness-95 disabled:opacity-60">
              {state === 'saving' ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {state === 'saving' ? 'Publishing…' : 'Publish'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- pages */

const pageSection = (slug: string): Section => ({
  id: `page:${slug}`,
  file: `content/pages/${slug}.json`,
  title: `Page: /${slug}`,
  description: 'Edit the banner, then add, reorder or remove sections. Each section type has its own fields.',
  preview: `/${slug}/`,
  group: 'Site',
  root: { type: 'object', fields: pageFields },
});

function PagesManager({ cfg, open, onPublished }: { cfg: Repo; open: (slug: string) => void; onPublished: (d: Deploy) => void }) {
  const [files, setFiles] = useState<{ slug: string; sha: string }[] | null>(null);
  const [err, setErr] = useState('');
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let live = true;
    listDir(cfg, 'content/pages')
      .then((items) => {
        if (live) setFiles(items.filter((i) => i.type === 'file' && i.name.endsWith('.json')).map((i) => ({ slug: i.name.replace(/\.json$/, ''), sha: i.sha })));
      })
      .catch((e: Error) => live && setErr(e.message));
    return () => {
      live = false;
    };
  }, [cfg, nonce]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const s = slugify(slug || title);
    if (!s) return setErr('Enter a page title.');
    if (reservedSlugs.includes(s) || files?.some((f) => f.slug === s)) return setErr(`The address /${s} is already used. Choose another.`);
    setBusy(true);
    setErr('');
    try {
      const r = await writeJson(cfg, `content/pages/${s}.json`, newPage(s, title.trim() || s), `Create page /${s} via admin panel`);
      onPublished({ sha: r.commit.sha, url: r.commit.html_url, section: `New page /${s}`, at: Date.now(), state: 'pending' });
      open(s);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(f: { slug: string; sha: string }) {
    if (!confirm(`Delete the page /${f.slug}? Links to it will stop working.`)) return;
    try {
      const r = await deleteFile(cfg, `content/pages/${f.slug}.json`, f.sha, `Delete page /${f.slug} via admin panel`);
      onPublished({ sha: r.commit.sha, url: r.commit.html_url, section: `Deleted /${f.slug}`, at: Date.now(), state: 'pending' });
      setNonce((n) => n + 1);
    } catch (x) {
      setErr((x as Error).message);
    }
  }

  return (
    <div className="pb-24">
      <header className="mb-8 flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue/10 text-blue">
          <FileText size={24} />
        </span>
        <div>
          <h1 className="text-[1.7rem] font-semibold leading-tight text-slate-900">Pages</h1>
          <p className="mt-1 text-[14px] text-slate-500">About, academics, facilities, careers, policies — and any new page you create.</p>
        </div>
      </header>
      {err && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-[14px] text-red-700">{err}</p>}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {files === null ? (
          <p className="flex items-center gap-3 p-6 text-slate-500"><Loader2 className="animate-spin" /> Loading…</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {files.map((f) => (
              <li key={f.slug} className="flex items-center gap-3 px-5 py-3">
                <button onClick={() => open(f.slug)} className="flex-1 text-left">
                  <span className="font-medium text-slate-900">/{f.slug}</span>
                </button>
                <a href={`/${f.slug}/`} target="_blank" rel="noopener noreferrer" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" title="View page" aria-label={`View /${f.slug}`}>
                  <ExternalLink size={15} />
                </a>
                <button onClick={() => open(f.slug)} className="rounded-md bg-slate-100 px-3 py-1.5 text-[13px] font-semibold text-slate-700 hover:bg-blue hover:text-white">Edit</button>
                <button onClick={() => remove(f)} className="rounded-md px-2 py-1.5 text-[13px] text-slate-400 hover:text-coral" aria-label={`Delete /${f.slug}`}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form onSubmit={create} className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-6">
        <h2 className="flex items-center gap-2 font-semibold text-slate-900"><FilePlus2 size={18} /> Create a new page</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="np-title" className="mb-1.5 block text-[13px] font-semibold text-slate-700">Title</label>
            <input id="np-title" className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Annual Day 2026" />
          </div>
          <div>
            <label htmlFor="np-slug" className="mb-1.5 block text-[13px] font-semibold text-slate-700">Address</label>
            <input id="np-slug" className={inputCls} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={title ? slugify(title) : 'annual-day-2026'} />
            <p className="mt-1 text-[12px] text-slate-500">The page will be at /{slugify(slug || title) || '…'}</p>
          </div>
        </div>
        <button disabled={busy} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-blue disabled:opacity-60">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <FilePlus2 size={16} />} Create page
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
          { id: 'events', label: 'Add an event', icon: Newspaper, bg: 'bg-purple text-white' },
          { id: 'settings', label: 'Edit announcement', icon: Megaphone, bg: 'bg-pink text-navy' },
        ].map((q) => (
          <button key={q.id} onClick={() => go(q.id)} className={`flex items-center gap-4 rounded-2xl p-6 text-left text-[17px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${q.bg}`}>
            <q.icon size={26} /> {q.label}
          </button>
        ))}
      </div>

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
            {g === 'Site' && (
              <button onClick={() => go('pages')} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue/50 hover:shadow-sm">
                <FileText size={22} className="mt-0.5 shrink-0 text-blue" />
                <span>
                  <span className="block font-semibold text-slate-900">Pages</span>
                  <span className="mt-1 block text-[13px] leading-snug text-slate-500">About, academics, facilities, careers and policies — or create a new page.</span>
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
          <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-[12px] font-semibold text-blue hover:underline">Commit</a>
        </li>
      ))}
    </ul>
  );
}

/* ----------------------------------------------------------------- app */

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
    const t = setTimeout(() => {
      if (saved) {
        try {
          setCfg(JSON.parse(saved));
        } catch {}
      }
      const hash = window.location.hash.slice(1);
      if (sections.some((s) => s.id === hash) || hash === 'pages' || /^page:[a-z0-9-]+$/.test(hash)) setView(hash);
      setReady(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1);
      setView(sections.some((s) => s.id === h) || h === 'pages' || /^page:[a-z0-9-]+$/.test(h) ? h : 'dashboard');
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

  const section = view.startsWith('page:') ? pageSection(view.slice(5)) : sections.find((s) => s.id === view);
  const signOut = () => {
    if (dirty && !confirm('You have unpublished changes. Sign out anyway?')) return;
    try {
      sessionStorage.removeItem(STORE);
      localStorage.removeItem(STORE);
    } catch {}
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
            {g === 'Site' && (
              <button
                onClick={() => go('pages')}
                aria-current={view === 'pages' || view.startsWith('page:') ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium ${view === 'pages' || view.startsWith('page:') ? 'bg-white text-navy' : 'text-white/80 hover:bg-white/10'}`}
              >
                <FileText size={17} /> Pages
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
            <p className="font-semibold">{section?.title ?? (view === 'pages' ? 'Pages' : 'Dashboard')}</p>
          </div>
          <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-12">
            {section && view.startsWith('page:') && (
              <button onClick={() => go('pages')} className="mb-6 mr-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-navy">
                <ArrowLeft size={15} /> All pages
              </button>
            )}
            {section && !view.startsWith('page:') && (
              <button onClick={() => go('dashboard')} className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-navy">
                <ArrowLeft size={15} /> Dashboard
              </button>
            )}
            {view === 'pages' ? (
              <PagesManager cfg={cfg} open={(slug) => go(`page:${slug}`)} onPublished={(d) => setDeploys((ds) => [d, ...ds].slice(0, 8))} />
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
