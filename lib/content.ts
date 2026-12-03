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
import timelineJson from '@/content/timeline.json';
import reviewsJson from '@/content/reviews.json';
import visitJson from '@/content/visit.json';
import menuJson from '@/content/menu.json';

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
  /** Gyanis AI chat assistant. */
  ai?: { enabled: boolean; extraInfo: string };
};
type Hi = { [k: `${string}Hi`]: string | undefined };
export type HomeSections = 'pillars' | 'journey' | 'stories' | 'anniversary' | 'facts' | 'discover' | 'reviews' | 'blog' | 'notices' | 'news' | 'cta';
export type Home = {
  show: Partial<Record<HomeSections, boolean>>;
  slides: ({ image: string; alt: string; line1: string; line2: string } & Hi)[];
  intro: { text: string; textHi?: string };
  marquee: { top: string[]; bottom: string[] };
  values: { eyebrow: string; heading: string; text: string; image: string; pillarsHeading: string } & Hi;
  pillars: ({ title: string; text: string; image: string; color: string } & Hi)[];
  journey: { eyebrow: string; heading: string; text: string; stages: ({ title: string; grades: string; text: string; image: string; link: string; color: string } & Hi)[] } & Hi;
  stories: ({ tab: string; name: string; role: string; quote: string; image: string; link: string } & Hi)[];
  discover: ({ title: string; sub: string; text: string; image: string; link: string; cta: string; color: string } & Hi)[];
  cta: { heading: string; text: string } & Hi;
  facts: { value: number; suffix: string; label: string; plain: boolean; labelHi?: string }[];
};
export type EventType = 'Event' | 'Academic' | 'Sports' | 'Notice';
export type SchoolEvent = { id: string; date: string; title: string; desc: string; type: EventType; image?: string };
export type Notice = { id: string; date: string; title: string; titleHi?: string; body: string; bodyHi?: string; category: string; pinned: boolean; link?: string; publishOn?: string; expiresOn?: string };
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
export type Fees = { session: string; note: string; paymentNote: string; rows: { level: string; classes: string; annual: number }[]; admissionFee?: number; hostelAnnual?: number; installments?: string };
export type Transport = { intro: string; annualFee: string; features: string[]; routes: { name: string; stops: string[]; note: string; fee?: number }[]; contactNote: string };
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

export type Timeline = {
  heading: string; headingHi?: string; intro: string; introHi?: string;
  milestones: { year: string; title: string; titleHi?: string; text: string; textHi?: string; image: string; color: string }[];
  memoriesIntro: string; memoriesIntroHi?: string;
  memories: { name: string; batch: string; text: string; photo?: string }[];
};
export type Reviews = {
  heading: string; headingHi?: string; googleUrl: string; writeReviewUrl: string; rating: string; count: string;
  items: { name: string; relation: string; text: string; stars: number; source: string; photo?: string; youtubeId?: string }[];
};
export type Visit = { heading: string; intro: string; introHi?: string; slots: string[]; saturdaySlots: string[]; minDaysAhead: number; maxDaysAhead: number; blockedDates: string[]; note: string };
export type MenuLink = { label: string; labelHi?: string; href: string };
export type Menu = { groups: (MenuLink & { children: MenuLink[] })[] };

export const settings = settingsJson as Settings;
export const timeline = timelineJson as Timeline;
export const reviews = reviewsJson as Reviews;
export const visit = visitJson as Visit;
export const menu = menuJson as Menu;
export const home = homeJson as Home;
export const events = (eventsJson as SchoolEvent[]).slice().sort((a, b) => a.date.localeCompare(b.date));
/** All notices except ones already expired at build time; scheduled ones are filtered again in the browser. */
export const notices = (noticesJson as Notice[])
  .filter((n) => !n.expiresOn || n.expiresOn >= new Date().toISOString().slice(0, 10))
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

export { paletteBg, paletteText, paletteHex, onPalette, accentFor, shapeCycle } from './palette';

export { formatDate, dateParts, noticeLive } from './dates';
