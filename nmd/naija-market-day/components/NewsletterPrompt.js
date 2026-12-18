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
    <div role="dialog" aria-label="Get market updates" className="ds-prompt">
      <div className="ds-prompt-bar" />
      <div style={{ padding: '20px 22px 22px', position: 'relative' }}>
        <button className="ds-prompt-x" type="button" aria-label="Dismiss" onClick={close}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <b style={{ display: 'block', font: '800 24px/1.1 var(--font-display)', letterSpacing: '-0.02em', paddingRight: 40 }}>Don&apos;t miss market day</b>
        <p style={{ margin: '10px 0 12px', fontSize: 15, lineHeight: 1.5, color: 'var(--ink-700)' }}>Get dates, vendor giveaways and new stores in your inbox. One email per market.</p>
        <NewsletterForm onSubscribed={close} />
      </div>
    </div>
  );
}
