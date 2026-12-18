'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import menuJson from '@/content/menu.json';

/**
 * Click-to-edit connector for the PanelKit live editor (served at /gyanadmin on this same site).
 *
 * Does nothing unless the page is shown inside a frame by a page from this same origin. Then it
 * tells the editor which content the page uses, and in edit mode turns clicks on the header, page
 * body or footer into "edit this" requests. Content is built into the site, so edits appear after
 * Publish (the site rebuilds in about a minute).
 */

const SITE_ID = 'gyan-niketan';

/** Content types each page uses; the first one opens when the page body is clicked. */
const ROUTES: Record<string, string[]> = {
  '/': ['home', 'notices', 'events', 'reviews', 'stories', 'settings'],
  '/40-years': ['timeline'],
  '/a-day-at-gyan-niketan': ['dayinlife'],
  '/admissions': ['admissions', 'faqs', 'fees'],
  '/alumni': ['alumni'],
  '/calendar': ['calendar'],
  '/campus-tour': ['campus'],
  '/contact': ['settings'],
  '/faq': ['faqs'],
  '/fees': ['fees', 'transport'],
  '/gallery': ['gallery'],
  '/news-events': ['events'],
  '/notices': ['notices'],
  '/results': ['results'],
  '/visit': ['visit', 'admissions', 'calendar'],
  '/stories': ['stories'],
};

type MenuLink = { label?: string; href?: string; children?: MenuLink[] };

/**
 * Every page in the site menu, grouped like the menu, so the editor can list them. In edit
 * mode a click on the header opens "Edit menu", so the site's own menu can't be used to move
 * between pages; this list is how editors get around.
 */
function sitePages(): { path: string; label: string; group?: string }[] {
  const pages: { path: string; label: string; group?: string }[] = [{ path: '/', label: 'Home' }];
  for (const g of (menuJson as { groups?: MenuLink[] }).groups ?? []) {
    const items = g.children?.length ? g.children : [g];
    for (const c of items) {
      if (c.href?.startsWith('/') && !c.href.startsWith('//')) {
        pages.push({ path: c.href, label: c.label || c.href, group: g.children?.length ? g.label : undefined });
      }
    }
  }
  return pages;
}

function pageContent(pathname: string): { types: string[]; entryId?: string } {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (ROUTES[p]) return { types: ROUTES[p] };
  const story = p.match(/^\/stories\/([^/]+)$/);
  if (story) return { types: ['stories'], entryId: story[1] };
  const page = p.match(/^\/([^/]+)$/);
  if (page) return { types: ['pages'], entryId: page[1] };
  return { types: [] };
}

const EDIT_CSS = `
html.pk-editing #main,html.pk-editing header,html.pk-editing footer{cursor:pointer}
html.pk-editing [data-pk-hover]{outline:2px dashed rgba(31,111,92,.9)!important;outline-offset:-4px}
#pk-edit-badge{position:fixed;z-index:2147483647;pointer-events:none;display:none;
  font:500 11px/1 system-ui,-apple-system,sans-serif;color:#fff;background:#1f6f5c;
  padding:5px 8px;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.18)}`;

type Target = { el: HTMLElement; typeId: string; entryId?: string; label: string };

export default function PanelKitBridge() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.parent === window) return;
    try {
      // Only talk to an editor on this same origin; a cross-origin parent throws here.
      if (window.parent.location.origin !== window.location.origin) return;
    } catch {
      return;
    }
    const origin = window.location.origin;
    const { types, entryId } = pageContent(pathname);
    let editing = false;
    let hovered: HTMLElement | null = null;

    const style = document.createElement('style');
    style.textContent = EDIT_CSS;
    document.head.append(style);
    const badge = document.createElement('div');
    badge.id = 'pk-edit-badge';
    document.body.append(badge);

    const send = (msg: Record<string, unknown>) =>
      window.parent.postMessage({ source: 'panelkit', siteId: SITE_ID, ...msg }, origin);

    function target(e: Event): Target | null {
      const el = e.target instanceof Element ? e.target : null;
      if (!el) return null;
      const footer = el.closest<HTMLElement>('footer');
      if (footer) return { el: footer, typeId: 'settings', label: 'Edit school details' };
      const header = el.closest<HTMLElement>('header');
      if (header && !el.closest('#main')) return { el: header, typeId: 'menu', label: 'Edit menu' };
      const main = el.closest<HTMLElement>('#main');
      if (main && types[0]) return { el: main, typeId: types[0], entryId, label: 'Edit this page' };
      return null;
    }

    function setHover(t: Target | null) {
      if (hovered && hovered !== t?.el) hovered.removeAttribute('data-pk-hover');
      hovered = t?.el ?? null;
      if (!t) { badge.style.display = 'none'; return; }
      t.el.setAttribute('data-pk-hover', '');
      badge.textContent = t.label;
      badge.style.display = 'block';
    }

    const onMove = (e: MouseEvent) => {
      if (!editing) return;
      setHover(target(e));
      badge.style.left = `${Math.min(e.clientX + 12, window.innerWidth - 160)}px`;
      badge.style.top = `${Math.max(8, e.clientY - 28)}px`;
    };
    const onClick = (e: MouseEvent) => {
      if (!editing) return;
      const t = target(e);
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      send({ type: 'select', typeId: t.typeId, ...(t.entryId ? { entryId: t.entryId } : {}) });
    };
    const onMessage = (e: MessageEvent) => {
      if (e.source !== window.parent || e.origin !== origin) return;
      const m = e.data as { source?: string; type?: string; enabled?: boolean } | null;
      if (!m || m.source !== 'panelkit') return;
      if (m.type === 'edit') {
        editing = !!m.enabled;
        document.documentElement.classList.toggle('pk-editing', editing);
        if (!editing) setHover(null);
      }
    };

    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClick, true);
    window.addEventListener('message', onMessage);
    send({
      type: 'hello',
      path: pathname,
      title: document.title,
      types: [...new Set([...types, 'menu', 'settings'])],
      pages: sitePages(),
    });

    return () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('message', onMessage);
      document.documentElement.classList.remove('pk-editing');
      setHover(null);
      style.remove();
      badge.remove();
    };
  }, [pathname]);

  return null;
}
