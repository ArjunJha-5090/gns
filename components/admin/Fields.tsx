'use client';

import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Copy, FileUp, ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import { blank, paletteColors, type Field, type Variant } from '@/lib/admin/schema';
import { youtubeId } from '@/lib/admin/github';

type Obj = Record<string, unknown>;

export type Media = {
  images: string[];
  previews: Record<string, string>;
  upload: (file: File) => Promise<string>;
  uploadFile: (file: File) => Promise<string>;
};
export const MediaContext = createContext<Media>({ images: [], previews: {}, upload: async () => '', uploadFile: async () => '' });

const swatch: Record<string, string> = { blue: '#0064ec', green: '#28b27c', purple: '#7b4fd6', pink: '#ff9fd0', yellow: '#ffc548', coral: '#ff6b5a', navy: '#002763' };

export const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 outline-none transition focus:border-blue focus:ring-4 focus:ring-blue/15';

function Label({ f, htmlFor, children }: { f: Field; htmlFor?: string; children?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-slate-700">
        {f.label}
        {f.required && <span className="text-coral"> *</span>}
      </label>
      {children}
    </div>
  );
}

function ImageField({ f, value, onChange, id }: { f: Field; value: string; onChange: (v: string) => void; id: string }) {
  const media = useContext(MediaContext);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pick, setPick] = useState(false);
  const src = media.previews[value] || value;

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      onChange(await media.upload(file));
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div>
      <Label f={f} htmlFor={id} />
      <div className="flex gap-3">
        <div className="relative h-[76px] w-[104px] shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={src} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-[11px] text-slate-400">No image</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input id={id} className={inputCls} value={value} placeholder="/uploads/photo.webp" onChange={(e) => onChange(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex items-center gap-1.5 rounded-md bg-blue px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-blue-dark disabled:opacity-60">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />} {busy ? 'Uploading…' : 'Upload'}
            </button>
            <button type="button" onClick={() => setPick((p) => !p)} className="rounded-md border border-slate-300 px-3 py-1.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50">
              Choose existing
            </button>
            {value && (
              <button type="button" onClick={() => onChange('')} className="rounded-md px-2 py-1.5 text-[13px] text-slate-500 hover:text-coral">
                Remove
              </button>
            )}
          </div>
          <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          {err && <p className="text-[13px] text-coral">{err}</p>}
        </div>
      </div>
      {pick && (
        <div className="mt-3 grid max-h-64 grid-cols-4 gap-2 overflow-auto rounded-lg border border-slate-200 p-2 sm:grid-cols-6">
          {media.images.length === 0 && <p className="col-span-full p-2 text-[13px] text-slate-500">No images found.</p>}
          {media.images.map((im) => (
            <button
              type="button"
              key={im}
              title={im}
              onClick={() => {
                onChange(im);
                setPick(false);
              }}
              className={`aspect-square overflow-hidden rounded-md border-2 ${im === value ? 'border-blue' : 'border-transparent hover:border-slate-300'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.previews[im] || im} alt={im} className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {f.help && <p className="mt-1.5 text-[12px] text-slate-500">{f.help}</p>}
    </div>
  );
}

function FileField({ f, value, onChange, id }: { f: Field; value: string; onChange: (v: string) => void; id: string }) {
  const media = useContext(MediaContext);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <div>
      <Label f={f} htmlFor={id} />
      <div className="flex flex-wrap gap-2">
        <input id={id} className={`${inputCls} min-w-[220px] flex-1`} value={value} placeholder="/uploads/document.pdf" onChange={(e) => onChange(e.target.value)} />
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-blue-dark disabled:opacity-60"
        >
          {busy ? <Loader2 size={14} className="animate-spin" /> : <FileUp size={14} />} {busy ? 'Uploading…' : 'Upload file'}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        className="hidden"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,image/*"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setBusy(true);
          setErr('');
          try {
            onChange(await media.uploadFile(file));
          } catch (x) {
            setErr(x instanceof Error ? x.message : 'Upload failed');
          } finally {
            setBusy(false);
            if (input.current) input.current.value = '';
          }
        }}
      />
      {err && <p className="mt-1.5 text-[13px] text-coral">{err}</p>}
      {f.help && <p className="mt-1.5 text-[12px] text-slate-500">{f.help}</p>}
    </div>
  );
}

function StringsField({ f, value, onChange }: { f: Extract<Field, { type: 'strings' }>; value: string[]; onChange: (v: string[]) => void }) {
  const list = Array.isArray(value) ? value : [];
  const set = (i: number, v: string) => onChange(list.map((x, k) => (k === i ? v : x)));
  return (
    <div>
      <Label f={f} />
      <ul className="space-y-2">
        {list.map((s, i) => (
          <li key={i} className="flex gap-2">
            <input className={inputCls} value={s} aria-label={`${f.itemLabel ?? 'Item'} ${i + 1}`} onChange={(e) => set(i, e.target.value)} />
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => onChange(move(list, i, -1))} className="rounded-md px-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30">
              <ArrowUp size={16} />
            </button>
            <button type="button" aria-label="Remove" onClick={() => onChange(list.filter((_, k) => k !== i))} className="rounded-md px-2 text-slate-500 hover:bg-red-50 hover:text-coral">
              <X size={16} />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange([...list, ''])} className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-blue hover:underline">
        <Plus size={14} /> Add {(f.itemLabel ?? 'item').toLowerCase()}
      </button>
    </div>
  );
}

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const out = arr.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

export function ListEditor({
  fields,
  summary,
  addLabel,
  addToTop,
  value,
  onChange,
  depth = 0,
  variants,
}: {
  fields: Field[];
  summary: string;
  addLabel?: string;
  addToTop?: boolean;
  value: Obj[];
  onChange: (v: Obj[]) => void;
  depth?: number;
  /** When set, each item has a `type` that picks its fields (page blocks). */
  variants?: Record<string, Variant>;
}) {
  const list = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);
  const fieldsOf = (item: Obj) => (variants ? variants[String(item?.type)]?.fields ?? [] : fields);
  const addVariant = (type: string) => {
    const item = { type, ...blank(variants![type].fields) };
    onChange([...list, item]);
    setOpen(list.length);
    setPicking(false);
  };
  const add = () => {
    if (variants) return setPicking((p) => !p);
    const item = blank(fields);
    if (addToTop) {
      onChange([item, ...list]);
      setOpen(0);
    } else {
      onChange([...list, item]);
      setOpen(list.length);
    }
  };
  const addBtn = (
    <div>
      <button type="button" onClick={add} aria-expanded={variants ? picking : undefined} className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-[13px] font-semibold text-white hover:bg-blue">
        <Plus size={15} /> {addLabel ?? 'Add'}
      </button>
      {variants && picking && (
        <div className="mt-3 grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2">
          {Object.entries(variants).map(([type, v]) => (
            <button key={type} type="button" onClick={() => addVariant(type)} className="rounded-lg border border-slate-200 p-3 text-left hover:border-blue hover:bg-blue/5">
              <span className="block text-[14px] font-semibold text-slate-900">{v.label}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-slate-500">{v.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div>
      {addToTop && <div className="mb-3">{addBtn}</div>}
      {list.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-[14px] text-slate-500">Nothing here yet.</p>}
      <ul className="space-y-2">
        {list.map((item, i) => {
          const isOpen = open === i;
          const kind = variants ? variants[String(item?.type)]?.label ?? String(item?.type) : '';
          const title = String(item?.[summary] ?? '').trim() || (variants ? kind : `Item ${i + 1}`);
          const date = typeof item?.date === 'string' ? item.date : '';
          return (
            <li key={String(item?.id ?? '') + i} className={`rounded-xl border ${isOpen ? 'border-blue/40 shadow-sm' : 'border-slate-200'} ${depth ? 'bg-slate-50' : 'bg-white'}`}>
              <div className="flex items-center gap-1 pr-2">
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left">
                  <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  {variants && <span className="shrink-0 rounded-md bg-blue/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-blue">{kind}</span>}
                  <span className="truncate text-[15px] font-medium text-slate-800">{title}</span>
                  {date && <span className="shrink-0 text-[12px] text-slate-400">{date}</span>}
                  {item?.pinned === true && <span className="shrink-0 rounded-full bg-coral/15 px-2 py-0.5 text-[11px] font-semibold text-coral">Pinned</span>}
                </button>
                <button type="button" title="Move up" aria-label="Move up" disabled={i === 0} onClick={() => onChange(move(list, i, -1))} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30">
                  <ArrowUp size={15} />
                </button>
                <button type="button" title="Move down" aria-label="Move down" disabled={i === list.length - 1} onClick={() => onChange(move(list, i, 1))} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30">
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  title="Duplicate"
                  aria-label="Duplicate"
                  onClick={() => {
                    const copy = JSON.parse(JSON.stringify(item)) as Obj;
                    if ('id' in copy) copy.id = Math.random().toString(36).slice(2, 9);
                    onChange([...list.slice(0, i + 1), copy, ...list.slice(i + 1)]);
                  }}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <Copy size={15} />
                </button>
                <button
                  type="button"
                  title="Delete"
                  aria-label="Delete"
                  onClick={() => {
                    if (confirm(`Delete “${title}”?`)) {
                      onChange(list.filter((_, k) => k !== i));
                      setOpen(null);
                    }
                  }}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-coral"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {isOpen && (
                <div className="border-t border-slate-200 p-4 sm:p-5">
                  <FieldsEditor fields={fieldsOf(item)} value={item} onChange={(v) => onChange(list.map((x, k) => (k === i ? v : x)))} depth={depth + 1} idPrefix={`l${depth}-${i}`} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!addToTop && <div className="mt-3">{addBtn}</div>}
    </div>
  );
}

export function FieldsEditor({ fields, value, onChange, depth = 0, idPrefix = 'f' }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void; depth?: number; idPrefix?: string }) {
  const obj = value ?? {};
  const set = (k: string, v: unknown) => onChange({ ...obj, [k]: v });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => {
        const id = `${idPrefix}-${f.key}`;
        const v = obj[f.key];
        const wide = f.wide || f.type === 'image' || f.type === 'textarea' ? 'sm:col-span-2' : '';
        switch (f.type) {
          case 'id':
            return null;
          case 'textarea':
            return (
              <div key={f.key} className={wide}>
                <Label f={f} htmlFor={id} />
                <textarea id={id} rows={3} className={`${inputCls} min-h-[84px] resize-y`} value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value)} />
                {f.help && <p className="mt-1.5 text-[12px] text-slate-500">{f.help}</p>}
              </div>
            );
          case 'number':
            return (
              <div key={f.key} className={wide}>
                <Label f={f} htmlFor={id} />
                <input id={id} type="number" min={f.min} max={f.max} className={inputCls} value={v === undefined || v === null ? '' : Number(v)} onChange={(e) => set(f.key, e.target.value === '' ? 0 : Number(e.target.value))} />
                {f.help && <p className="mt-1.5 text-[12px] text-slate-500">{f.help}</p>}
              </div>
            );
          case 'boolean':
            return (
              <div key={f.key} className={`flex items-center ${wide}`}>
                <label className="flex cursor-pointer items-center gap-3">
                  <span className="relative">
                    <input type="checkbox" className="peer sr-only" checked={!!v} onChange={(e) => set(f.key, e.target.checked)} />
                    <span className="block h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-green peer-focus-visible:ring-4 peer-focus-visible:ring-blue/20" />
                    <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
                  </span>
                  <span className="text-[14px] font-semibold text-slate-700">{f.label}</span>
                </label>
              </div>
            );
          case 'select':
            return (
              <div key={f.key} className={wide}>
                <Label f={f} htmlFor={id} />
                <select id={id} className={inputCls} value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value)}>
                  {!f.options.includes(String(v ?? '')) && <option value={String(v ?? '')}>{String(v ?? '—')}</option>}
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
            );
          case 'color':
            return (
              <div key={f.key} className={wide}>
                <Label f={f} />
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={f.label}>
                  {paletteColors.map((c) => (
                    <button
                      type="button"
                      key={c}
                      role="radio"
                      aria-checked={v === c}
                      title={c}
                      onClick={() => set(f.key, c)}
                      className={`h-9 w-9 rounded-full border-4 transition ${v === c ? 'scale-110 border-slate-900' : 'border-white shadow'}`}
                      style={{ background: swatch[c] }}
                    />
                  ))}
                </div>
              </div>
            );
          case 'image':
            return (
              <div key={f.key} className={wide}>
                <ImageField f={f} id={id} value={String(v ?? '')} onChange={(nv) => set(f.key, nv)} />
              </div>
            );
          case 'strings':
            return (
              <div key={f.key} className={wide}>
                <StringsField f={f} value={v as string[]} onChange={(nv) => set(f.key, nv)} />
              </div>
            );
          case 'object':
            return (
              <fieldset key={f.key} className={`rounded-xl border border-slate-200 p-4 sm:p-5 ${wide}`}>
                <legend className="px-2 text-[13px] font-bold uppercase tracking-wider text-slate-500">{f.label}</legend>
                {f.help && <p className="mb-3 text-[12px] text-slate-500">{f.help}</p>}
                <FieldsEditor fields={f.fields} value={(v ?? {}) as Obj} onChange={(nv) => set(f.key, nv)} depth={depth + 1} idPrefix={id} />
              </fieldset>
            );
          case 'list':
            return (
              <div key={f.key} className={wide}>
                <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-slate-500">{f.label}</p>
                <ListEditor fields={f.fields} summary={f.summary} addLabel={f.addLabel} addToTop={f.addToTop} value={(v ?? []) as Obj[]} onChange={(nv) => set(f.key, nv)} depth={depth + 1} />
              </div>
            );
          case 'file':
            return (
              <div key={f.key} className="sm:col-span-2">
                <FileField f={f} id={id} value={String(v ?? '')} onChange={(nv) => set(f.key, nv)} />
              </div>
            );
          case 'blocks':
            return (
              <div key={f.key} className="sm:col-span-2">
                <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-slate-500">{f.label}</p>
                <ListEditor fields={[]} variants={f.variants} summary="heading" addLabel="Add a section" value={(v ?? []) as Obj[]} onChange={(nv) => set(f.key, nv)} depth={depth + 1} />
              </div>
            );
          case 'youtube':
            return (
              <div key={f.key} className={wide}>
                <Label f={f} htmlFor={id} />
                <input id={id} className={inputCls} value={String(v ?? '')} placeholder="https://youtu.be/…" onChange={(e) => set(f.key, youtubeId(e.target.value))} />
              </div>
            );
          default:
            return (
              <div key={f.key} className={wide}>
                <Label f={f} htmlFor={id} />
                <input id={id} type={f.type === 'date' ? 'date' : 'text'} className={inputCls} value={String(v ?? '')} onChange={(e) => set(f.key, e.target.value)} />
                {f.help && <p className="mt-1.5 text-[12px] text-slate-500">{f.help}</p>}
              </div>
            );
        }
      })}
    </div>
  );
}
