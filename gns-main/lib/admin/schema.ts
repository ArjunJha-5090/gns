/**
 * Describes every editable content file for the /admin panel. The editor UI is
 * generated from these definitions, so adding a field here (and to the JSON
 * file) is all it takes to make it editable.
 */
export type Field =
  | { type: 'text' | 'textarea' | 'url' | 'date' | 'image' | 'file' | 'color' | 'youtube' | 'id'; key: string; label: string; help?: string; required?: boolean; wide?: boolean }
  | { type: 'number'; key: string; label: string; help?: string; min?: number; max?: number; required?: boolean; wide?: boolean }
  | { type: 'boolean'; key: string; label: string; help?: string; required?: boolean; wide?: boolean }
  | { type: 'select'; key: string; label: string; options: string[]; help?: string; required?: boolean; wide?: boolean }
  | { type: 'strings'; key: string; label: string; help?: string; itemLabel?: string; required?: boolean; wide?: boolean }
  | { type: 'object'; key: string; label: string; fields: Field[]; help?: string; required?: boolean; wide?: boolean }
  | { type: 'list'; key: string; label: string; fields: Field[]; summary: string; addLabel?: string; addToTop?: boolean; help?: string; required?: boolean; wide?: boolean }
  | { type: 'blocks'; key: string; label: string; variants: Record<string, Variant>; help?: string; required?: boolean; wide?: boolean };

