'use client';
import { useEffect, useState } from 'react';
import { HERO_VIDEOS } from '../lib/hero-videos';

// Hero background: a looping video that changes on each reload (WEB-07). The still image shows
// while the video loads, if it fails, on slow connections, and for reduced-motion users.
// Phones download the smaller size; large screens get the full image (WEB-36).
function sized(url, w) { return String(url).replace(/w=\d+/, 'w=' + w); }

export default function HeroMedia({ poster }) {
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
      <img className="poster" src={sized(poster, 1200)} srcSet={`${sized(poster, 800)} 800w, ${sized(poster, 1200)} 1200w, ${poster} 2000w`} sizes="100vw" fetchPriority="high" alt="" />
      {src && !failed && (
        <video
          className="poster hero-video"
          src={src}
          poster={sized(poster, 800)}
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
