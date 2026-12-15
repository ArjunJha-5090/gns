import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Tiny, safe Markdown subset for admin-written text: paragraphs, "## " / "### "
 * headings, "- " bullets, "1. " numbered lists, **bold**, _italic_ and [links](url),
 * plus a line on its own with ![caption](/uploads/photo.webp) or a YouTube link for media.
 * Produces React elements only (no raw HTML), so pasted content can't inject markup.
 */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|_[^_]+_|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const k = `${key}-${i++}`;
    if (tok.startsWith('**')) out.push(<strong key={k} className="font-semibold text-navy">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith('_')) out.push(<em key={k}>{tok.slice(1, -1)}</em>);
    else {
      const [, label, href] = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)!;
      const safe = /^(https?:|mailto:|tel:|\/|#)/.test(href) ? href : '#';
      out.push(
        safe.startsWith('/') && !safe.startsWith('//') && !/\.(pdf|docx?|xlsx?|pptx?)$/i.test(safe) ? (
          <Link key={k} href={safe} className="font-semibold text-blue underline-offset-4 hover:underline">{label}</Link>
        ) : (
          <a key={k} href={safe} {...(safe.startsWith('http') || /\.(pdf|docx?|xlsx?|pptx?)$/i.test(safe) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="font-semibold text-blue underline-offset-4 hover:underline">{label}</a>
        ),
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function Markdown({ text, className = '' }: { text: string; className?: string }) {
  const blocks = (text || '').replace(/\r\n/g, '\n').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className={`space-y-5 ${className}`}>
      {blocks.map((b, i) => {
        const k = `b${i}`;
        if (b.startsWith('### ')) return <h3 key={k} className="pt-2 text-[1.35rem] font-semibold tracking-tight text-navy">{inline(b.slice(4), k)}</h3>;
        if (b.startsWith('## ')) return <h2 key={k} className="pt-4 text-[1.8rem] font-semibold tracking-[-0.02em] text-navy">{inline(b.slice(3), k)}</h2>;
        const img = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
        if (img && /^(https:|\/)/.test(img[2]))
          return (
            <figure key={k} className="my-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img[2]} alt={img[1]} loading="lazy" className="w-full" />
              {img[1] && <figcaption className="mt-3 text-[14px] text-ink/80">{img[1]}</figcaption>}
            </figure>
          );
        const yt = b.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})\S*$/);
        if (yt)
          return (
            <div key={k} className="relative my-10 aspect-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${yt[1]}`}
                title="YouTube video"
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
          );
        const lines = b.split('\n');
        if (lines.every((l) => /^[-*] /.test(l)))
          return (
            <ul key={k} className="space-y-2 pl-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3">
                  <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-blue" />
                  <span>{inline(l.slice(2), `${k}-${j}`)}</span>
                </li>
              ))}
            </ul>
          );
        if (lines.every((l) => /^\d+[.)] /.test(l)))
          return (
            <ol key={k} className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-blue">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\d+[.)] /, ''), `${k}-${j}`)}</li>
              ))}
            </ol>
          );
        return (
          <p key={k}>
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {inline(l, `${k}-${j}`)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
