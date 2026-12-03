/**
 * Describes every editable content file for the /admin panel. The editor UI is
 * generated from these definitions, so adding a field here (and to the JSON
 * file) is all it takes to make it editable.
 */
export type Field =
  | { type: 'text' | 'textarea' | 'url' | 'date' | 'image' | 'color' | 'youtube' | 'id'; key: string; label: string; help?: string; required?: boolean; wide?: boolean }
  | { type: 'number'; key: string; label: string; help?: string; min?: number; max?: number; required?: boolean; wide?: boolean }
  | { type: 'boolean'; key: string; label: string; help?: string; required?: boolean; wide?: boolean }
  | { type: 'select'; key: string; label: string; options: string[]; help?: string; required?: boolean; wide?: boolean }
  | { type: 'strings'; key: string; label: string; help?: string; itemLabel?: string; required?: boolean; wide?: boolean }
  | { type: 'object'; key: string; label: string; fields: Field[]; help?: string; required?: boolean; wide?: boolean }
  | { type: 'list'; key: string; label: string; fields: Field[]; summary: string; addLabel?: string; addToTop?: boolean; help?: string; required?: boolean; wide?: boolean };

export type Section = {
  id: string;
  file: string;
  title: string;
  description: string;
  preview: string;
  group: 'Updates' | 'Admissions' | 'School life' | 'Site';
  /** Root of the file: an object with fields, or a list. */
  root: { type: 'object'; fields: Field[] } | { type: 'list'; fields: Field[]; summary: string; addLabel?: string; addToTop?: boolean };
};

const colors = ['blue', 'green', 'purple', 'pink', 'yellow', 'coral', 'navy'];
const t = (key: string, label: string, extra: Partial<Field> = {}) => ({ type: 'text', key, label, ...extra }) as Field;
const ta = (key: string, label: string, extra: Partial<Field> = {}) => ({ type: 'textarea', key, label, wide: true, ...extra }) as Field;

