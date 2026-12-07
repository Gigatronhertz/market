'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, MarketSelect, money, fmtDate, fmtDateTime, useData, inputStyle } from '@/components/admin/ui';
import { Sparkline, AreaChart, Donut, HBars } from '@/components/admin/Charts';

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

  return (
    <>
      <PageHead
        title="Home"
        text="How your markets, vendors and guests are doing."
        actions={<>
          <select aria-label="Date range" value={range} onChange={(e) => setRange(Number(e.target.value))} style={{ ...inputStyle, width: 'auto' }}>
            {RANGES.map((r, i) => <option key={r.label} value={i}>{r.label}</option>)}
          </select>
          <a className="btn ghost" href={'/api/admin/dashboard.csv' + (query ? '?' + query : '')}>Export</a>
          <Link className="btn btn-ink" href="/admin/markets/new">Create market</Link>
        </>}
      />

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <select aria-label="City" value={city} onChange={(e) => setCity(e.target.value)} style={{ ...inputStyle, width: 'auto', minWidth: 160 }}>
          <option value="">All cities</option>{cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <MarketSelect value={marketId} onChange={setMarketId} markets={markets.data} allowAll />
        {error && <p role="alert" style={{ color: '#F87171', margin: 0, alignSelf: 'center' }}>{error}</p>}
      </div>

      {!cardsOk ? <p className="muted">Loading your numbers...</p> : (
        <>
          {setupDone < setup.length && (
            <Panel title={`Set up your season · ${setupDone} of ${setup.length} done`} style={{ marginBottom: 16 }}>
              <div style={{ height: 8, borderRadius: 999, background: 'var(--track, #23493A)', overflow: 'hidden', marginBottom: 14 }}>
                <div style={{ width: (setupDone / setup.length * 100) + '%', height: '100%', background: 'var(--green)' }} />
              </div>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
                {setup.map((s) => (
                  <li key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                    <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 999, display: 'grid', placeItems: 'center', fontSize: 12, background: s.done ? 'var(--green)' : 'transparent', border: s.done ? 'none' : '1.5px solid var(--line)', color: '#0E2A1F' }}>{s.done ? '✓' : ''}</span>
                    {s.done ? <span style={{ color: 'var(--muted)', textDecoration: 'line-through' }}>{s.label}</span> : <Link href={s.href}>{s.label}</Link>}
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 16 }}>
            <Metric label="Booth fees received" value={money(data.cards.booth_fees_cents)}
              sub={`${data.vendors.fees_by_market.length} market${data.vendors.fees_by_market.length === 1 ? '' : 's'} in view`}
              spark={data.vendors.fees_by_market.map((f) => f.amount_cents)} />
            <Metric label="Booths sold" value={data.cards.booths_sold}
              sub={`${booths ? Math.round(data.cards.booths_sold / booths * 100) : 0}% of ${booths} · ${data.cards.booths_available} free`} href="/admin/booths" />
            <Metric label="Guests attended" value={totals.attended}
              sub={`${totals.registered} registered · ${totals.walkins} walk-ins`} spark={byDate.map((r) => r.attended)} href="/admin/guests" />
            <Metric label="Awaiting review" value={data.cards.applications_awaiting_review}
              sub="Paid applications to check" href="/admin/applications?status=under_review" />
          </div>

          <div className="dash-row" style={{ display: 'grid', gap: 16, marginBottom: 16, alignItems: 'start' }}>
            <Panel title="Guests over the season" action={<Tabs tabs={seasonTabs} value={metric} onChange={setMetric} />}>
              <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-.02em', marginBottom: 6, fontVariantNumeric: 'tabular-nums' }}>
                {totals[metric]} <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--muted)' }}>{seasonTabs.find((t) => t.key === metric).label.toLowerCase()}</span>
              </div>
              {byDate.length ? (
                <AreaChart labels={byDate.map((r) => shortDate(r.date))} series={[
                  { key: metric, label: seasonTabs.find((t) => t.key === metric).label, color: tabColour, values: byDate.map((r) => r[metric]) },
                ]} />
              ) : <p className="muted">No markets in this view yet.</p>}
            </Panel>
            <Panel title="Booths by tier">
              {data.vendors.booths_by_tier.length ? (
                <Donut centre={data.cards.booths_sold} sub="booths sold"
                  parts={data.vendors.booths_by_tier.map((t, i) => ({ label: cap(t.tier), value: t.n, color: PALETTE[i % PALETTE.length] }))} />
              ) : <p className="muted">No booths sold in this view yet.</p>}
            </Panel>
          </div>

          <div className="dash-row" style={{ display: 'grid', gap: 16, marginBottom: 16, alignItems: 'start' }}>
            <Panel title="Recent activity" action={<Link href="/admin/activity" className="small">View all</Link>}>
              {!activity.data ? <p className="muted">Loading...</p> : activity.data.length ? (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {activity.data.map((a, i) => (
                    <li key={a.id ?? i} style={{ display: 'grid', gridTemplateColumns: '10px 1fr', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                      <span style={{ width: 8, height: 8, borderRadius: 999, background: 'var(--green)', marginTop: 6 }} />
                      <div style={{ display: 'grid', gap: 2 }}>
                        <span style={{ fontSize: 14 }}>{cap(a.action).replace(/\./g, ' · ')}</span>
                        <span className="small muted">{a.actor_name || a.actor_email || 'System'} · {fmtDateTime(a.created_at)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="muted" style={{ margin: 0 }}>Nothing has happened yet.</p>}
            </Panel>
            <Panel title="Booth fees by market">
              <HBars items={data.vendors.fees_by_market} label="market" value="amount_cents" format={money} />
            </Panel>
            <Panel title="Top listings" action={<Link href="/admin/marketplace" className="small">Marketplace</Link>}>
              {data.marketplace.top_listings.length ? (
                <HBars items={data.marketplace.top_listings} label="name" value="views" format={(v) => `${v} views`} />
              ) : <p className="muted" style={{ margin: 0 }}>No listing views yet.</p>}
            </Panel>
          </div>

          <div className="dash-row" style={{ display: 'grid', gap: 16, marginBottom: 16, alignItems: 'start' }}>
            <Panel title="Applications by status">
              {data.vendors.by_status.length ? (
                <Donut centre={data.vendors.by_status.reduce((n, s) => n + s.n, 0)} sub="applications"
                  parts={data.vendors.by_status.map((s) => ({ label: cap(s.status), value: s.n, color: STATUS_COLOURS[s.status] || '#94A3B8' }))} />
              ) : <p className="muted" style={{ margin: 0 }}>No applications yet.</p>}
            </Panel>
            <Panel title="Marketplace">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <Metric label="Active" value={data.marketplace.active} sub={`${data.marketplace.new_last_30_days} new in 30 days`} />
                <Metric label="Listings" value={data.marketplace.listings} sub={`${data.marketplace.lapsed} lapsed`} />
                <Metric label="Buyer chats" value={data.marketplace.chats_started} sub="Started" />
                <Metric label="Upcoming markets" value={data.cards.upcoming_markets} sub="Published" href="/admin/markets" />
              </div>
            </Panel>
          </div>

          <Section title="Attendance by market">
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
          </Section>
          <Section title="Vendor no-shows per market">
            <Table cols={[{ key: 'market', label: 'Market' }, { key: 'count', label: 'No-shows' }]} rows={data.vendors.no_shows} empty="No vendor no-shows recorded yet." />
          </Section>
        </>
      )}

      <Section title="Compare two markets">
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
      </Section>
    </>
  );
}
