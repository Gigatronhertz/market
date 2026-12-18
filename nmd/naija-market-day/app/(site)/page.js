import Link from 'next/link';
import { serverGet } from '@/lib/server-api';
import { money } from '@/lib/format';
import NewsletterForm from '@/components/NewsletterForm';
import BannerSlot from '@/components/BannerSlot';
import HomeHero from '@/components/HomeHero';
import StopCarousel from '@/components/StopCarousel';
import { siteImage, siteImages } from '@/lib/site-images';

// Homepage, built from the V1 design (Home v1): hero with the next market, market news ticker, upcoming
// market cards, about, sponsors, food band, Online Stores, gallery, vendor steps, summit and newsletter,
// and the home banner slot. Everything shown comes from the live API; the design's photos fill in where
// a market or gallery has no picture yet.
export const dynamic = 'force-dynamic';

// Pictures for the hero, the market cards and the photo bands come from Site content > Site pictures
// in the admin panel (lib/site-images.js), with the design's photos until the admin uploads their own.
const DESIGN_GALLERY = [
  ['https://naijamarketday.com/wp-content/uploads/2024/06/Naija-Market-Day-drone.jpg', 'From above', '2024'],
  ['https://naijamarketday.com/wp-content/uploads/2024/09/BNP8259.jpg', 'Brandon', '2024'],
  ['https://naijamarketday.com/wp-content/uploads/2024/09/BNP8235.jpg', 'Brandon', '2024'],
  ['https://naijamarketday.com/wp-content/uploads/2024/06/IMG-20240612-WA0157.jpg', 'Manitoba', '2024'],
  ['https://naijamarketday.com/wp-content/uploads/2024/09/BNP8242.jpg', 'Brandon', '2024'],
  ['https://naijamarketday.com/wp-content/uploads/2026/01/DSC_0383.jpg', 'On tour', '2025'],
];
const STEPS = ['Apply to a market from its page', 'Pay your booth fee and pick your spot', 'Open an online store to sell all year', 'Check in on the day with your QR code'];
const COUNT = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const ARROW = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>;

function dateParts(ymd) {
  const d = new Date(String(ymd) + 'T12:00:00');
  if (isNaN(d)) return { short: String(ymd || ''), long: String(ymd || '') };
  return {
    short: d.toLocaleDateString('en-CA', { month: 'short', day: '2-digit' }).toUpperCase().replace('.', ''),
    long: d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }).replace('.', ''),
  };
}

