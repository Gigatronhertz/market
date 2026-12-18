import Link from 'next/link';
import { serverGet } from '@/lib/server-api';
import { siteImage } from '@/lib/site-images';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'About us · Naija Market Day',
  description: 'Naija Market Day is a travelling African market bringing food, fashion, art, music and small businesses to cities across North America.',
};

// About page from the V1 design (about.dc.html). The list of cities comes from the markets on record.
const VALUES = [
  ['Community first', 'A market is a meeting place. We build days where families, friends and strangers share food, music and culture.'],
  ['Small business, big stage', 'We give African-owned businesses a place to sell, grow their following and meet customers face to face.'],
  ['Open to everyone', 'Entry is free. You don’t need to be African to enjoy jollof, try on Ankara or dance to afrobeats.'],
];
const WAYS = [
  ['Visit a market', 'Find the next market day near you and register as a guest. It’s free.', 'See markets', '/markets'],
  ['Become a vendor', 'Apply for a booth at an upcoming market or open an online store.', 'Apply as vendor', '/markets'],
  ['Partner with us', 'Sponsor a market, advertise, or bring Naija Market Day to your city.', 'Contact us', '/contact'],
];
const ARROW = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>;

export default async function About() {
  const [list, pics] = await Promise.all([serverGet('/markets'), serverGet('/site-images')]);
  const markets = list || [];
  const cities = [...new Set(markets.map((m) => m.city).filter(Boolean))];
  const h2 = { margin: '0 0 32px', font: '800 clamp(27px,3.3vw,42px)/1.05 var(--font-display)', letterSpacing: '-0.03em' };
  return (
    <div className="ds-home">
      <section className="ds-hero bleed">
        <div className="ds-hero-in" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,440px),1fr))' }}>
          <div className="ds-hero-copy" style={{ gap: 22 }}>
            <span className="ds-kicker">About us</span>
            <h1 style={{ fontSize: 'clamp(34px,4.2vw,54px)', lineHeight: 1.04 }}>A taste of home, wherever the tour lands</h1>
            <p className="sub" style={{ fontSize: 19, maxWidth: 540 }}>Naija Market Day is a travelling African market. We bring food, fashion, art, music and small businesses together for one family-friendly day in cities across North America.</p>
          </div>
          <div className="ds-hero-frame" style={{ height: 420 }}>
            <img className="poster" src={siteImage(pics, 'about_page')} alt="Aerial view of the market crowd" />
          </div>
        </div>
      </section>

      <section className="ds-sec ds-split" style={{ alignItems: 'start' }}>
        <h2 style={{ ...h2, margin: 0 }}>Our story</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, fontSize: 18, lineHeight: 1.65, color: 'var(--ink-700)', maxWidth: 620 }}>
          <p style={{ margin: 0 }}>It started with a simple idea: the open markets of home, from Bodija to Balogun, are where community happens. You go for pepper and leave with news, a new outfit and a plate of suya.</p>
          <p style={{ margin: 0 }}>We wanted that feeling in Canada. So we built a market that travels, setting up stalls, a stage and a food court in a new city every few weeks, and inviting everyone to come through.</p>
          <p style={{ margin: 0 }}>Today Naija Market Day is the largest travelling African market in North America, and a launch pad for the African-owned businesses who make it.</p>
        </div>
      </section>

      <section className="ds-sec">
        <h2 style={h2}>What we stand for</h2>
        <div className="ds-values">
          {VALUES.map(([t, d]) => <div key={t} className="ds-card"><span className="dia" /><b>{t}</b><span>{d}</span></div>)}
        </div>
      </section>

      {cities.length > 0 && (
        <section style={{ marginTop: 96 }}>
          <div className="ds-been">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2>Where we&apos;ve been</h2>
              <p>Every stop brings new vendors, new customers and a few new friends.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{cities.map((c) => <span key={c} className="c">{c}</span>)}</div>
          </div>
        </section>
      )}

      <section className="ds-sec">
        <h2 style={h2}>Get involved</h2>
        <div className="ds-values">
          {WAYS.map(([t, d, cta, href]) => (
            <Link key={t} className="ds-card" href={href}><b>{t}</b><span>{d}</span><span className="go">{cta}{ARROW}</span></Link>
          ))}
        </div>
      </section>
    </div>
  );
}
