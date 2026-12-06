'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

// Rotating banner ad for one slot ("home" or "blog"), filled from the admin Banner ads screen (WEB-10, WEB-29).
// Only banners that are live today appear. With more than one live banner, the slot rotates at each banner's frequency.
export default function BannerSlot({ location }) {
  const [banners, setBanners] = useState([]);
  const [i, setI] = useState(0);

  useEffect(() => {
    api('/banners?location=' + encodeURIComponent(location)).then((rows) => setBanners(Array.isArray(rows) ? rows : [])).catch(() => setBanners([]));
  }, [location]);

  useEffect(() => {
    if (banners.length < 2) return undefined;
    const seconds = Math.max(3, Number(banners[i]?.frequency_seconds) || 6);
    const t = setTimeout(() => setI((n) => (n + 1) % banners.length), seconds * 1000);
    return () => clearTimeout(t);
  }, [banners, i]);

  if (!banners.length) return null;
  const b = banners[i % banners.length];
  const img = <img src={b.image_url} alt={b.advertiser ? 'Advertisement from ' + b.advertiser : 'Advertisement'} style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 12, display: 'block' }} />;
  return (
    <aside aria-label="Advertisement" style={{ margin: '24px 0' }}>
      <div className="small muted" style={{ marginBottom: 6 }}>Advertisement</div>
      {b.link ? <a href={b.link} target="_blank" rel="noopener noreferrer sponsored">{img}</a> : img}
    </aside>
  );
}
