import fs from 'node:fs';
import path from 'node:path';

/** "GNS Stories" blog posts stored as content/stories/<slug>.json (editable in /admin → Stories). */
export type Story = {
  slug: string;
  title: string;
  titleHi?: string;
  date: string;
  author: string;
  category: string;
  cover: string;
  excerpt: string;
  excerptHi?: string;
  body: string;
  bodyHi?: string;
  draft?: boolean;
};

const dir = path.join(process.cwd(), 'content', 'stories');

function read(file: string): Story | null {
  const slug = file.replace(/\.json$/, '');
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  try {
    const s = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as Story;
    return { ...s, slug };
  } catch {
    return null;
  }
}

/** Published stories, newest first. */
export function allStories(): Story[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map(read)
    .filter((s): s is Story => !!s && !s.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getStory(slug: string) {
  return allStories().find((s) => s.slug === slug) ?? null;
}

/** Rough reading time in minutes. */
export const readingTime = (s: Story) => Math.max(1, Math.round(s.body.split(/\s+/).length / 200));

/** The fields story cards need (keeps full bodies out of client bundles). */
export const toCard = (s: Story) => ({
  slug: s.slug, title: s.title, titleHi: s.titleHi, date: s.date, category: s.category, cover: s.cover, excerpt: s.excerpt, excerptHi: s.excerptHi, minutes: readingTime(s),
});
