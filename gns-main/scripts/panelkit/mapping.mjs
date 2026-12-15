// Converts between this site's content files (content/*.json) and PanelKit.
// Shared by export-bundle.mjs (files -> PanelKit, once) and pull.mjs (PanelKit -> files, every build).
//
// The site stores images and files as plain URL strings; PanelKit stores
// { url, alt } / { url, name } objects so editors get alt text and previews.
// Everything else maps one-to-one.

/** This site's admin field definition -> PanelKit field definition. */
export function toPanelKitField(f, palette) {
  const base = { key: f.key, label: clip(f.label, 80) };
  if (f.required) base.required = true;
  if (f.help) base.help = clip(f.help, 500);
  switch (f.type) {
    case 'object':
      return { ...base, type: 'group', fields: f.fields.map((x) => toPanelKitField(x, palette)) };
    case 'list':
      return {
        ...base,
        type: 'list',
        fields: f.fields.map((x) => toPanelKitField(x, palette)),
        ...(f.summary ? { summary: f.summary } : {}),
      };
    case 'blocks':
      return {
        ...base,
        type: 'blocks',
        variants: Object.entries(f.variants).map(([key, v]) => ({
          key,
          label: clip(v.label, 80),
          ...(v.hint ? { hint: clip(v.hint, 300) } : {}),
          fields: v.fields.map((x) => toPanelKitField(x, palette)),
        })),
      };
    case 'select':
      return { ...base, type: 'select', options: f.options };
    case 'color':
      return { ...base, type: 'color', options: palette };
    case 'number':
      return { ...base, type: 'number', ...(f.min !== undefined ? { min: f.min } : {}), ...(f.max !== undefined ? { max: f.max } : {}) };
    default:
      // text, textarea, url, date, image, file, youtube, id, boolean, strings
      return { ...base, type: f.type };
  }
}

function clip(s, n) {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Site JSON value -> PanelKit entry data. Unknown keys are kept (and reported by the export). */
export function toPanelKit(fields, data) {
  if (!isObj(data)) return data;
  const out = { ...data };
  for (const f of fields) {
    if (!(f.key in data)) continue;
    out[f.key] = valueTo(f, data[f.key]);
  }
  return out;
}

function valueTo(f, v) {
  switch (f.type) {
    case 'image':
      return typeof v === 'string' ? (v ? { url: v, alt: '' } : null) : v;
    case 'file':
      return typeof v === 'string' ? (v ? { url: v, name: '' } : null) : v;
    case 'group':
      return toPanelKit(f.fields, v);
    case 'list':
      return Array.isArray(v) ? v.map((item) => toPanelKit(f.fields, item)) : v;
    case 'blocks':
      return Array.isArray(v) ? v.map((item) => toPanelKit(variantFields(f, item), item)) : v;
    default:
      return v;
  }
}

/** PanelKit entry data -> the site's JSON shape. Keys follow the field order. */
export function fromPanelKit(fields, data) {
  if (!isObj(data)) return data;
  const out = {};
  for (const f of fields) {
    if (f.key in data) out[f.key] = valueFrom(f, data[f.key]);
  }
  for (const [k, v] of Object.entries(data)) if (!(k in out)) out[k] = v;
  return out;
}

function valueFrom(f, v) {
  switch (f.type) {
    case 'image':
    case 'file':
      return isObj(v) ? (v.url ?? '') : v === null ? '' : v;
    case 'group':
      return fromPanelKit(f.fields, v);
    case 'list':
      return Array.isArray(v) ? v.map((item) => fromPanelKit(f.fields, item)) : v;
    case 'blocks':
      return Array.isArray(v)
        ? v.map((item) => ({ type: item.type, ...fromPanelKit(variantFields(f, item), item) })) // "type" first, like the site's files
        : v;
    default:
      return v;
  }
}

/** Fields of a block's kind. PanelKit lists variants in an array; the site's schema keys them in an object. */
function variantFields(f, item) {
  const v = f.variants;
  if (!v || !item?.type) return [];
  return (Array.isArray(v) ? v.find((x) => x.key === item.type) : v[item.type])?.fields ?? [];
}

/** Keys present in the data but not described by the fields (PanelKit would drop them). */
export function unknownKeys(fields, data, path = '') {
  if (!isObj(data)) return [];
  const known = new Map(fields.map((f) => [f.key, f]));
  const out = [];
  for (const [k, v] of Object.entries(data)) {
    const f = known.get(k);
    const p = path ? `${path}.${k}` : k;
    if (!f) { out.push(p); continue; }
    if (f.type === 'group') out.push(...unknownKeys(f.fields, v, p));
    if (f.type === 'list' && Array.isArray(v)) v.forEach((item, i) => out.push(...unknownKeys(f.fields, item, `${p}.${i}`)));
    if (f.type === 'blocks' && Array.isArray(v)) {
      v.forEach((item, i) => out.push(...unknownKeys([{ key: 'type', type: 'text' }, ...variantFields(f, item)], item, `${p}.${i}`)));
    }
  }
  return out;
}
