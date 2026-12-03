/**
 * Typed access to the editable site content in /content/*.json.
 * These files are edited through the admin panel (/admin), which commits
 * them to GitHub; Vercel then rebuilds the static site.
 */
import settingsJson from '@/content/settings.json';
import homeJson from '@/content/home.json';
import eventsJson from '@/content/events.json';
import noticesJson from '@/content/notices.json';
import calendarJson from '@/content/calendar.json';
import admissionsJson from '@/content/admissions.json';
import faqsJson from '@/content/faqs.json';
import feesJson from '@/content/fees.json';
import transportJson from '@/content/transport.json';
import resultsJson from '@/content/results.json';
import galleryJson from '@/content/gallery.json';
import alumniJson from '@/content/alumni.json';
import campusJson from '@/content/campus.json';
import dayJson from '@/content/dayinlife.json';

export type Settings = {
  name: string;
  tagline: string;
  phone: string;
  phoneAlt: string;
  email: string;
  address: string;
  mapUrl: string;
  erpUrl: string;
  feesUrl: string;
  social: { facebook: string; instagram: string; youtube: string };
  timings: { label: string; value: string }[];
  announcement: { enabled: boolean; text: string; link: string; linkLabel: string };
  admissions: { open: boolean; session: string; deadline: string; applyUrl: string };
  whatsapp: string;
  forms: { web3formsKey: string };
};
export type Home = {
  slides: { image: string; alt: string; line1: string; line2: string }[];
  facts: { value: number; suffix: string; label: string; plain: boolean }[];
};
export type EventType = 'Event' | 'Academic' | 'Sports' | 'Notice';
export type SchoolEvent = { id: string; date: string; title: string; desc: string; type: EventType; image?: string };
export type Notice = { id: string; date: string; title: string; body: string; category: string; pinned: boolean; link?: string };
export type CalendarItem = { id: string; date: string; end: string; label: string; title: string; category: 'Academic' | 'Holiday' | 'Exam' | 'Event' | 'PTM' };
export type Calendar = { session: string; note: string; items: CalendarItem[] };
export type Admissions = {
  intro: string;
  classesOpen: string;
  steps: { title: string; desc: string }[];
  documents: string[];
  ageCutoff: string;
  ageNote: string;
  ageRules: { className: string; minAge: number }[];
};
export type Faq = { q: string; a: string; category: string };
export type Fees = { session: string; note: string; paymentNote: string; rows: { level: string; classes: string; annual: number }[] };
export type Transport = { intro: string; annualFee: string; features: string[]; routes: { name: string; stops: string[]; note: string }[]; contactNote: string };
export type Topper = { name: string; score: string; stream?: string; photo?: string };
export type Results = {
  intro: string;
  highlights: { value: string; label: string }[];
  years: { year: string; className: string; passRate?: string; toppers: Topper[] }[];
};
export type Gallery = {
  albums: { id: string; title: string; date: string; cover: string; images: { src: string; caption: string }[] }[];
  videos: { youtubeId: string; title: string }[];
};
export type Alumni = { intro: string; count: string; stories: { name: string; batch: string; role: string; quote: string; photo?: string }[] };
export type Campus = { intro: string; spots: { id: string; label: string; x: number; y: number; color: string; desc: string; image: string; link: string }[] };
export type DayInLife = { intro: string; moments: { time: string; title: string; desc: string; image: string; color: string }[] };

export const settings = settingsJson as Settings;
export const home = homeJson as Home;
export const events = (eventsJson as SchoolEvent[]).slice().sort((a, b) => a.date.localeCompare(b.date));
export const notices = (noticesJson as Notice[])
  .slice()
  .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date));
export const calendar = calendarJson as Calendar;
export const admissions = admissionsJson as Admissions;
export const faqs = faqsJson as Faq[];
export const fees = feesJson as Fees;
export const transport = transportJson as Transport;
export const results = resultsJson as Results;
export const gallery = galleryJson as Gallery;
export const alumni = alumniJson as Alumni;
export const campus = campusJson as Campus;
export const dayInLife = dayJson as DayInLife;

/** Palette name → Tailwind classes, for content that stores a colour name. */
export const paletteBg: Record<string, string> = {
  blue: 'bg-blue', green: 'bg-green', purple: 'bg-purple', pink: 'bg-pink', yellow: 'bg-yellow', coral: 'bg-coral', navy: 'bg-navy',
};
export const paletteText: Record<string, string> = {
  blue: 'text-blue', green: 'text-green', purple: 'text-purple', pink: 'text-pink', yellow: 'text-yellow', coral: 'text-coral', navy: 'text-navy',
};

/** "2026-03-20" → "20 March 2026" without timezone drift. */
export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1)).toLocaleDateString('en-IN', { timeZone: 'UTC', ...opts });
}
export function dateParts(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return {
    day: String(d || 1).padStart(2, '0'),
    month: dt.toLocaleDateString('en', { month: 'long', timeZone: 'UTC' }),
    monthShort: dt.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' }),
    year: String(y),
  };
}
