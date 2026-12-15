// One-time move to PanelKit: turns this site's content model (lib/admin/schema.ts)
// and its content files (content/**/*.json) into a PanelKit bundle.
//
//   node scripts/panelkit/export-bundle.mjs
//
// Writes:
//   scripts/panelkit/out/bundle.json  -> load it with PanelKit's `npm run import-bundle -w api`
//   scripts/panelkit/config.json      -> tells pull.mjs which content type goes to which file
//
// Needs Node 22.18+ (reads the TypeScript schema directly).
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { toPanelKit, toPanelKitField, unknownKeys } from './mapping.mjs';

const ROOT = process.cwd();
const HERE = path.join(ROOT, 'scripts', 'panelkit');
const SITE = {
  id: 'gyan-niketan',
  name: 'Gyan Niketan School',
  allowedOrigins: ['https://www.gyanniketan.in', 'https://gyanniketan.in', 'http://localhost:3000'],
};

const schema = await import(pathToFileURL(path.join(ROOT, 'lib', 'admin', 'schema.ts')).href);
const palette = schema.paletteColors;
const readJson = async (rel) => JSON.parse(await readFile(path.join(ROOT, rel), 'utf8'));

const types = [];
const entries = [];
const config = { siteId: SITE.id, types: {} };
const report = [];

/** Entry IDs must be 1–64 letters, numbers, - or _. */
const ENTRY_ID = /^[A-Za-z0-9_-]{1,64}$/;

function addType(id, name, kind, description, siteFields, pkFields) {
  types.push({ id, name, kind, ...(description ? { description: description.slice(0, 500) } : {}), fields: pkFields });
  return { siteFields, pkFields };
}

function check(where, fields, data) {
  for (const k of unknownKeys(fields, data)) report.push(`${where}: "${k}" is not in the schema (PanelKit would drop it)`);
}

/* Sections: a list root becomes a collection (one entry per item), an object root a single page. */
for (const s of schema.sections) {
  const content = await readJson(s.file);
  if (s.root.type === 'list') {
    const idField = s.root.fields.find((f) => f.key === 'id' && f.type === 'id');
    // The item's own "id" becomes the PanelKit entry ID, so it isn't a field there.
    const siteFields = s.root.fields.filter((f) => f !== idField);
    const pkFields = siteFields.map((f) => toPanelKitField(f, palette));
    addType(s.id, s.title, 'collection', s.description, siteFields, pkFields);
    config.types[s.id] = { kind: 'collection', file: s.file, ...(idField ? { idField: 'id' } : {}) };
    content.forEach((item, i) => {
      const { id, ...rest } = item;
      const entryId = idField ? String(id ?? '') : `${s.id}-${i + 1}`;
      if (!ENTRY_ID.test(entryId)) report.push(`${s.file}[${i}]: id "${entryId}" can't be a PanelKit ID`);
      check(`${s.file}[${i}]`, idField ? s.root.fields : siteFields, item);
      entries.push({ typeId: s.id, id: entryId, data: toPanelKit(pkFields, idField ? rest : item) });
    });
  } else {
    const pkFields = s.root.fields.map((f) => toPanelKitField(f, palette));
    addType(s.id, s.title, 'single', s.description, s.root.fields, pkFields);
    config.types[s.id] = { kind: 'single', file: s.file };
    check(s.file, s.root.fields, content);
    entries.push({ typeId: s.id, id: s.id, data: toPanelKit(pkFields, content) });
  }
}

/* Pages and stories: one file per item; the file name is the address. */
const slugField = (what) => ({
  type: 'text', key: 'slug', label: 'Web address', required: true,
  help: `Lowercase letters, numbers and dashes, e.g. hostel-life. ${what}`,
});
const folders = [
  { id: 'pages', name: 'Pages', dir: 'content/pages', fields: [slugField('The page opens at /hostel-life.'), ...schema.pageFields], keepSlug: true,
    description: 'Extra pages built from sections (About, Academics, Facilities…).' },
  { id: 'stories', name: 'Stories', dir: 'content/stories', fields: [slugField('The story opens at /stories/hostel-life.'), ...schema.storyFields], keepSlug: false,
    description: 'News stories and articles.' },
];
for (const fdr of folders) {
  const pkFields = fdr.fields.map((f) => toPanelKitField(f, palette));
  addType(fdr.id, fdr.name, 'collection', fdr.description, fdr.fields, pkFields);
  config.types[fdr.id] = { kind: 'collection', dir: fdr.dir, slugField: 'slug', keepSlug: fdr.keepSlug, reserved: schema.reservedSlugs };
  const files = (await readdir(path.join(ROOT, fdr.dir))).filter((f) => f.endsWith('.json')).sort();
  for (const file of files) {
    const slug = file.replace(/\.json$/, '');
    const data = { ...(await readJson(`${fdr.dir}/${file}`)) };
    data.slug = slug;
    check(`${fdr.dir}/${file}`, fdr.fields, data);
    entries.push({ typeId: fdr.id, id: slug, data: toPanelKit(pkFields, data) });
  }
}

await mkdir(path.join(HERE, 'out'), { recursive: true });
await writeFile(path.join(HERE, 'out', 'bundle.json'), JSON.stringify({ site: SITE, types, entries }, null, 2) + '\n');
await writeFile(path.join(HERE, 'config.json'), JSON.stringify(config, null, 2) + '\n');

console.log(`✓ ${types.length} content types, ${entries.length} entries -> scripts/panelkit/out/bundle.json`);
console.log('✓ scripts/panelkit/config.json');
if (report.length) {
  console.warn(`! ${report.length} thing(s) to look at:`);
  for (const r of report) console.warn(`  ${r}`);
  process.exitCode = 1;
}