export const sections: Section[] = [
  {
    id: 'notices',
    file: 'content/notices.json',
    title: 'Notice board',
    description: 'Circulars and announcements. Pinned notices stay on top and show on the homepage.',
    preview: '/notices/',
    group: 'Updates',
    root: {
      type: 'list',
      summary: 'title',
      addLabel: 'Post a notice',
      addToTop: true,
      fields: [
        { type: 'id', key: 'id', label: 'ID' },
        t('title', 'Title', { required: true, wide: true }),
        { type: 'date', key: 'date', label: 'Date', required: true },
        { type: 'select', key: 'category', label: 'Category', options: ['General', 'Admissions', 'Academic', 'Exam', 'Holiday', 'Event'] },
        ta('body', 'Details'),
        { type: 'boolean', key: 'pinned', label: 'Pin to top' },
        { type: 'url', key: 'link', label: 'Link (optional)', help: 'A page like /admissions or a full https:// link' },
      ],
    },
  },
  {
    id: 'events',
    file: 'content/events.json',
    title: 'News & events',
    description: 'Upcoming events appear on the homepage and the News & Events page.',
    preview: '/news-events/',
    group: 'Updates',
    root: {
      type: 'list',
      summary: 'title',
      addLabel: 'Add an event',
      fields: [
        { type: 'id', key: 'id', label: 'ID' },
        t('title', 'Title', { required: true, wide: true }),
        { type: 'date', key: 'date', label: 'Date', required: true },
        { type: 'select', key: 'type', label: 'Type', options: ['Event', 'Academic', 'Sports', 'Notice'] },
        ta('desc', 'Short description'),
      ],
    },
  },
  {
    id: 'calendar',
    file: 'content/calendar.json',
    title: 'Academic calendar',
    description: 'Exams, holidays and events for the session.',
    preview: '/calendar/',
    group: 'Updates',
    root: {
      type: 'object',
      fields: [
        t('session', 'Session', { required: true }),
        ta('note', 'Note shown at the top'),
        {
          type: 'list',
          key: 'items',
          label: 'Dates',
          summary: 'title',
          addLabel: 'Add a date',
          wide: true,
          fields: [
            { type: 'id', key: 'id', label: 'ID' },
            t('title', 'Title', { required: true, wide: true }),
            { type: 'date', key: 'date', label: 'Start date', help: 'Leave empty if only the month is known' },
            { type: 'date', key: 'end', label: 'End date (optional)' },
            t('label', 'Month label', { help: 'Used when there is no exact date, e.g. “October”' }),
            { type: 'select', key: 'category', label: 'Category', options: ['Academic', 'Holiday', 'Exam', 'Event', 'PTM'] },
          ],
        },
      ],
    },
  },
  {
    id: 'admissions',
    file: 'content/admissions.json',
    title: 'Admissions',
    description: 'Process, documents and age rules on the admissions page.',
    preview: '/admissions/',
    group: 'Admissions',
    root: {
      type: 'object',
      fields: [
        ta('intro', 'Introduction'),
        t('classesOpen', 'Classes open'),
        { type: 'list', key: 'steps', label: 'Steps', summary: 'title', addLabel: 'Add a step', wide: true, fields: [t('title', 'Title', { required: true }), ta('desc', 'Description')] },
        { type: 'strings', key: 'documents', label: 'Documents required', itemLabel: 'Document', wide: true },
        t('ageCutoff', 'Age cut-off (MM-DD)', { help: 'Date in the admission year on which age is counted, e.g. 03-31' }),
        ta('ageNote', 'Age note'),
        {
          type: 'list',
          key: 'ageRules',
          label: 'Minimum ages',
          summary: 'className',
          addLabel: 'Add a class',
          wide: true,
          fields: [t('className', 'Class', { required: true }), { type: 'number', key: 'minAge', label: 'Minimum age (years)', min: 1, max: 20 }],
        },
      ],
    },
  },
  {
    id: 'fees',
    file: 'content/fees.json',
    title: 'Fees',
    description: 'Annual fee table on the Fees and Admissions pages.',
    preview: '/fees/',
    group: 'Admissions',
    root: {
      type: 'object',
      fields: [
        t('session', 'Session'),
        ta('note', 'Note'),
        ta('paymentNote', 'Payment note'),
        {
          type: 'list',
          key: 'rows',
          label: 'Fee rows',
          summary: 'level',
          addLabel: 'Add a row',
          wide: true,
          fields: [t('level', 'Level', { required: true }), t('classes', 'Classes'), { type: 'number', key: 'annual', label: 'Annual fee (₹)', min: 0 }],
        },
      ],
    },
  },
  {
    id: 'transport',
    file: 'content/transport.json',
    title: 'Transport',
    description: 'Bus routes and transport details.',
    preview: '/fees/#transport',
    group: 'Admissions',
    root: {
      type: 'object',
      fields: [
        ta('intro', 'Introduction'),
        t('annualFee', 'Transport fee'),
        { type: 'strings', key: 'features', label: 'Highlights', itemLabel: 'Highlight', wide: true },
        {
          type: 'list',
          key: 'routes',
          label: 'Routes',
          summary: 'name',
          addLabel: 'Add a route',
          wide: true,
          fields: [t('name', 'Route name', { required: true }), { type: 'strings', key: 'stops', label: 'Stops', itemLabel: 'Stop', wide: true }, t('note', 'Note', { wide: true })],
        },
        ta('contactNote', 'Contact note'),
      ],
    },
  },
  {
    id: 'faqs',
    file: 'content/faqs.json',
    title: 'FAQs',
    description: 'Questions on the FAQ and Admissions pages.',
    preview: '/faq/',
    group: 'Admissions',
    root: {
      type: 'list',
      summary: 'q',
      addLabel: 'Add a question',
      fields: [
        t('q', 'Question', { required: true, wide: true }),
        ta('a', 'Answer', { required: true }),
        { type: 'select', key: 'category', label: 'Category', options: ['General', 'Admissions', 'Academics', 'Fees', 'Hostel', 'Transport'] },
      ],
    },
  },
  {
    id: 'results',
    file: 'content/results.json',
    title: 'Results & achievers',
    description: 'Board results and toppers wall.',
    preview: '/results/',
    group: 'School life',
    root: {
      type: 'object',
      fields: [
        ta('intro', 'Introduction'),
        { type: 'list', key: 'highlights', label: 'Highlights', summary: 'label', addLabel: 'Add a highlight', wide: true, fields: [t('value', 'Value (e.g. 98%)'), t('label', 'Label')] },
        {
          type: 'list',
          key: 'years',
          label: 'Results by year',
          summary: 'year',
          addLabel: 'Add a result year',
          addToTop: true,
          wide: true,
          fields: [
            t('year', 'Year', { required: true }),
            t('className', 'Class (e.g. Class XII)', { required: true }),
            t('passRate', 'Pass rate (optional)'),
            {
              type: 'list',
              key: 'toppers',
              label: 'Toppers',
              summary: 'name',
              addLabel: 'Add a topper',
              wide: true,
              fields: [t('name', 'Name', { required: true }), t('score', 'Score (e.g. 97.6%)'), t('stream', 'Stream (optional)'), { type: 'image', key: 'photo', label: 'Photo (optional)' }],
            },
          ],
        },
      ],
    },
  },
  {
    id: 'gallery',
    file: 'content/gallery.json',
    title: 'Gallery',
    description: 'Photo albums and YouTube videos.',
    preview: '/gallery/',
    group: 'School life',
    root: {
      type: 'object',
      fields: [
        {
          type: 'list',
          key: 'albums',
          label: 'Albums',
          summary: 'title',
          addLabel: 'Create an album',
          addToTop: true,
          wide: true,
          fields: [
            { type: 'id', key: 'id', label: 'ID' },
            t('title', 'Album title', { required: true }),
            { type: 'date', key: 'date', label: 'Date' },
            { type: 'image', key: 'cover', label: 'Cover photo' },
            { type: 'list', key: 'images', label: 'Photos', summary: 'caption', addLabel: 'Add a photo', wide: true, fields: [{ type: 'image', key: 'src', label: 'Photo', required: true }, t('caption', 'Caption')] },
          ],
        },
        {
          type: 'list',
          key: 'videos',
          label: 'Videos',
          summary: 'title',
          addLabel: 'Add a YouTube video',
          wide: true,
          fields: [{ type: 'youtube', key: 'youtubeId', label: 'YouTube link or ID', required: true }, t('title', 'Title', { required: true })],
        },
      ],
    },
  },
  {
    id: 'alumni',
    file: 'content/alumni.json',
    title: 'Alumni',
    description: 'GYANOBA introduction and alumni stories.',
    preview: '/alumni/',
    group: 'School life',
    root: {
      type: 'object',
      fields: [
        ta('intro', 'Introduction'),
        t('count', 'Alumni count (e.g. 5,000+)'),
        {
          type: 'list',
          key: 'stories',
          label: 'Stories',
          summary: 'name',
          addLabel: 'Add a story',
          wide: true,
          fields: [t('name', 'Name', { required: true }), t('batch', 'Batch (year)'), t('role', 'Now (e.g. Engineer at …)'), ta('quote', 'Quote', { required: true }), { type: 'image', key: 'photo', label: 'Photo (optional)' }],
        },
      ],
    },
  },
  {
    id: 'campus',
    file: 'content/campus.json',
    title: 'Campus tour',
    description: 'Hotspots on the interactive campus map.',
    preview: '/campus-tour/',
    group: 'School life',
    root: {
      type: 'object',
      fields: [
        ta('intro', 'Introduction'),
        {
          type: 'list',
          key: 'spots',
          label: 'Map spots',
          summary: 'label',
          addLabel: 'Add a spot',
          wide: true,
          fields: [
            { type: 'id', key: 'id', label: 'ID' },
            t('label', 'Name', { required: true }),
            { type: 'color', key: 'color', label: 'Colour' },
            { type: 'number', key: 'x', label: 'Position across (0–100%)', min: 0, max: 100 },
            { type: 'number', key: 'y', label: 'Position down (0–100%)', min: 0, max: 100 },
            ta('desc', 'Description'),
            { type: 'image', key: 'image', label: 'Photo' },
            { type: 'url', key: 'link', label: 'Link' },
          ],
        },
      ],
    },
  },
  {
    id: 'dayinlife',
    file: 'content/dayinlife.json',
    title: 'A day at Gyan Niketan',
    description: 'The scroll story of a school day.',
    preview: '/a-day-at-gyan-niketan/',
    group: 'School life',
    root: {
      type: 'object',
      fields: [
        ta('intro', 'Introduction'),
        {
          type: 'list',
          key: 'moments',
          label: 'Moments',
          summary: 'title',
          addLabel: 'Add a moment',
          wide: true,
          fields: [t('time', 'Time'), t('title', 'Title', { required: true }), ta('desc', 'Description'), { type: 'image', key: 'image', label: 'Photo' }, { type: 'color', key: 'color', label: 'Colour' }],
        },
      ],
    },
  },
  {
    id: 'home',
    file: 'content/home.json',
    title: 'Homepage',
    description: 'Hero slides and the “By the numbers” facts.',
    preview: '/',
    group: 'Site',
    root: {
      type: 'object',
      fields: [
        {
          type: 'list',
          key: 'slides',
          label: 'Hero slides',
          summary: 'line1',
          addLabel: 'Add a slide',
          wide: true,
          fields: [{ type: 'image', key: 'image', label: 'Photo', required: true }, t('alt', 'Photo description (for screen readers)', { wide: true }), t('line1', 'Headline line 1'), t('line2', 'Headline line 2')],
        },
        {
          type: 'list',
          key: 'facts',
          label: 'Facts & figures',
          summary: 'label',
          addLabel: 'Add a fact',
          wide: true,
          fields: [
            { type: 'number', key: 'value', label: 'Number' },
            t('suffix', 'Suffix (e.g. +, %)'),
            t('label', 'Label', { required: true }),
            { type: 'boolean', key: 'plain', label: 'Show as-is (no count-up, e.g. a year)' },
          ],
        },
      ],
    },
  },
  {
    id: 'settings',
    file: 'content/settings.json',
    title: 'Settings',
    description: 'Contact details, timings, announcement bar, admissions status and form delivery.',
    preview: '/contact/',
    group: 'Site',
    root: {
      type: 'object',
      fields: [
        {
          type: 'object',
          key: 'announcement',
          label: 'Announcement pop-up',
          wide: true,
          fields: [
            { type: 'boolean', key: 'enabled', label: 'Show announcement' },
            ta('text', 'Message'),
            { type: 'url', key: 'link', label: 'Link' },
            t('linkLabel', 'Link text'),
          ],
        },
        {
          type: 'object',
          key: 'admissions',
          label: 'Admissions',
          wide: true,
          fields: [
            { type: 'boolean', key: 'open', label: 'Admissions open' },
            t('session', 'Session (e.g. 2026–27)'),
            { type: 'date', key: 'deadline', label: 'Last date' },
            { type: 'url', key: 'applyUrl', label: 'Online application link' },
          ],
        },
        t('name', 'School name', { required: true }),
        t('tagline', 'Tagline'),
        t('phone', 'Phone', { required: true }),
        t('phoneAlt', 'Alternate phone'),
        t('email', 'Email', { required: true }),
        t('whatsapp', 'WhatsApp number (with country code, digits only)'),
        ta('address', 'Address'),
        { type: 'url', key: 'mapUrl', label: 'Google Maps link' },
        { type: 'url', key: 'erpUrl', label: 'ERP login link' },
        { type: 'url', key: 'feesUrl', label: 'Online fee payment link' },
        {
          type: 'object',
          key: 'social',
          label: 'Social media',
          wide: true,
          fields: [{ type: 'url', key: 'facebook', label: 'Facebook' }, { type: 'url', key: 'instagram', label: 'Instagram' }, { type: 'url', key: 'youtube', label: 'YouTube' }],
        },
        { type: 'list', key: 'timings', label: 'School timings', summary: 'label', addLabel: 'Add a row', wide: true, fields: [t('label', 'Days'), t('value', 'Time')] },
        {
          type: 'object',
          key: 'forms',
          label: 'Form delivery',
          wide: true,
          fields: [
            t('web3formsKey', 'Web3Forms access key', {
              wide: true,
              help: 'Get a free key at web3forms.com using the school email. With a key, enquiry forms are emailed to you directly; without one, they open the visitor’s email app.',
            }),
          ],
        },
      ],
    },
  },
];

