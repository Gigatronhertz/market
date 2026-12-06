'use client';
import { useEffect, useState } from 'react';
import NewsletterForm from './NewsletterForm';

// Newsletter prompt (WEB-11): appears once per visitor, after a short time or after scrolling.
// Dismissing it, or subscribing, stops it from coming back. This is a per-browser preference, kept in localStorage.
const KEY = 'nmd_newsletter_prompt';

export default function NewsletterPrompt() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let seen = null;
    try { seen = localStorage.getItem(KEY); } catch { /* private mode: show the prompt */ }
    if (seen) return undefined;
    let timer;
    const reveal = () => { setShow(true); window.removeEventListener('scroll', onScroll); clearTimeout(timer); };
    const onScroll = () => { if (window.scrollY > 400) reveal(); };
    timer = setTimeout(reveal, 15000);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(timer); window.removeEventListener('scroll', onScroll); };
  }, []);

  function close() {
    try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    setShow(false);
  }

  if (!show) return null;
  return (
    <div role="dialog" aria-label="Subscribe to news" style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 60, background: '#fff', border: '1px solid var(--line)', borderRadius: 14, padding: 18, width: 'min(360px, calc(100vw - 32px))', boxShadow: '0 12px 36px rgba(0,0,0,.18)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12 }}>
        <div>
          <b>Get market news</b>
          <p className="muted" style={{ margin: '4px 0 12px', fontSize: 14 }}>Dates, vendor giveaways and new markets, once in a while.</p>
        </div>
        <button className="btn ghost small-btn" type="button" aria-label="Close" onClick={close}>×</button>
      </div>
      <NewsletterForm onSubscribed={close} />
    </div>
  );
}
