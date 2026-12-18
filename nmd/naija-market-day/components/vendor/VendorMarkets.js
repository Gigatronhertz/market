'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate } from '../../lib/format';
import { Hello, Kpi, StatusPill, Trouble, DateStamp, Pill } from '../dash/Dash';

// Find markets inside the vendor portal: every upcoming market, with the vendor's own status on each.
// View and Book stay inside /vendor, so vendors never land back on the public site.
export default function VendorMarkets() {
  const [markets, setMarkets] = useState(null);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState('');
  const [city, setCity] = useState('All');
  const [q, setQ] = useState('');
  const [show, setShow] = useState('open');

  const load = () => {
    setError(''); setMarkets(null);
    api('/markets').then(setMarkets).catch((e) => { setError(e.message); setMarkets([]); });
    api('/vendor/applications').then(setMine).catch(() => setMine([]));
  };
  useEffect(() => { load(); }, []);

  const byMarket = useMemo(() => {
    const out = {};
    for (const a of mine) if (!out[a.market_id] || a.status !== 'draft') out[a.market_id] = a;
    return out;
  }, [mine]);
  const isOpen = (m) => m.applications_open ?? m.effective_status === 'published';
  const cities = useMemo(() => ['All', ...Array.from(new Set((markets || []).map((m) => m.city).filter(Boolean)))], [markets]);
  const shown = (markets || [])
    .filter((m) => city === 'All' || m.city === city)
    .filter((m) => show === 'all' || (show === 'open' ? isOpen(m) : !!byMarket[m.id]))
    .filter((m) => !q.trim() || `${m.name} ${m.city} ${m.venue || ''}`.toLowerCase().includes(q.trim().toLowerCase()));
  const open = (markets || []).filter(isOpen).length;
  const booked = Object.values(byMarket).filter((a) => a.payment_status === 'paid').length;

  return (
    <div className="zk dsx">
      <Hello kicker="Find markets" title="Markets you can trade at" sub="See every upcoming market, open the details and book a booth, all from here." />
      {error && <Trouble message={error} onRetry={load} />}
      {markets && !error && (
        <div className="dsx-kpis">
          <Kpi icon="calendar" tone="palm" label="Open for booking" value={open} sub="Upcoming markets" />
          <Kpi icon="clipboard" tone="turmeric" label="Markets you applied to" value={Object.keys(byMarket).length} sub="Any status" />
          <Kpi icon="ticket" tone="adire" label="Booths paid" value={booked} sub="Across all markets" href="/vendor/booth" />
        </div>
      )}
      <div className="dsx-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="dsx-tools">
          <input type="search" placeholder="Search by market, city or venue" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search markets" />
          <div className="dsx-tabs" role="group" aria-label="Which markets">
            {[['open', 'Open now'], ['mine', 'Applied'], ['all', 'All upcoming']].map(([k, l]) => (
              <button key={k} type="button" className="dsx-tab" aria-pressed={show === k} onClick={() => setShow(k)}>{l}</button>
            ))}
          </div>
        </div>
        {cities.length > 2 && (
          <div className="dsx-tabs" role="group" aria-label="Filter by city">
            {cities.map((c) => <button key={c} type="button" className="dsx-tab" aria-pressed={city === c} onClick={() => setCity(c)}>{c === 'All' ? 'All cities' : c}</button>)}
          </div>
        )}
      </div>
      {!markets ? <p className="muted">Loading markets...</p> : shown.length ? (
        <div className="dsx-mkts">
          {shown.map((m) => <MarketTile key={m.id} m={m} app={byMarket[m.id]} />)}
        </div>
      ) : !error && (
        <div className="dsx-card"><p className="muted" style={{ margin: 0 }}>{show === 'mine' ? 'You have not applied to any of these markets yet.' : 'No markets match. Try another city or clear the search.'}</p></div>
      )}
    </div>
  );
}

export function MarketTile({ m, app }) {
  // Booking is open when the market is published and today is inside its application window.
  const openNow = m.applications_open ?? m.effective_status === 'published';
  const left = m.vendor_spots_left;
  const cap = m.vendor_capacity;
  return (
    <article className="dsx-mkt">
      <div className="dsx-mkt-img" style={m.flyer_url ? { background: `url(${JSON.stringify(m.flyer_url)}) center/cover` } : undefined}>
        <DateStamp date={m.date} />
        {app ? <StatusPill status={app.payment_status === 'paid' && app.status === 'draft' ? 'paid' : app.status} /> : <Pill tone={openNow ? 'palm' : 'ink'}>{openNow ? 'Booking open' : 'Booking closed'}</Pill>}
      </div>
      <div className="dsx-mkt-b">
        <h3>{m.name}</h3>
        <span className="m">{m.city} · {fmtDate(m.date)}{m.start_time ? ' · ' + m.start_time : ''}{m.venue ? ' · ' + m.venue : ''}</span>
        {m.description && <p>{m.description.length > 120 ? m.description.slice(0, 117) + '...' : m.description}</p>}
        {cap ? (
          <div>
            <div className="dsx-bar" aria-hidden="true"><i style={{ width: `${Math.round(((cap - (left ?? cap)) / cap) * 100)}%` }} /></div>
            <span className="m">{left ?? cap} of {cap} vendor spots left</span>
          </div>
        ) : null}
        <div className="dsx-mkt-f">
          <Link className="btn btn-ink btn-sm" href={`/vendor/markets/${m.id}`}>View market</Link>
          {app && app.status !== 'draft'
            ? <Link className="btn ghost btn-sm" href={`/vendor/applications/${app.id}`}>My application</Link>
            : openNow && <Link className="btn btn-gold btn-sm" href={`/vendor/markets/${m.id}/book`}>{app ? 'Continue booking' : 'Book a booth'}</Link>}
        </div>
      </div>
    </article>
  );
}
