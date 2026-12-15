import fs from 'node:fs';
import path from 'node:path';

/** Block-based pages stored as content/pages/<slug>.json (editable in /admin → Pages). */
export type Button = { label: string; href: string };
export type Block =
  | { type: 'text'; eyebrow: string; heading: string; body: string; image: string; imageSide: 'left' | 'right'; buttons: Button[]; tone: string }
  | { type: 'cards'; eyebrow: string; heading: string; intro: string; style: 'colour' | 'photo' | 'plain'; columns: string; tone: string; items: { title: string; subtitle: string; text: string; image: string; link: string }[] }
  | { type: 'stats'; items: { value: string; label: string }[] }
  | { type: 'checklist'; eyebrow: string; heading: string; intro: string; tone: string; items: string[] }
  | { type: 'quote'; eyebrow: string; heading: string; quote: string; name: string; role: string; image: string; text: string; color: string }
  | { type: 'people'; eyebrow: string; heading: string; intro: string; items: { name: string; role: string; text: string; photo: string }[] }
  | { type: 'rows'; eyebrow: string; heading: string; intro: string; items: { id?: string; title: string; subtitle: string; text: string; image: string }[] }
  | { type: 'table'; heading: string; rows: { label: string; value: string }[]; note: string }
  | { type: 'cta'; heading: string; text: string; buttons: Button[]; color: string }
  | { type: 'form'; heading: string; text: string; variant: 'contact' | 'careers' | 'admission' }
  | { type: 'file'; heading: string; text: string; file: string; label: string };

export type Page = {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  hero: { eyebrow: string; intro: string; color: string };
  showInFooter?: boolean;
  blocks: Block[];
  /** Optional Hindi version shown when visitors switch language. */
  hi?: { title?: string; eyebrow?: string; intro?: string; blocks?: Block[] };
};

const dir = path.join(process.cwd(), 'content', 'pages');

export function pageSlugs(): string[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''));
}

export function getPage(slug: string): Page | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(dir, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  const p = JSON.parse(fs.readFileSync(file, 'utf8')) as Page;
  return { ...p, slug, blocks: Array.isArray(p.blocks) ? p.blocks : [] };
}

export function footerPages() {
  return pageSlugs()
    .map(getPage)
    .filter((p): p is Page => !!p && !!p.showInFooter);
}
