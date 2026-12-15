import {
  settings, admissions, fees, transport, calendar, faqs, notices, events, results, alumni,
  campus, dayInLife, timeline, visit, noticeLive,
} from '@/lib/content';
import { getPage, pageSlugs, type Block } from '@/lib/pages';
import { allStories } from '@/lib/stories';

/**
 * Everything Gyanis knows about the school, built from the same content files the website
 * shows. Staff keep it up to date through /admin; nothing here is written by hand.
 */

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const clean = (s: string | undefined) =>
  (s ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\*\*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

function blockText(b: Block): string {
  const lines: string[] = [];
  const h = (...parts: (string | undefined)[]) => {
    const s = parts.filter(Boolean).join(' — ');
    if (s) lines.push(`### ${s}`);
  };
  switch (b.type) {
    case 'text':
      h(b.eyebrow, b.heading);
      lines.push(clean(b.body));
      b.buttons?.forEach((x) => x.href && lines.push(`Link: [${x.label}](${x.href})`));
      break;
    case 'cards':
    case 'rows':
      h(b.eyebrow, b.heading);
      if (b.intro) lines.push(clean(b.intro));
      b.items.forEach((i) => lines.push(`- ${[i.title, i.subtitle].filter(Boolean).join(' · ')}: ${clean(i.text)}${'link' in i && i.link ? ` (${i.link})` : ''}`));
      break;
    case 'stats':
      b.items.forEach((i) => lines.push(`- ${i.value} ${i.label}`));
      break;
    case 'checklist':
      h(b.eyebrow, b.heading);
      if (b.intro) lines.push(clean(b.intro));
      b.items.forEach((i) => lines.push(`- ${i}`));
      break;
    case 'quote':
      h(b.eyebrow, b.heading);
      if (b.quote) lines.push(`"${clean(b.quote)}" — ${[b.name, b.role].filter(Boolean).join(', ')}`);
      if (b.text) lines.push(clean(b.text));
      break;
    case 'people':
      h(b.eyebrow, b.heading);
      if (b.intro) lines.push(clean(b.intro));
      b.items.filter((i) => i.name).forEach((i) => lines.push(`- ${i.name}${i.role ? `, ${i.role}` : ''}${i.text ? `: ${clean(i.text)}` : ''}`));
      break;
    case 'table':
      h(b.heading);
      b.rows.forEach((r) => lines.push(`- ${r.label}: ${r.value}`));
      if (b.note) lines.push(clean(b.note));
      break;
    case 'cta':
      h(b.heading);
      if (b.text) lines.push(clean(b.text));
      break;
    case 'form':
      h(b.heading);
      if (b.text) lines.push(clean(b.text));
      break;
    case 'file':
      h(b.heading);
      if (b.file) lines.push(`Download: [${b.label || 'file'}](${b.file})`);
      break;
  }
  return lines.filter(Boolean).join('\n');
}

export function buildKnowledge(): string {
  const s = settings;
  const out: string[] = [];
  const section = (title: string, body: string | string[]) => {
    const text = Array.isArray(body) ? body.filter(Boolean).join('\n') : body;
    if (text.trim()) out.push(`## ${title}\n${text.trim()}`);
  };

  section('School and contact details', [
    `Name: ${s.name}. ${s.tagline}`,
    `Phone: ${s.phone}${s.phoneAlt ? ` / ${s.phoneAlt}` : ''}`,
    `Email: ${s.email}`,
    s.whatsapp ? `WhatsApp: +${s.whatsapp}` : '',
    `Address: ${s.address}`,
    s.mapUrl ? `Map: ${s.mapUrl}` : '',
    s.feesUrl ? `Pay fees online: ${s.feesUrl}` : '',
    s.erpUrl ? `Parent/student ERP login: ${s.erpUrl}` : '',
    'Timings:',
    ...s.timings.map((t) => `- ${t.label}: ${t.value}`),
    s.announcement.enabled ? `Current announcement: ${s.announcement.text}${s.announcement.link ? ` (${s.announcement.link})` : ''}` : '',
  ]);

  const a = s.admissions;
  section('Admissions', [
    `Admissions for session ${a.session} are ${a.open ? 'OPEN' : 'currently CLOSED'}.${a.deadline ? ` Last date: ${a.deadline}.` : ''}`,
    a.applyUrl ? `Apply online: ${a.applyUrl}` : 'Apply / enquire: /admissions',
    clean(admissions.intro),
    `Classes open: ${admissions.classesOpen}`,
    'Steps:',
    ...admissions.steps.map((x, i) => `${i + 1}. ${x.title}: ${x.desc}`),
    'Documents needed:',
    ...admissions.documents.map((d) => `- ${d}`),
    `Minimum age rules (age is counted on ${admissions.ageCutoff} of the admission year):`,
    ...admissions.ageRules.map((r) => `- ${r.className}: at least ${r.minAge} years`),
    clean(admissions.ageNote),
  ]);

  section(`Fees (session ${fees.session})`, [
    ...fees.rows.map((r) => `- ${r.level} (${r.classes}): ${rupees(r.annual)} per year`),
    fees.admissionFee ? `One-time admission fee: ${rupees(fees.admissionFee)}` : 'One-time admission fee: not published — ask the school office.',
    fees.hostelAnnual ? `Hostel: ${rupees(fees.hostelAnnual)} per year` : 'Hostel fee: not published — ask the school office.',
    fees.installments ? `Fees can be paid in ${fees.installments} instalments.` : '',
    clean(fees.note),
    clean(fees.paymentNote),
    'Fee calculator: /fees#calculator',
  ]);

  section('School transport', [
    clean(transport.intro),
    transport.annualFee ? `Bus fee: ${transport.annualFee}` : '',
    ...transport.features.map((f) => `- ${f}`),
    'Routes:',
    ...transport.routes.map((r) => `- ${r.name}${r.stops.length ? `: ${r.stops.join(", ")}` : ""}${r.fee ? ` (${rupees(r.fee)} per year)` : ""}${r.note ? ` — ${r.note}` : ""}`),
    clean(transport.contactNote),
  ]);

  section('Campus visits', [
    'Parents can book a campus visit online at /visit.',
    `Weekday visit times: ${visit.slots.join(', ')}. Saturday: ${visit.saturdaySlots.join(', ') || 'no visits'}. No visits on Sundays or school holidays.`,
    clean(visit.note),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  section('Notice board (current notices)', notices.filter((n) => noticeLive(n, today)).map((n) => `- ${n.date}: ${n.title}${n.pinned ? ' (pinned)' : ''} — ${clean(n.body)}${n.link ? ` (${n.link})` : ''}`));

  section(`Academic calendar ${calendar.session}`, [
    clean(calendar.note),
    ...calendar.items.map((i) => `- ${i.date}${i.end && i.end !== i.date ? ` to ${i.end}` : ''}: ${i.title} [${i.category}]`),
  ]);

  section('News and events', events.map((e) => `- ${e.date}: ${e.title} [${e.type}] — ${clean(e.desc)}`));

  section('Frequently asked questions', faqs.map((f) => `Q: ${f.q}\nA: ${clean(f.a)}`).join('\n\n'));

  section('Board results', [
    clean(results.intro),
    ...results.highlights.map((h) => `- ${h.value} ${h.label}`),
    ...results.years.map((y) => `- ${y.year} ${y.className}${y.passRate ? `, pass rate ${y.passRate}` : ''}: ${y.toppers.map((t) => `${t.name} ${t.score}${t.stream ? ` (${t.stream})` : ''}`).join('; ')}`),
  ]);

  section('A day at Gyan Niketan', [clean(dayInLife.intro), ...dayInLife.moments.map((m) => `- ${m.time} ${m.title}: ${clean(m.desc)}`)]);
  section('Campus', [clean(campus.intro), ...campus.spots.map((p) => `- ${p.label}: ${clean(p.desc)}`)]);
  section('History — 40 years', [clean(timeline.intro), ...timeline.milestones.map((m) => `- ${m.year} ${m.title}: ${clean(m.text)}`)]);
  section('Alumni', [clean(alumni.intro), alumni.count ? `Alumni: ${alumni.count}` : '', ...alumni.stories.map((x) => `- ${x.name} (${x.batch}), ${x.role}`)]);

  for (const slug of pageSlugs()) {
    const p = getPage(slug);
    if (!p) continue;
    section(`Page: ${p.title} (/${slug})`, [clean(p.hero?.intro), ...p.blocks.map(blockText)]);
  }

  section('GNS Stories (school blog)', allStories().slice(0, 10).map((x) => `- ${x.date}: ${x.title} — ${clean(x.excerpt)} (/stories/${x.slug})`));

  section('Main pages of the website', [
    '/admissions, /fees, /visit (book a campus visit), /contact, /notices, /calendar, /news-events, /results, /gallery, /campus-tour, /a-day-at-gyan-niketan, /faq, /alumni, /40-years, /stories, /about, /academics, /facilities, /activities, /hostel-life, /careers',
  ]);

  const extra = s.ai?.extraInfo?.trim();
  if (extra) section('Extra information from the school office (most up to date — prefer this if anything conflicts)', extra);

  return out.join('\n\n');
}