/** One kind of page block: its label in the "Add block" menu and its fields. */
export type Variant = { label: string; hint: string; fields: Field[] };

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
/** Optional Hindi twin of a text field, shown when visitors switch to हिन्दी. */
const hi = (key: string, label: string, long = false) =>
  ({ type: long ? 'textarea' : 'text', key: `${key}Hi`, label: `${label} (हिन्दी)`, wide: long, help: long ? 'Optional. Shown when visitors switch the site to Hindi; leave empty to show the English text.' : undefined }) as Field;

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
        { type: 'date', key: 'publishOn', label: 'Show from (optional)', help: 'Schedule a notice: it stays hidden until this day.' },
        { type: 'date', key: 'expiresOn', label: 'Hide after (optional)', help: 'The notice disappears automatically after this day.' },
        hi('title', 'Title'),
        hi('body', 'Details', true),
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
        { type: 'image', key: 'image', label: 'Photo (optional)', help: 'Shown on the event card' },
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
        { type: 'number', key: 'admissionFee', label: 'One-time admission fee (₹)', min: 0, help: 'Used by the fee calculator. 0 = not shown.' },
        { type: 'number', key: 'hostelAnnual', label: 'Hostel fee per year (₹)', min: 0, help: 'Used by the fee calculator. 0 = “ask the office”.' },
        { type: 'select', key: 'installments', label: 'Paid in how many instalments', options: ['4', '1', '2', '3', '12'] },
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
          fields: [t('name', 'Route name', { required: true }), { type: 'number', key: 'fee', label: 'Bus fee per year (₹)', min: 0, help: 'For the fee calculator. 0 = “ask the office”.' }, { type: 'strings', key: 'stops', label: 'Stops', itemLabel: 'Stop', wide: true }, t('note', 'Note', { wide: true })],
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
    description: 'Every section of the homepage: slides, intro, pillars, journey, stories, discover tabs and more. Fields marked (हिन्दी) are shown in Hindi mode.',
    preview: '/',
    group: 'Site',
    root: {
      type: 'object',
      fields: [
        {
          type: 'object',
          key: 'show',
          label: 'Show or hide sections',
          wide: true,
          fields: [
            { type: 'boolean', key: 'pillars', label: 'Four pillars' },
            { type: 'boolean', key: 'journey', label: 'Learning journey' },
            { type: 'boolean', key: 'stories', label: 'Community voices' },
            { type: 'boolean', key: 'anniversary', label: '40 years band' },
            { type: 'boolean', key: 'facts', label: 'Facts & figures' },
            { type: 'boolean', key: 'discover', label: 'Discover & experience' },
            { type: 'boolean', key: 'reviews', label: 'Reviews' },
            { type: 'boolean', key: 'blog', label: 'GNS Stories' },
            { type: 'boolean', key: 'notices', label: 'Latest notices' },
            { type: 'boolean', key: 'news', label: 'News & events' },
            { type: 'boolean', key: 'cta', label: 'Admissions band' },
          ],
        },
        {
          type: 'list',
          key: 'slides',
          label: 'Hero slides',
          summary: 'line1',
          addLabel: 'Add a slide',
          wide: true,
          fields: [{ type: 'image', key: 'image', label: 'Photo', required: true }, t('alt', 'Photo description (for screen readers)', { wide: true }), t('line1', 'Headline line 1'), t('line2', 'Headline line 2'), hi('line1', 'Line 1'), hi('line2', 'Line 2')],
        },
        { type: 'object', key: 'intro', label: 'Intro statement', wide: true, fields: [ta('text', 'Statement', { help: 'Words light up one by one as visitors scroll.' }), hi('text', 'Statement', true)] },
        { type: 'object', key: 'marquee', label: 'Moving words', wide: true, fields: [{ type: 'strings', key: 'top', label: 'Big words (top)', itemLabel: 'Word', wide: true }, { type: 'strings', key: 'bottom', label: 'Outline words (lower)', itemLabel: 'Word', wide: true }] },
        {
          type: 'object',
          key: 'values',
          label: 'Values introduction',
          wide: true,
          fields: [t('eyebrow', 'Small label'), hi('eyebrow', 'Small label'), t('heading', 'Heading'), hi('heading', 'Heading'), ta('text', 'Text'), hi('text', 'Text', true), { type: 'image', key: 'image', label: 'Photo' }, t('pillarsHeading', 'Pillars heading'), hi('pillarsHeading', 'Pillars heading')],
        },
        {
          type: 'list',
          key: 'pillars',
          label: 'Pillars',
          summary: 'title',
          addLabel: 'Add a pillar',
          wide: true,
          fields: [t('title', 'Title', { required: true }), hi('title', 'Title'), ta('text', 'Text'), hi('text', 'Text', true), { type: 'image', key: 'image', label: 'Photo' }, { type: 'color', key: 'color', label: 'Colour' }],
        },
        {
          type: 'object',
          key: 'journey',
          label: 'Learning journey',
          wide: true,
          fields: [
            t('eyebrow', 'Small label'),
            hi('eyebrow', 'Small label'),
            t('heading', 'Heading'),
            hi('heading', 'Heading'),
            ta('text', 'Text'),
            hi('text', 'Text', true),
            {
              type: 'list',
              key: 'stages',
              label: 'Stages',
              summary: 'title',
              addLabel: 'Add a stage',
              wide: true,
              fields: [t('title', 'Title', { required: true }), hi('title', 'Title'), t('grades', 'Classes (e.g. Class I – V)'), ta('text', 'Text'), hi('text', 'Text', true), { type: 'image', key: 'image', label: 'Photo' }, { type: 'url', key: 'link', label: 'Link' }, { type: 'color', key: 'color', label: 'Colour' }],
            },
          ],
        },
        {
          type: 'list',
          key: 'stories',
          label: 'Community voices',
          summary: 'tab',
          addLabel: 'Add a voice',
          wide: true,
          fields: [t('tab', 'Tab label', { required: true }), hi('tab', 'Tab label'), t('name', 'Title'), hi('name', 'Title'), t('role', 'Role'), hi('role', 'Role'), ta('quote', 'Quote', { required: true }), hi('quote', 'Quote', true), { type: 'image', key: 'image', label: 'Photo' }, { type: 'url', key: 'link', label: 'Link' }],
        },
        {
          type: 'list',
          key: 'discover',
          label: 'Discover & experience tabs',
          summary: 'title',
          addLabel: 'Add a tab',
          wide: true,
          fields: [t('title', 'Title', { required: true }), hi('title', 'Title'), t('sub', 'Subtitle'), ta('text', 'Text'), hi('text', 'Text', true), { type: 'image', key: 'image', label: 'Photo' }, { type: 'url', key: 'link', label: 'Link' }, t('cta', 'Link text'), { type: 'color', key: 'color', label: 'Colour' }],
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
            hi('label', 'Label'),
            { type: 'boolean', key: 'plain', label: 'Show as-is (no count-up, e.g. a year)' },
          ],
        },
        { type: 'object', key: 'cta', label: 'Admissions band', wide: true, fields: [t('heading', 'Heading'), hi('heading', 'Heading'), ta('text', 'Text'), hi('text', 'Text', true)] },
      ],
    },
  },
  {
    id: 'menu',
    file: 'content/menu.json',
    title: 'Main menu',
    description: 'The groups and links in the full-screen menu. Drag to reorder; new pages need a link here to appear in the menu.',
    preview: '/',
    group: 'Site',
    root: {
      type: 'object',
      fields: [
        {
          type: 'list',
          key: 'groups',
          label: 'Menu groups',
          summary: 'label',
          addLabel: 'Add a group',
          wide: true,
          fields: [
            t('label', 'Group name', { required: true }),
            hi('label', 'Group name'),
            { type: 'url', key: 'href', label: 'Group link', required: true },
            { type: 'list', key: 'children', label: 'Links', summary: 'label', addLabel: 'Add a link', wide: true, fields: [t('label', 'Link text', { required: true }), hi('label', 'Link text'), { type: 'url', key: 'href', label: 'Link', required: true, help: 'A page like /about or a full https:// link' }] },
          ],
        },
      ],
    },
  },
  {
    id: 'timeline',
    file: 'content/timeline.json',
    title: '40 years & memories',
    description: 'The anniversary timeline and the memory wall. Memories sent through the website arrive by email — copy the best ones here.',
    preview: '/40-years/',
    group: 'School life',
    root: {
      type: 'object',
      fields: [
        t('heading', 'Page title'),
        hi('heading', 'Page title'),
        ta('intro', 'Introduction'),
        hi('intro', 'Introduction', true),
        {
          type: 'list',
          key: 'milestones',
          label: 'Milestones',
          summary: 'year',
          addLabel: 'Add a milestone',
          wide: true,
          fields: [t('year', 'Year or label', { required: true }), t('title', 'Title', { required: true }), hi('title', 'Title'), ta('text', 'Text'), hi('text', 'Text', true), { type: 'image', key: 'image', label: 'Photo' }, { type: 'color', key: 'color', label: 'Colour' }],
        },
        ta('memoriesIntro', 'Memory wall introduction'),
        hi('memoriesIntro', 'Memory wall introduction', true),
        {
          type: 'list',
          key: 'memories',
          label: 'Memories on the wall',
          summary: 'name',
          addLabel: 'Add a memory',
          addToTop: true,
          wide: true,
          fields: [t('name', 'Name', { required: true }), t('batch', 'Batch or connection (e.g. Class of 1998)'), ta('text', 'Memory', { required: true })],
        },
      ],
    },
  },
  {
    id: 'reviews',
    file: 'content/reviews.json',
    title: 'Reviews & testimonials',
    description: 'Parent and student testimonials on the homepage, and links to your Google reviews.',
    preview: '/#reviews-heading',
    group: 'School life',
    root: {
      type: 'object',
      fields: [
        t('heading', 'Heading'),
        hi('heading', 'Heading'),
        { type: 'url', key: 'googleUrl', label: 'Google reviews link', help: 'Your Google Business Profile or Maps page.' },
        { type: 'url', key: 'writeReviewUrl', label: '“Write a review” link', help: 'From Google Business Profile → “Ask for reviews”.' },
        t('rating', 'Google rating (e.g. 4.7)', { help: 'Copy it from Google. Leave empty to hide.' }),
        t('count', 'Number of Google reviews'),
        {
          type: 'list',
          key: 'items',
          label: 'Testimonials',
          summary: 'name',
          addLabel: 'Add a testimonial',
          wide: true,
          help: 'Only publish real words from real people, with their permission.',
          fields: [
            t('name', 'Name', { required: true }),
            t('relation', 'Who (e.g. Parent of a Class V student)'),
            ta('text', 'What they said', { required: true }),
            { type: 'number', key: 'stars', label: 'Stars (0 to hide)', min: 0, max: 5 },
            { type: 'select', key: 'source', label: 'Source', options: ['Google', 'Parent', 'Student', 'Alumni'] },
            { type: 'image', key: 'photo', label: 'Photo (optional)' },
            { type: 'youtube', key: 'youtubeId', label: 'Video testimonial (YouTube, optional)' },
          ],
        },
      ],
    },
  },
  {
    id: 'visit',
    file: 'content/visit.json',
    title: 'Campus visits',
    description: 'Times parents can pick on the “Book a campus visit” page. School holidays from the calendar are closed automatically.',
    preview: '/visit/',
    group: 'Admissions',
    root: {
      type: 'object',
      fields: [
        t('heading', 'Page title'),
        ta('intro', 'Introduction'),
        hi('intro', 'Introduction', true),
        { type: 'strings', key: 'slots', label: 'Times on weekdays', itemLabel: 'Time (e.g. 11:00 AM)', wide: true },
        { type: 'strings', key: 'saturdaySlots', label: 'Times on Saturdays', itemLabel: 'Time', wide: true },
        { type: 'number', key: 'minDaysAhead', label: 'Earliest booking (days from today)', min: 0, max: 30 },
        { type: 'number', key: 'maxDaysAhead', label: 'Latest booking (days from today)', min: 7, max: 180 },
        { type: 'strings', key: 'blockedDates', label: 'Extra closed days (YYYY-MM-DD)', itemLabel: 'Date', wide: true, help: 'For fully booked days or events.' },
        ta('note', 'Note at the bottom'),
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
          key: 'ai',
          label: 'Gyanis AI assistant',
          wide: true,
          fields: [
            { type: 'boolean', key: 'enabled', label: 'Use AI answers (turn off to show the simple question list only)' },
            ta('extraInfo', 'Extra things Gyanis should know', {
              wide: true,
              help: 'Anything not on the website yet, e.g. “Uniform shop: Rana Garments, Gola Road” or “Holiday homework is on the ERP”. Gyanis also reads every page, notice, fee and calendar entry automatically.',
            }),
          ],
        },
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
      case 'blocks':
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
    if (f.type === 'blocks' && Array.isArray(v))
      v.forEach((item, i) => {
        const vr = f.variants[(item as { type?: string })?.type ?? ''];
        if (vr) errs.push(...validate(vr.fields, item, `${where} #${i + 1}`));
      });
  }
  return errs;
}

