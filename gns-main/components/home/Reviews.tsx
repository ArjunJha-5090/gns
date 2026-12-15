import { Star } from 'lucide-react';
import Reveal from '@/components/Reveal';
import Shape from '@/components/Shape';
import { L, T } from '@/components/i18n/LangProvider';
import type { Reviews as R } from '@/lib/content';
import BrandIcon from '@/components/BrandIcon';

const tones = ['bg-blue text-white', 'bg-yellow text-navy', 'bg-green text-navy', 'bg-pink text-navy', 'bg-purple text-white', 'bg-coral text-navy-deep'];

function Stars({ n, className = '' }: { n: number; className?: string }) {
  return (
    <span className={`flex gap-0.5 ${className}`} aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={16} className={i <= n ? 'fill-current' : 'opacity-30'} />
      ))}
    </span>
  );
}

/** Parent & student testimonials, with links to the school's Google reviews. */
export default function Reviews({ data }: { data: R }) {
  const hasItems = data.items.length > 0;
  const links = (
    <div className="flex flex-wrap gap-3">
      {data.writeReviewUrl && (
        <a href={data.writeReviewUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
          <BrandIcon name="google" /> <T k="reviews.write" />
        </a>
      )}
      {data.googleUrl && (
        <a href={data.googleUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
          <T k="reviews.readAll" />
        </a>
      )}
    </div>
  );
  return (
    <section aria-labelledby="reviews-heading" className={`mx-auto max-w-[1400px] px-6 sm:px-12 ${hasItems ? 'py-16 sm:py-24 md:py-32' : 'py-14 sm:py-20 md:py-24'}`}>
      <div className={`${hasItems ? 'mb-14' : ''} flex flex-col items-start justify-between gap-8 md:flex-row md:items-end`}>
        <div>
          <p className="eyebrow mb-5"><T k="reviews.eyebrow" /></p>
          <h2 id="reviews-heading" className="text-[2.7rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-6xl">
            <L en={data.heading} hi={data.headingHi} />
          </h2>
          {!hasItems && <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink"><T k="reviews.empty" /></p>}
          {data.rating && (
            <p className="mt-6 flex items-center gap-3 text-[17px] text-ink">
              <span className="text-[2.4rem] font-light leading-none tracking-tight text-navy">{data.rating}</span>
              <Stars n={Math.round(Number(data.rating) || 5)} className="text-yellow" />
              {data.count && <span>· {data.count} <T k="reviews.onGoogle" /></span>}
            </p>
          )}
        </div>
        {links}
      </div>
      {hasItems ? (
        <ul className="columns-1 gap-5 md:columns-2 lg:columns-3">
          {data.items.map((r, k) => (
            <li key={r.name + k} className="mb-5 break-inside-avoid">
              <Reveal delay={(k % 3) * 0.08} y={50}>
                <figure className={`relative overflow-hidden p-8 ${tones[k % tones.length]}`}>
                  <Shape name="quarters" className="absolute -right-6 -top-6 h-20 w-20 opacity-25" />
                  {r.youtubeId && (
                    <div className="relative -mx-8 -mt-8 mb-6 aspect-video">
                      <iframe src={`https://www.youtube-nocookie.com/embed/${r.youtubeId}`} title={`Video from ${r.name}`} loading="lazy" allowFullScreen className="absolute inset-0 h-full w-full" />
                    </div>
                  )}
                  {r.stars > 0 && <Stars n={r.stars} />}
                  <blockquote className="mt-4 text-[17px] leading-[1.75]">&ldquo;{r.text}&rdquo;</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    {r.photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.photo} alt="" className="h-11 w-11 rounded-full object-cover" loading="lazy" />
                    )}
                    <span>
                      <span className="block font-semibold">{r.name}</span>
                      <span className="block text-[13px] opacity-80">
                        {r.relation}
                        {r.source ? ` · ${r.source}` : ''}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
