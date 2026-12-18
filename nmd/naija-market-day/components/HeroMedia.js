'use client';
import { useEffect, useState } from 'react';
import { HERO_VIDEOS } from '../lib/hero-videos';

// Hero background: a looping video that changes on each reload (WEB-07). The still image shows
// while the video loads, if it fails, on slow connections, and for reduced-motion users.
// Phones download the smaller size; large screens get the full image (WEB-36).
// posters: the hero pictures (admin can upload several in Site content > Site pictures); index picks the one
// showing. Several pictures fade into each other as the next-market card changes.
function sized(url, w) { return String(url).replace(/w=\d+/, 'w=' + w); }

export default function HeroMedia({ poster, posters, index = 0 }) {
  const list = posters && posters.length ? posters : [poster];
  const current = index % list.length;
  const [src, setSrc] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = navigator.connection && navigator.connection.saveData;
    const slow = navigator.connection && /2g/.test(navigator.connection.effectiveType || '');
    if (reduce || saveData || slow) return;
    setSrc(HERO_VIDEOS[Math.floor(Math.random() * HERO_VIDEOS.length)]);
  }, []);

  return (
    <>
      {list.map((p, i) => (
        <img
          key={p + i}
          className="poster"
          src={sized(p, 1200)}
          srcSet={/w=\d+/.test(p) ? `${sized(p, 800)} 800w, ${sized(p, 1200)} 1200w, ${p} 2000w` : undefined}
          sizes="100vw"
          fetchPriority={i === 0 ? 'high' : undefined}
          loading={i === 0 ? undefined : 'lazy'}
          alt=""
          style={list.length > 1 ? { opacity: i === current ? 1 : 0, transition: 'opacity 700ms ease-out' } : undefined}
        />
      ))}
      {src && !failed && list.length === 1 && (
        <video
          className="poster hero-video"
          src={src}
          poster={sized(list[0], 800)}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setFailed(true)}
          aria-hidden="true"
          style={{ objectFit: 'cover' }}
        />
      )}
    </>
  );
}