/* ------------------------------------------------------------ pages */

const btns: Field = { type: 'list', key: 'buttons', label: 'Buttons', summary: 'label', addLabel: 'Add a button', wide: true, fields: [t('label', 'Button text', { required: true }), { type: 'url', key: 'href', label: 'Link', required: true, help: 'A page like /admissions, a full https:// link, or an uploaded file' }] };
const tone: Field = { type: 'select', key: 'tone', label: 'Background', options: ['white', 'mist', 'navy'] };
const fillColor: Field = { type: 'select', key: 'color', label: 'Colour', options: ['yellow', 'blue', 'navy', 'purple', 'green', 'coral', 'pink'] };
const md = 'Write plain text. Leave an empty line between paragraphs. Start a line with "## " for a heading or "- " for a bullet. Use **bold** and [link text](/page).';

export const blockVariants: Record<string, Variant> = {
  text: {
    label: 'Text (with optional photo)',
    hint: 'Paragraphs, headings and bullet points, with an optional photo beside them',
    fields: [t('eyebrow', 'Small label above'), t('heading', 'Heading'), ta('body', 'Text', { help: md }), { type: 'image', key: 'image', label: 'Photo (optional)' }, { type: 'select', key: 'imageSide', label: 'Photo side', options: ['right', 'left'] }, tone, btns],
  },
  cards: {
    label: 'Cards',
    hint: 'A grid of coloured, photo or plain cards — facilities, departments, openings…',
    fields: [
      t('eyebrow', 'Small label above'),
      t('heading', 'Heading'),
      ta('intro', 'Introduction'),
      { type: 'select', key: 'style', label: 'Card style', options: ['colour', 'photo', 'plain'] },
      { type: 'select', key: 'columns', label: 'Cards per row', options: ['3', '2', '4'] },
      tone,
      {
        type: 'list',
        key: 'items',
        label: 'Cards',
        summary: 'title',
        addLabel: 'Add a card',
        wide: true,
        fields: [t('title', 'Title', { required: true }), t('subtitle', 'Subtitle'), ta('text', 'Text'), { type: 'image', key: 'image', label: 'Photo (for photo style)' }, { type: 'url', key: 'link', label: 'Link (optional)' }],
      },
    ],
  },
  stats: {
    label: 'Numbers',
    hint: 'Big numbers with labels, e.g. “1986 — Year founded”',
    fields: [{ type: 'list', key: 'items', label: 'Numbers', summary: 'label', addLabel: 'Add a number', wide: true, fields: [t('value', 'Number or short text', { required: true }), t('label', 'Label')] }],
  },
  checklist: {
    label: 'Checklist',
    hint: 'A list of points with tick marks',
    fields: [t('eyebrow', 'Small label above'), t('heading', 'Heading'), ta('intro', 'Introduction'), tone, { type: 'strings', key: 'items', label: 'Points', itemLabel: 'Point', wide: true }],
  },
  quote: {
    label: 'Message / quote',
    hint: 'A message or quote on a coloured band, with a photo and name',
    fields: [t('eyebrow', 'Small label above'), t('heading', 'Heading'), ta('quote', 'Message', { required: true, help: md }), t('name', 'Name'), t('role', 'Role'), { type: 'image', key: 'image', label: 'Photo (optional)' }, ta('text', 'Extra text below (optional)'), fillColor],
  },
  people: {
    label: 'People',
    hint: 'Profiles with photo, name and role. People without a name are hidden.',
    fields: [
      t('eyebrow', 'Small label above'),
      t('heading', 'Heading'),
      ta('intro', 'Introduction'),
      { type: 'list', key: 'items', label: 'People', summary: 'role', addLabel: 'Add a person', wide: true, fields: [t('name', 'Name'), t('role', 'Role / position'), ta('text', 'Short bio'), { type: 'image', key: 'photo', label: 'Photo' }] },
    ],
  },
  rows: {
    label: 'Alternating rows',
    hint: 'Numbered rows of photo + text, alternating sides',
    fields: [
      t('eyebrow', 'Small label above'),
      t('heading', 'Heading'),
      ta('intro', 'Introduction'),
      {
        type: 'list',
        key: 'items',
        label: 'Rows',
        summary: 'title',
        addLabel: 'Add a row',
        wide: true,
        fields: [t('title', 'Title', { required: true }), t('subtitle', 'Subtitle'), ta('text', 'Text'), { type: 'image', key: 'image', label: 'Photo' }, t('id', 'Anchor (optional)', { help: 'Lets you link to this row, e.g. /academics#primary' })],
      },
    ],
  },
  table: {
    label: 'Information table',
    hint: 'Two-column label/value table',
    fields: [t('heading', 'Heading'), { type: 'list', key: 'rows', label: 'Rows', summary: 'label', addLabel: 'Add a row', wide: true, fields: [t('label', 'Label', { required: true }), t('value', 'Value')] }, ta('note', 'Note below')],
  },
  cta: {
    label: 'Call to action',
    hint: 'A bold coloured band with a heading and buttons',
    fields: [t('heading', 'Heading', { required: true }), ta('text', 'Text'), fillColor, btns],
  },
  form: {
    label: 'Form',
    hint: 'An enquiry, admission or job-application form',
    fields: [t('heading', 'Heading'), ta('text', 'Text'), { type: 'select', key: 'variant', label: 'Form type', options: ['contact', 'admission', 'careers'] }],
  },
  file: {
    label: 'Download',
    hint: 'A downloadable document such as a PDF',
    fields: [t('heading', 'Heading'), ta('text', 'Description'), { type: 'file', key: 'file', label: 'File (PDF, etc.)', required: true }, t('label', 'Button text')],
  },
};

