'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import GalleryGrid from '@/components/GalleryGrid';
import type { Gallery } from '@/lib/content';

function Video({ id, title }: { id: string; title: string }) {
  const [play, setPlay] = useState(false);
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden bg-navy">
        {play ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button onClick={() => setPlay(true)} aria-label={`Play video: ${title}`} className="group absolute inset-0">
            <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" unoptimized />
            <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-yellow text-navy transition-transform group-hover:scale-110">
              <Play size={30} fill="currentColor" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-[1.05rem] font-semibold text-navy">{title}</figcaption>
    </figure>
  );
}

export default function GalleryAlbums({ gallery }: { gallery: Gallery }) {
  const [album, setAlbum] = useState<string>('');
  const albums = gallery.albums.filter((a) => a.images.length > 0);
  const shown = albums.filter((a) => !album || a.id === album);
  const items = shown.flatMap((a) => a.images.map((im) => ({ src: im.src, title: im.caption || a.title, category: a.title })));

  return (
    <div>
      {albums.length > 1 && (
        <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4" role="tablist" aria-label="Albums">
          {[{ id: '', title: 'All photos', cover: albums[0].cover, images: albums.flatMap((a) => a.images) }, ...albums].map((a) => (
            <button
              key={a.id || 'all'}
              role="tab"
              aria-selected={album === a.id}
              onClick={() => setAlbum(a.id)}
              className={`group relative aspect-[4/3] overflow-hidden text-left outline-offset-4 ${album === a.id ? 'ring-4 ring-blue' : ''}`}
            >
              <Image src={a.cover || a.images[0]?.src} alt="" fill sizes="(min-width:768px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-navy/85 to-transparent" />
              <span className="absolute bottom-4 left-4 right-4 text-white">
                <span className="block text-[1.1rem] font-semibold leading-tight">{a.title}</span>
                <span className="text-[12px] opacity-80">{a.images.length} photos</span>
              </span>
            </button>
          ))}
        </div>
      )}
      <GalleryGrid key={album} items={items} />

      {gallery.videos.length > 0 && (
        <div className="mt-24">
          <h2 className="mb-10 text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">Videos</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {gallery.videos.map((v) => (
              <Video key={v.youtubeId} id={v.youtubeId} title={v.title} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
