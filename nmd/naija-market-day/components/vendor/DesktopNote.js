'use client';
import { useEffect, useState } from 'react';

// On phones the vendor portal shows a short note that it is best used on a desktop or tablet (VEN-07).
// The vendor can still continue, and can dismiss the note. The dismissal is a per-browser preference.
const KEY = 'nmd-vendor-desktop-note-dismissed';

export default function DesktopNote() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let dismissed = false;
    try { dismissed = localStorage.getItem(KEY) === '1'; } catch { /* private mode: show the note */ }
    const phone = window.matchMedia && window.matchMedia('(max-width: 720px)').matches;
    setShow(!!phone && !dismissed);
  }, []);
  if (!show) return null;
  return (
    <div role="note" className="card" style={{ padding: 14, display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <span className="small">The vendor portal is best viewed on a desktop or tablet. You can still continue here.</span>
      <button className="btn ghost" type="button" onClick={() => {
        try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
        setShow(false);
      }}>Dismiss</button>
    </div>
  );
}
