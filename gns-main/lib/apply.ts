import settings from '@/content/settings.json';

/** The online admission form (edited in the admin: Settings → Admissions → Online application link). */
export const APPLY_URL: string = settings.admissions?.applyUrl || '/admissions/';
export const ADMISSIONS_OPEN: boolean = settings.admissions?.open !== false;
export const ADMISSION_SESSION: string = settings.admissions?.session || '';

/** Props for any "Apply" link: goes straight to the admission form, in a new tab when it's on another site. */
export const applyLink = APPLY_URL.startsWith('http')
  ? { href: APPLY_URL, target: '_blank', rel: 'noopener noreferrer' }
  : { href: APPLY_URL };

/** True for a button that means "apply" and points at the admissions page; these go to the form instead. */
export const isApplyButton = (label?: string, href?: string) =>
  !!label && /apply|आवेदन/i.test(label) && /^\/admissions\/?(#.*)?$/.test(href ?? '');