export const pageFields: Field[] = [
  t('title', 'Page title', { required: true, wide: true }),
  {
    type: 'object',
    key: 'hero',
    label: 'Top banner',
    wide: true,
    fields: [t('eyebrow', 'Small label'), { type: 'select', key: 'color', label: 'Colour', options: ['blue', 'navy', 'purple', 'green', 'coral', 'pink', 'yellow'] }, ta('intro', 'Introduction')],
  },
  { type: 'blocks', key: 'blocks', label: 'Page sections', variants: blockVariants, wide: true },
  { type: 'text', key: 'seoTitle', label: 'Title in Google results', wide: true },
  { type: 'textarea', key: 'seoDescription', label: 'Description in Google results', wide: true },
  { type: 'boolean', key: 'showInFooter', label: 'Link this page in the footer' },
  {
    type: 'object',
    key: 'hi',
    label: 'Hindi version (हिन्दी)',
    wide: true,
    help: 'Optional. When visitors switch to हिन्दी they see this version. Use “Copy English into Hindi” above to start, then translate the text.',
    fields: [t('title', 'Page title'), t('eyebrow', 'Small label'), ta('intro', 'Introduction'), { type: 'blocks', key: 'blocks', label: 'Page sections', variants: blockVariants, wide: true }],
  },
];

