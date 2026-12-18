'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import HeroMedia from './HeroMedia';

// Homepage hero from the V1 design (WEB-06, WEB-07): kicker, headline, two buttons, and a framed
// picture with a card for the next market. The card cycles through the upcoming markets every few
// seconds; the buttons follow the market on the card. The frame plays the background video (WEB-07).
const PIN = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>;

export default function HomeHero({ stops, poster, posters }) {
  const [tick, setTick] = useState(0);
  const [fade, setFade] = useState(false);
  const n = stops.length;
  const pics = posters && posters.length ? posters : [poster];
  const turns = Math.max(n, pics.length);
  const ci = n ? tick % n : 0;

  useEffect(() => {
    if (turns < 2) return undefined;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;
    const t = setInterval(() => go(null), 4000);
    return () => clearInterval(t);
  }, [turns]); // eslint-disable-line react-hooks/exhaustive-deps

  function go(to) {
    setFade(true);
    setTimeout(() => { setTick((c) => (to != null ? to : c + 1)); setFade(false); }, 260);
  }

  const s = stops[ci];
  return (
    <section className="ds-hero bleed" aria-label="Welcome">
      <div className="ds-hero-in">
        <div className="ds-hero-copy">
          <span className="ds-kicker">Africa&apos;s largest bustling market in North America</span>
          <h1>Come experience the best of African market</h1>
          <p className="sub">The only travelling African market in North America. Food, fashion, music and small businesses, free to attend.</p>
          <div className="actions">
            <span className="lift"><Link className="btn btn-ink btn-lg" href={s ? `/markets/${s.id}` : '/markets'}>{PIN}Register as guest</Link></span>
            <span className="lift"><Link className="btn btn-lg" href={s ? `/markets/${s.id}/apply` : '/markets'}>Apply as vendor</Link></span>
          </div>
        </div>
        <div className="ds-hero-media">
          <div className="ds-hero-frame">
            <HeroMedia poster={poster} posters={pics} index={tick} />
          </div>
          <div className="ds-next" aria-live="polite">
            <span className="lbl">{ci === 0 ? 'Next market' : 'Coming up'}</span>
            <div className={'body' + (fade ? ' fade' : '')}>
              {s ? (
                <>
                  <span className="city">{s.city}</span>
                  <span className="date">{s.longDate}</span>
                  <span className="venue">{(s.venue ? s.venue + ' · ' : '') + 'Free entry'}</span>
                </>
              ) : (
                <>
                  <span className="city">Dates soon</span>
                  <span className="venue">The next tour dates are on their way.</span>
                </>
              )}
            </div>
            {n > 1 && (
              <div className="ds-dots">
                {stops.map((m, i) => (
                  <button key={m.id} type="button" aria-label={'Show ' + m.city} aria-current={i === ci ? 'true' : 'false'} onClick={() => go(i)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
