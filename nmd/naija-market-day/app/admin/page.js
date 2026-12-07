'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { Table, MarketSelect, money, fmtDate, fmtDateTime, useData } from '@/components/admin/ui';
import { Sparkline, AreaChart, Donut, HBars } from '@/components/admin/Charts';
import OrdersTable from '@/components/admin/OrdersTable';

// Admin home, laid out like the Shopify admin home: header with a date-range control, a setup checklist,
// a row of headline numbers with sparklines, one large chart with metric tabs, then activity and top lists.
const STATUS_COLOURS = { under_review: '#F2D84B', more_info: '#FB923C', approved: '#3CC08A', declined: '#F87171', submitted: '#60A5FA', waitlisted: '#A78BFA', draft: '#94A3B8', offered: '#7BE0B4' };
const PALETTE = ['#3CC08A', '#F2D84B', '#7BE0B4', '#60A5FA', '#F472B6', '#A78BFA'];
const RANGES = [
  { label: 'All dates', from: '', to: '' },
  { label: 'Upcoming', from: 'today', to: '' },
  { label: 'Next 90 days', from: 'today', to: '+90' },
];
const cap = (s) => String(s || '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const shortDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
const ymd = (offset = 0) => { const t = new Date(); t.setDate(t.getDate() + offset); return t.toISOString().slice(0, 10); };

function Panel({ title, action, children, style }) {
  return (
    <section className="card" style={{ padding: 20, ...style }}>
      {(title || action) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <h2 style={{ fontSize: 16, margin: 0, fontWeight: 650 }}>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function Metric({ label, value, sub, spark, href }) {
  const inner = (
    <div className="card dash-tile" style={{ padding: 18, display: 'grid', gap: 4, height: '100%' }}>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{sub}</div>
      {spark && spark.length > 1 && <div style={{ marginTop: 6 }}><Sparkline values={spark} width={200} height={34} /></div>}
    </div>
  );
  return href ? <Link href={href} style={{ color: 'inherit', textDecoration: 'none' }}>{inner}</Link> : inner;
}

function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
      {tabs.map((t) => (
        <button key={t.key} type="button" role="tab" aria-selected={value === t.key} onClick={() => onChange(t.key)}
          className="btn ghost small-btn" style={{ background: value === t.key ? 'var(--soft, #16392B)' : 'transparent', fontWeight: value === t.key ? 650 : 500 }}>
          <i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: t.color, marginRight: 6 }} />{t.label}
        </button>
      ))}
    </div>
  );
}