export default async function Home() {
  const [markets, listings, sponsors, gallery, posts, pics] = await Promise.all([
    serverGet('/markets'), serverGet('/marketplace/listings'), serverGet('/sponsors'), serverGet('/gallery'), serverGet('/blog'), serverGet('/site-images'),
  ]);
  const heroes = siteImages(pics, 'hero');
  const STOP_PHOTOS = siteImages(pics, 'stops');
  const all = Array.isArray(markets) ? markets : [];
  const upcoming = all.filter((m) => m.effective_status === 'published');
  const stops = upcoming.map((m, i) => {
    const p = dateParts(m.date);
    return { id: m.id, name: m.name, city: m.city, venue: m.venue, shortDate: p.short, longDate: p.long, img: m.flyer_url || STOP_PHOTOS[i % STOP_PHOTOS.length] };
  });
  const cities = [...new Set(stops.map((s) => s.city))];
  const next = stops[0];
  const pastCities = [...new Set(all.map((m) => m.city).filter(Boolean))];
  const products = (Array.isArray(listings) ? listings : []).slice(0, 4);
  const photos = (Array.isArray(gallery) ? gallery : []).filter((g) => g.kind === 'photo').slice(0, 6);
  const galleryItems = photos.length
    ? photos.map((g) => [g.url, g.title || g.market_name, String(g.date || '').slice(0, 4)])
    : DESIGN_GALLERY;
  const news = [
    next && { tag: 'NEXT UP', text: `${next.city} market day, ${next.longDate}${next.venue ? ' at ' + next.venue : ''}. Free entry.`, href: `/markets/${next.id}` },
    stops.length > 1 && { tag: 'VENDORS', text: `Booths for ${cities.slice(0, 3).join(', ')} are open for applications.`, href: '/markets' },
    { tag: 'SUMMIT', text: 'Summit registration is open. Free for attendees.', href: '/summit' },
    ...(Array.isArray(posts) ? posts.slice(0, 2).map((p) => ({ tag: 'BLOG', text: p.title, href: `/news/${p.slug}` })) : []),
    { tag: 'STORES', text: 'Shop between market days in Online Stores.', href: '/market-square' },
  ].filter(Boolean);

  return (
    <div className="ds-home">
      <HomeHero stops={stops.slice(0, 4)} poster={heroes[0]} posters={heroes} />

      <div className="ds-news bleed" aria-label="Announcements">
        <div className="lead">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 11 18-5v12L3 14v-3z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></svg>
          <span>Market news</span>
        </div>
        <div className="track">
          <div className="run">
            {[0, 1].map((copy) => (
              <div key={copy} style={{ display: 'flex', flex: 'none' }} aria-hidden={copy === 1 ? 'true' : undefined}>
                {news.map((a, i) => <Link key={i} href={a.href} tabIndex={copy === 1 ? -1 : undefined}><span className="tag">{a.tag}</span>{a.text}</Link>)}
              </div>
            ))}
          </div>
        </div>
      </div>

      <section id="tour" className="ds-sec" aria-label="Upcoming markets">
        <div className="ds-head">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="ds-h2">{cities.length > 1 ? `${COUNT[cities.length] || cities.length} cities, one market` : 'Upcoming markets'}</h2>
            <Link href="/markets">All upcoming markets</Link>
          </div>
          <p>This is a real market you can walk through. Come in person, taste the food, try on the fabric and meet the makers face to face.</p>
        </div>
        {stops.length ? <StopCarousel stops={stops} /> : <p className="muted">No upcoming markets are published yet. Check back soon.</p>}
      </section>

      <section id="about" className="ds-sec">
        <div className="ds-split">
          <div className="ds-photo">
            <div className="ph" role="img" aria-label="Crowd browsing stalls at Naija Market Day" style={{ backgroundImage: `url(${siteImage(pics, 'about')})` }} />
            <div className="free"><b>Free</b><span>and open to everyone</span></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start' }}>
            <span className="ds-badge">ABOUT US</span>
            <h2 style={{ margin: 0, font: '800 clamp(34px,4.2vw,52px)/1.02 var(--font-display)', letterSpacing: '-0.03em', textWrap: 'balance' }}>A taste of home, wherever the tour lands</h2>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.6, color: 'var(--ink-700)', maxWidth: 540 }}>Naija Market Day is a travelling African market. We bring food, fashion, art, music and small businesses together in one family-friendly day, and help vendors reach new customers in every city we visit.</p>
            {pastCities.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ font: '600 14px/1 var(--font-body)', color: 'var(--ink-500)' }}>Where we&apos;ve been</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{pastCities.map((c) => <span key={c} className="ds-pill">{c}</span>)}</div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
              <span className="lift"><Link className="btn btn-ink" href="/about">Our story {ARROW}</Link></span>
              <span className="lift"><Link className="btn" href="/contact">Contact us</Link></span>
            </div>
          </div>
        </div>
      </section>

      {Array.isArray(sponsors) && sponsors.length > 0 && (
        <section aria-label="Sponsors" style={{ marginTop: 56 }}>
          <div className="ds-card ds-sponsors">
            <span className="l">Supported by</span>
            <div className="row">
              {sponsors.map((sp) => {
                const logo = <img src={sp.logo_url} alt={sp.name} loading="lazy" />;
                return sp.link ? <a key={sp.id} href={sp.link} target="_blank" rel="noopener" aria-label={sp.name}>{logo}</a> : <span key={sp.id}>{logo}</span>;
              })}
            </div>
          </div>
        </section>
      )}

      <section style={{ marginTop: 96 }}>
        <div className="ds-food">
          <div className="t">
            <p>Come hungry. Leave with a bag full of adire.</p>
            <p>Jollof, suya and home cooking from vendors in every city, plus fabric, beads and crafts made by the people selling them.</p>
          </div>
          <div className="i"><img src={siteImage(pics, 'food')} alt="Jollof rice with grilled fish" loading="lazy" /></div>
        </div>
      </section>

      {products.length > 0 && (
        <section id="square" className="ds-sec">
          <div className="ds-head">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 className="ds-h2">Online Stores</h2>
              <p>Shop between market days. Chat to the vendor, then pay them directly.</p>
            </div>
            <Link href="/market-square">Browse everything</Link>
          </div>
          <div className="ds-products">
            {products.map((p) => (
              <Link key={p.id} className="ds-card ds-product" href={'/product/' + p.id} style={{ color: 'inherit', textDecoration: 'none' }}>
                <div className="img" role="img" aria-label={p.name} style={p.photo ? { backgroundImage: `url(${p.photo})` } : undefined} />
                <div className="b">
                  <span className="n">{p.name}</span>
                  <span className="v">{p.vendor_name}{p.vendor_city ? ' · ' + p.vendor_city : ''}</span>
                  <div className="f">
                    <span className="ds-date" style={{ fontSize: 15 }}>{money(p.sale_price_cents || p.price_cents)} CAD</span>
                    <span className="btn btn-sm">View</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="gallery" className="ds-sec">
        <div className="ds-head">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 className="ds-h2">Over the years</h2>
            <p>Scenes from the stalls, the crowds and the stage.</p>
          </div>
          <Link href="/past-markets">Full gallery</Link>
        </div>
        <div className="ds-gallery">
          {galleryItems.map(([url, city, year], i) => (
            <figure key={i}>
              <div role="img" aria-label={'Naija Market Day, ' + city} style={{ backgroundImage: `url(${url})` }} />
              <figcaption>{city}{year && <span>{year}</span>}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="sell" style={{ marginTop: 96 }}>
        <div className="ds-sell">
          <div className="i"><img src={siteImage(pics, 'sell')} alt="Street food vendor serving customers" loading="lazy" /></div>
          <div className="t">
            <span className="ds-badge solid">FOR VENDORS</span>
            <h2>Bring your stall to Naija Market Day</h2>
            <div className="ds-steps">{STEPS.map((t, i) => <div key={t}><b>{String(i + 1).padStart(2, '0')}</b>{t}</div>)}</div>
            <span className="lift"><Link className="btn btn-ink btn-lg" href={next ? `/markets/${next.id}/apply` : '/markets'}>Apply to a market</Link></span>
          </div>
        </div>
      </section>

      <section className="ds-pair" style={{ marginTop: 96 }}>
        <div id="summit" className="ds-card">
          <span className="ds-badge adire">ANNUAL SUMMIT</span>
          <h3>The Naija Market Day Summit</h3>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: 'var(--ink-700)', maxWidth: 440 }}>Talks and workshops for the community and vendors. Free for attendees. Vendors can book a stand.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 'auto' }}>
            <span className="lift"><Link className="btn btn-gold" href="/summit">Register to attend</Link></span>
            <span className="lift"><Link className="btn" href="/summit">Book a stand</Link></span>
          </div>
        </div>
        <div className="dark">
          <h3>Hear when market day lands in your city</h3>
          <p>One email per market. No spam.</p>
          <NewsletterForm />
        </div>
      </section>

      <div style={{ marginTop: 56 }}><BannerSlot location="home" /></div>
    </div>
  );
}