export const paletteColors = colors;

/** Default value for a new item built from its fields. */
export function blank(fields: Field[]): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const f of fields) {
    switch (f.type) {
      case 'id':
        o[f.key] = Math.random().toString(36).slice(2, 9);
        break;
      case 'date':
        o[f.key] = f.required ? new Date().toISOString().slice(0, 10) : '';
        break;
      case 'number':
        o[f.key] = 0;
        break;
      case 'boolean':
        o[f.key] = false;
        break;
      case 'select':
        o[f.key] = f.options[0];
        break;
      case 'color':
        o[f.key] = 'blue';
        break;
      case 'strings':
      case 'list':
        o[f.key] = [];
        break;
      case 'object':
        o[f.key] = blank(f.fields);
        break;
      default:
        o[f.key] = '';
    }
  }
  return o;
}

/** Collects "Label is required" messages for empty required fields. */
export function validate(fields: Field[], value: unknown, path = ''): string[] {
  const errs: string[] = [];
  const obj = (value ?? {}) as Record<string, unknown>;
  for (const f of fields) {
    const v = obj[f.key];
    const where = path ? `${path} › ${f.label}` : f.label;
    if (f.required && (v === undefined || v === null || (typeof v === 'string' && !v.trim()))) errs.push(`${where} is required`);
    if (f.type === 'object') errs.push(...validate(f.fields, v, where));
    if (f.type === 'list' && Array.isArray(v))
      v.forEach((item, i) => errs.push(...validate(f.fields, item, `${where} #${i + 1}`)));
  }
  return errs;
}