export default function AdminHome() {
  const [range, setRange] = useState(0);
  const [city, setCity] = useState('');
  const [marketId, setMarketId] = useState('');
  const [metric, setMetric] = useState('attended');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [compare, setCompare] = useState({ a: '', b: '' });
  const [pair, setPair] = useState({ a: null, b: null });
  const markets = useData('/admin/markets');
  const activity = useData('/admin/activity?limit=8');

  const query = useMemo(() => {
    const p = new URLSearchParams();
    const r = RANGES[range];
    if (r.from) p.set('from', r.from === 'today' ? ymd() : r.from);
    if (r.to) p.set('to', r.to === '+90' ? ymd(90) : r.to);
    if (city) p.set('city', city);
    if (marketId) p.set('market_id', marketId);
    return p.toString();
  }, [range, city, marketId]);

  useEffect(() => {
    api('/admin/dashboard' + (query ? '?' + query : '')).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message));
  }, [query]);

  useEffect(() => {
    if (!compare.a || !compare.b) { setPair({ a: null, b: null }); return; }
    Promise.all([api('/admin/dashboard?market_id=' + compare.a), api('/admin/dashboard?market_id=' + compare.b)])
      .then(([a, b]) => setPair({ a, b })).catch(() => setPair({ a: null, b: null }));
  }, [compare]);

  const cities = [...new Set((markets.data || []).map((m) => m.city))].sort();
  const perMarket = data?.attendance?.per_market || [];
  const byDate = [...perMarket].sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const totals = { registered: 0, walkins: 0, attended: 0 };
  perMarket.forEach((r) => { totals.registered += r.registered; totals.walkins += r.walkins; totals.attended += r.attended; });
  const booths = data ? data.cards.booths_sold + data.cards.booths_available + (data.cards.booths_reserved || 0) : 0;
  const cardsOk = !!data;
  const seasonTabs = [
    { key: 'registered', label: 'Registered', color: '#60A5FA' },
    { key: 'attended', label: 'Attended', color: '#3CC08A' },
    { key: 'walkins', label: 'Walk-ins', color: '#F2D84B' },
  ];
  const tabColour = seasonTabs.find((t) => t.key === metric).color;

  const setup = data ? [
    { done: data.cards.upcoming_markets > 0, label: 'Publish an upcoming market', href: '/admin/markets' },
    { done: booths > 0, label: 'Set up booths for a market', href: '/admin/booths' },
    { done: booths > 0 && data.cards.applications_awaiting_review === 0 && data.vendors.by_status.length > 0, label: 'Review every vendor application', href: '/admin/applications' },
    { done: totals.registered > 0, label: 'Get guests registered', href: '/admin/guests' },
    { done: data.cards.active_marketplace_subscriptions > 0, label: 'Get a vendor onto the marketplace', href: '/admin/marketplace' },
  ] : [];
  const setupDone = setup.filter((s) => s.done).length;

  const rowIcon = (bg, letter) => <span className="zk-ico" style={{ background: bg }}>{letter}</span>;
  const statusPill = (ok, okText, badText) => <span className={'zk-pill ' + (ok ? '' : 'warn')}>{ok ? okText : badText}</span>;
  return (
    <div className="zk">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 26, margin: 0 }}>Home</h1>
          <p className="zk-muted" style={{ margin: '4px 0 0', fontSize: 14 }}>How your markets, vendors and guests are doing.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <select aria-label="Date range" value={range} onChange={(e) => setRange(Number(e.target.value))} className="zk-btn">
            {RANGES.map((r, i) => <option key={r.label} value={i}>{r.label}</option>)}
          </select>
          <a className="zk-btn" href={'/api/admin/dashboard.csv' + (query ? '?' + query : '')}>Export</a>
          <Link className="zk-btn primary" href="/admin/markets/new">Create market</Link>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <select aria-label="City" value={city} onChange={(e) => setCity(e.target.value)} className="zk-btn">
          <option value="">All cities</option>{cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <MarketSelect value={marketId} onChange={setMarketId} markets={markets.data} allowAll />
        {error && <p role="alert" style={{ color: '#B91C1C', margin: 0, alignSelf: 'center' }}>{error}</p>}
      </div>

      {!cardsOk ? <p className="zk-muted">Loading your numbers...</p> : (
        <>
          {setupDone < setup.length && (
            <section className="zk-card" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <h2 style={{ fontSize: 16, margin: 0 }}>Set up your season</h2>
                <span className="zk-muted" style={{ fontSize: 13 }}>{setupDone} of {setup.length} done</span>
              </div>
              <div className="zk-track" style={{ marginBottom: 6 }}><div style={{ width: (setupDone / setup.length * 100) + '%' }} /></div>
              {setup.map((s) => (
                <div key={s.label} className="zk-row">
                  {rowIcon(s.done ? '#15803D' : '#94A3B8', s.done ? '✓' : '•')}
                  <div style={{ fontSize: 14, fontWeight: 600, color: s.done ? 'var(--zk-muted)' : 'var(--zk-ink)' }}>{s.label}</div>
                  {statusPill(s.done, 'Done', 'To do')}
                  {!s.done && <Link className="zk-btn" href={s.href}>Open</Link>}
                </div>
              ))}
            </section>
          )}

          <section className="zk-card" style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, margin: '0 0 6px' }}>Season at a glance</h2>
            <div className="zk-row">
              {rowIcon('#2563EB', 'B')}
              <div><div style={{ fontWeight: 600, fontSize: 14 }}>Booth fees received</div><div className="zk-muted" style={{ fontSize: 13 }}>{data.vendors.fees_by_market.length} market{data.vendors.fees_by_market.length === 1 ? '' : 's'} in view</div></div>
              <strong style={{ fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{money(data.cards.booth_fees_cents)}</strong>
              <Sparkline values={data.vendors.fees_by_market.map((f) => f.amount_cents)} width={120} height={32} />
            </div>
            <div className="zk-row">
              {rowIcon('#7C3AED', 'S')}
              <div><div style={{ fontWeight: 600, fontSize: 14 }}>Booths sold</div><div className="zk-muted" style={{ fontSize: 13 }}>{booths ? Math.round(data.cards.booths_sold / booths * 100) : 0}% of {booths} · {data.cards.booths_available} free</div></div>
              <strong style={{ fontSize: 18 }}>{data.cards.booths_sold}</strong>
              <Link className="zk-link" href="/admin/booths">Manage booths</Link>
            </div>
            <div className="zk-row">
              {rowIcon('#0D9488', 'G')}
              <div><div style={{ fontWeight: 600, fontSize: 14 }}>Guests attended</div><div className="zk-muted" style={{ fontSize: 13 }}>{totals.registered} registered · {totals.walkins} walk-ins</div></div>
              <strong style={{ fontSize: 18 }}>{totals.attended}</strong>
              <Link className="zk-link" href="/admin/guests">View guests</Link>
            </div>
            <div className="zk-row">
              {rowIcon(data.cards.applications_awaiting_review ? '#D97706' : '#94A3B8', 'A')}
              <div><div style={{ fontWeight: 600, fontSize: 14 }}>Applications awaiting review</div><div className="zk-muted" style={{ fontSize: 13 }}>Paid applications to check</div></div>
              {statusPill(!data.cards.applications_awaiting_review, 'Clear', `${data.cards.applications_awaiting_review} to review`)}
              <Link className="zk-btn" href="/admin/applications?status=under_review">Review</Link>
            </div>
          </section>

          <div className="dash-row" style={{ display: 'grid', gap: 16, marginBottom: 16, alignItems: 'start' }}>
            <section className="zk-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                <h2 style={{ fontSize: 16, margin: 0 }}>Guests over the season</h2>
                <div className="zk-tabs" role="tablist" style={{ display: 'flex', gap: 6 }}>
                  {seasonTabs.map((t) => (
                    <button key={t.key} type="button" role="tab" aria-selected={metric === t.key} onClick={() => setMetric(t.key)}>{t.label}</button>
                  ))}
                </div>
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 4, fontVariantNumeric: 'tabular-nums' }}>
                {totals[metric]} <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--zk-muted)' }}>{seasonTabs.find((t) => t.key === metric).label.toLowerCase()}</span>
              </div>
              {byDate.length ? (
                <AreaChart labels={byDate.map((r) => shortDate(r.date))} series={[
                  { key: metric, label: seasonTabs.find((t) => t.key === metric).label, color: tabColour, values: byDate.map((r) => r[metric]) },
                ]} />
              ) : <p className="zk-muted">No markets in this view yet.</p>}
            </section>
            <section className="zk-card">
              <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Booths by tier</h2>
              {data.vendors.booths_by_tier.length ? (
                <Donut centre={data.cards.booths_sold} sub="booths sold"
                  parts={data.vendors.booths_by_tier.map((t, i) => ({ label: cap(t.tier), value: t.n, color: PALETTE[i % PALETTE.length] }))} />
              ) : <p className="zk-muted">No booths sold in this view yet.</p>}
            </section>
          </div>

          <div className="dash-row" style={{ display: 'grid', gap: 16, marginBottom: 16, alignItems: 'start' }}>
            <section className="zk-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <h2 style={{ fontSize: 16, margin: 0 }}>Recent activity</h2>
                <Link className="zk-link" href="/admin/activity">Show all activity</Link>
              </div>
              {!activity.data ? <p className="zk-muted">Loading...</p> : activity.data.length ? activity.data.map((a, i) => (
                <div key={a.id ?? i} className="zk-row" style={{ gridTemplateColumns: '40px minmax(0,1fr)' }}>
                  {rowIcon('#2563EB', (a.actor_name || a.actor_email || 'S').charAt(0).toUpperCase())}
                  <div>
                    <div style={{ fontSize: 14 }}>{cap(a.action).replace(/\./g, ' · ')}</div>
                    <div className="zk-muted" style={{ fontSize: 12 }}>{a.actor_name || a.actor_email || 'System'} · {fmtDateTime(a.created_at)}</div>
                  </div>
                </div>
              )) : <p className="zk-muted">Nothing has happened yet.</p>}
            </section>
            <section className="zk-card">
              <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Booth fees by market</h2>
              <HBars items={data.vendors.fees_by_market} label="market" value="amount_cents" format={money} />
            </section>
            <section className="zk-card">
              <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Top listings</h2>
              {data.marketplace.top_listings.length ? (
                <HBars items={data.marketplace.top_listings} label="name" value="views" format={(v) => `${v} views`} />
              ) : <p className="zk-muted" style={{ margin: 0 }}>No listing views yet.</p>}
            </section>
          </div>

          <div className="dash-row" style={{ display: 'grid', gap: 16, marginBottom: 16, alignItems: 'start' }}>
            <section className="zk-card">
              <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Applications by status</h2>
              {data.vendors.by_status.length ? (
                <Donut centre={data.vendors.by_status.reduce((n, s) => n + s.n, 0)} sub="applications"
                  parts={data.vendors.by_status.map((s) => ({ label: cap(s.status), value: s.n, color: STATUS_COLOURS[s.status] || '#94A3B8' }))} />
              ) : <p className="zk-muted" style={{ margin: 0 }}>No applications yet.</p>}
            </section>
            <section className="zk-card">
              <h2 style={{ fontSize: 16, margin: '0 0 6px' }}>Marketplace</h2>
              <div className="zk-row"><div style={{ fontSize: 14 }}>Active subscriptions</div><div /><strong>{data.marketplace.active}</strong><span className="zk-muted" style={{ fontSize: 12 }}>{data.marketplace.new_last_30_days} new in 30 days</span></div>
              <div className="zk-row"><div style={{ fontSize: 14 }}>Listings live</div><div /><strong>{data.marketplace.listings}</strong><span className="zk-muted" style={{ fontSize: 12 }}>{data.marketplace.lapsed} lapsed</span></div>
              <div className="zk-row"><div style={{ fontSize: 14 }}>Buyer chats</div><div /><strong>{data.marketplace.chats_started}</strong><span className="zk-muted" style={{ fontSize: 12 }}>started</span></div>
              <div className="zk-row"><div style={{ fontSize: 14 }}>Upcoming markets</div><div /><strong>{data.cards.upcoming_markets}</strong><Link className="zk-link" href="/admin/markets">Manage</Link></div>
            </section>
          </div>

          <OrdersTable query={query} />

          <section className="zk-card" style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Attendance by market</h2>
            <Table
              cols={[
                { key: 'market', label: 'Market' },
                { key: 'city', label: 'City' },
                { key: 'date', label: 'Date', render: (r) => fmtDate(r.date) },
                { key: 'registered', label: 'Registered' },
                { key: 'walkins', label: 'Walk-ins' },
                { key: 'attended', label: 'Attended' },
              ]}
              rows={perMarket}
            />
          </section>
          <section className="zk-card" style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Vendor no-shows per market</h2>
            <Table cols={[{ key: 'market', label: 'Market' }, { key: 'count', label: 'No-shows' }]} rows={data.vendors.no_shows} empty="No vendor no-shows recorded yet." />
          </section>
        </>
      )}

      <section className="zk-card">
        <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Compare two markets</h2>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <MarketSelect value={compare.a} onChange={(v) => setCompare({ ...compare, a: v })} markets={markets.data} />
          <MarketSelect value={compare.b} onChange={(v) => setCompare({ ...compare, b: v })} markets={markets.data} />
        </div>
        {pair.a && pair.b && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Figure</th><th>{pair.a.attendance.per_market[0]?.market}</th><th>{pair.b.attendance.per_market[0]?.market}</th></tr></thead>
              <tbody>
                {[
                  ['Registered', (d) => d.attendance.per_market[0]?.registered ?? 0],
                  ['Walk-ins', (d) => d.attendance.per_market[0]?.walkins ?? 0],
                  ['Attended', (d) => d.attendance.per_market[0]?.attended ?? 0],
                  ['Booths sold', (d) => d.cards.booths_sold],
                  ['Booth fees', (d) => money(d.cards.booth_fees_cents)],
                ].map(([label, f]) => (
                  <tr key={label}><td>{label}</td><td>{f(pair.a)}</td><td>{f(pair.b)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