/* ------------------------------------------------------------ stories */

export const storyFields: Field[] = [
  t('title', 'Title', { required: true, wide: true }),
  { type: 'date', key: 'date', label: 'Date', required: true },
  t('author', 'Author'),
  { type: 'select', key: 'category', label: 'Category', options: ['News', 'Achievements', 'Learning', 'Events', 'Sports', 'For parents', 'Alumni', 'Our school'] },
  { type: 'image', key: 'cover', label: 'Cover photo' },
  ta('excerpt', 'Short summary', { required: true, help: 'One or two sentences shown on story cards and in Google.' }),
  ta('body', 'Story', {
    required: true,
    help: md + ' Put a photo on its own line as ![caption](/uploads/photo.webp), or paste a YouTube link on its own line to embed the video.',
  }),
  { type: 'boolean', key: 'draft', label: 'Draft (hide from the website)' },
  hi('title', 'Title'),
  hi('excerpt', 'Short summary', true),
  hi('body', 'Story', true),
];

export function newStory(title: string) {
  return { title, date: new Date().toISOString().slice(0, 10), author: 'Gyan Niketan School', category: 'News', cover: '', excerpt: '', body: '', draft: true };
}

/** Routes the site already uses; a new page can't take these addresses. */
export const reservedSlugs = ['admin', '40-years', 'visit', 'stories', 'notices.json', 'admissions', 'alumni', 'calendar', 'campus-tour', 'contact', 'faq', 'fees', 'gallery', 'news-events', 'notices', 'results', 'a-day-at-gyan-niketan', 'uploads', 'images', 'sitemap', 'robots', 'manifest', 'sw'];

export function newPage(slug: string, title: string) {
  return {
    slug,
    title,
    seoTitle: `${title} — Gyan Niketan School, Patna`,
    seoDescription: '',
    hero: { eyebrow: '', intro: '', color: 'blue' },
    showInFooter: false,
    blocks: [{ type: 'text', eyebrow: '', heading: title, body: 'Write your content here.', image: '', imageSide: 'right', buttons: [], tone: 'white' }],
  };
}
