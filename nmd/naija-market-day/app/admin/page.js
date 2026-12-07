'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, MarketSelect, money, fmtDate, fmtDateTime, useData, inputStyle } from '@/components/admin/ui';
import { Sparkline, AreaChart, Donut, HBars } from '@/components/admin/Charts';

// Admin dashboard, laid out like a store dashboard: greeting, headline numbers with trends, season chart,
// breakdowns, activity and the detailed tables (ADM-01 to ADM-05).
const PALETTE = ['#3CC08A', '#F2D84B', '#7BE0B4', '#60A5FA', '#F472B6', '#A78BFA', '#94A3B8', '#FB923C'];
const STATUS_COLOURS = { under_review: '#F2D84B', more_info: '#FB923C', approved: '#3CC08A', declined: '#F87171', submitted: '#60A5FA', waitlisted: '#A78BFA', draft: '#94A3B8', offered: '#7BE0B4' };
const STATUS_LABEL = (s) => String(s || '').replace(/_/g, ' ');

function shortDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
}

function Card({ children, style, className = '' }) {
  return <div className={'card ' + className} style={{ padding: 20, ...style }}>{children}</div>;
}

function Headline({ label, value, sub, spark, href }) {
  const body = (
    <Card className="dash-tile" style={{ display: 'grid', gap: 6, height: '100%' }}>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ fontSize: 13, color: 'var(--hi)' }}>{sub}</div>
      {spark && <div style={{ marginTop: 6 }}><Sparkline values={spark} /></div>}
    </Card>
  );
  return href ? <Link href={href} style={{ color: 'inherit', textDecoration: 'none' }}>{body}</Link> : body;
}

function Pill({ value, children }) {
  return <div style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--muted)' }}><span>{children}</span>{value}</div>;
}

export default function AdminDashboard() {
  const [filters, setFilters] = useState({ city: '', market_id: '', from: '', to: '' });
  const [compare, setCompare] = useState({ a: '', b: '' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [a, setA] = useState(null);
  const [b, setB] = useState(null);
  const [greeting, setGreeting] = useState('Welcome back');
  const markets = useData('/admin/markets');
  const activity = useData('/admin/activity?limit=8');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
  }, []);

  const query = (f) => {
    const p = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => { if (v) p.set(k, v); });
    return p.toString();
  };

  useEffect(() => {
    const q = query(filters);
    api('/admin/dashboard' + (q ? '?' + q : '')).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message));
  }, [filters]);

  useEffect(() => {
    if (!compare.a || !compare.b) { setA(null); setB(null); return; }
    api('/admin/dashboard?market_id=' + compare.a).then(setA).catch(() => setA(null));
    api('/admin/dashboard?market_id=' + compare.b).then(setB).catch(() => setB(null));
  }, [compare]);

  const cities = [...new Set((markets.data || []).map((m) => m.city))].sort();
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const csvHref = '/api/admin/dashboard.csv' + (query(filters) ? '?' + query(filters) : '');
  const perMarket = data?.attendance?.per_market || [];
  const byDate = [...perMarket].sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const labels = byDate.map((r) => shortDate(r.date));
  const tierColour = (i) => PALETTE[i % PALETTE.length];
  const booths = data ? data.cards.booths_sold + data.cards.booths_available + (data.cards.booths_reserved || 0) : 0;
  const soldPct = booths ? Math.round((data.cards.booths_sold / booths) * 100) : 0;

  return (
    <>
      <PageHead
        title={`${greeting}, admin`}
        text="Here is how your markets, vendors and guests are doing today."
        actions={<>
          <a className="btn ghost" href={csvHref}>Export spreadsheet</a>
          <Link className="btn btn-ink" href="/admin/markets/new">New market</Link>
        </>}
      />

      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <Pill value={<select value={filters.city} onChange={set('city')} style={{ ...inputStyle, width: 'auto', minWidth: 170 }}>
            <option value="">All cities</option>{cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>}>City</Pill>
          <Pill value={<MarketSelect value={filters.market_id} onChange={(v) => setFilters({ ...filters, market_id: v })} markets={markets.data} allowAll />}>Market</Pill>
          <Pill value={<input type="date" value={filters.from} onChange={set('from')} style={inputStyle} />}>From</Pill>
          <Pill value={<input type="date" value={filters.to} onChange={set('to')} style={inputStyle} />}>To</Pill>
          <button className="btn ghost small-btn" type="button" onClick={() => setFilters({ city: '', market_id: '', from: '', to: '' })}>Reset filters</button>
          {error && <p role="alert" style={{ color: '#F87171', margin: 0 }}>{error}</p>}
        </div>
      </Card>

      {!data ? <p className="muted">Loading the numbers...</p> : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 16 }}>
            <Headline label="Booth fees received" value={money(data.cards.booth_fees_cents)}
              sub={`${data.vendors.fees_by_market.length} market${data.vendors.fees_by_market.length === 1 ? '' : 's'} in view`}
              spark={data.vendors.fees_by_market.map((f) => f.amount_cents)} />
            <Headline label="Booths sold" value={`${data.cards.booths_sold}`}
              sub={`${soldPct}% of ${booths} booths · ${data.cards.booths_available} free`} />
            <Headline label="Guest registrations" value={data.cards.guest_registrations}
              sub={`${perMarket.reduce((n, r) => n + r.attended, 0)} attended so far`}
              spark={byDate.map((r) => r.registered)} />
            <Headline label="Awaiting review" value={data.cards.applications_awaiting_review}
              sub="Paid applications to check" href="/admin/applications?status=under_review" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 20 }}>
            <Headline label="Upcoming markets" value={data.cards.upcoming_markets} sub="Published and still to come" />
            <Headline label="Active subscriptions" value={data.cards.active_marketplace_subscriptions} sub={`${data.marketplace.new_last_30_days} new in 30 days`} />
            <Headline label="Listings live" value={data.marketplace.listings} sub={`${data.marketplace.chats_started} buyer chats started`} />
          </div>

          <div className="dash-row" style={{ display: 'grid', gap: 16, marginBottom: 20 }}>
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ fontSize: 18, margin: 0 }}>Guests across the season</h2>
                <div className="small" style={{ display: 'flex', gap: 14 }}>
                  <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: '#60A5FA', marginRight: 6 }} />Registered</span>
                  <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: '#3CC08A', marginRight: 6 }} />Attended</span>
                  <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: '#F2D84B', marginRight: 6 }} />Walk-ins</span>
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                {byDate.length ? (
                  <AreaChart labels={labels} series={[
                    { key: 'reg', label: 'Registered', color: '#60A5FA', values: byDate.map((r) => r.registered) },
                    { key: 'att', label: 'Attended', color: '#3CC08A', values: byDate.map((r) => r.attended) },
                    { key: 'walk', label: 'Walk-ins', color: '#F2D84B', values: byDate.map((r) => r.walkins) },
                  ]} />
                ) : <p className="muted">No markets in this view yet.</p>}
              </div>
            </Card>
            <Card>
              <h2 style={{ fontSize: 18, margin: '0 0 16px' }}>Booths by tier</h2>
              {data.vendors.booths_by_tier.length ? (
                <Donut centre={data.cards.booths_sold} sub="booths sold"
                  parts={data.vendors.booths_by_tier.map((t, i) => ({ label: t.tier, value: t.n, color: tierColour(i) }))} />
              ) : <p className="muted">No booths sold in this view yet.</p>}
            </Card>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 20 }}>
            <Card>
              <h2 style={{ fontSize: 18, margin: '0 0 16px' }}>Booth fees by market</h2>
              <HBars items={data.vendors.fees_by_market} label="market" value="amount_cents" format={money} />
            </Card>
            <Card>
              <h2 style={{ fontSize: 18, margin: '0 0 16px' }}>Applications by status</h2>
              {data.vendors.by_status.length ? (
                <Donut centre={data.vendors.by_status.reduce((n, s) => n + s.n, 0)} sub="applications"
                  parts={data.vendors.by_status.map((s) => ({ label: STATUS_LABEL(s.status), value: s.n, color: STATUS_COLOURS[s.status] || '#94A3B8' }))} />
              ) : <p className="muted">No applications yet.</p>}
            </Card>
            <Card>
              <h2 style={{ fontSize: 18, margin: '0 0 16px' }}>Recent activity</h2>
              {!activity.data ? <p className="muted">Loading...</p> : activity.data.length ? (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
                  {activity.data.map((a, i) => (
                    <li key={a.id ?? i} style={{ display: 'grid', gap: 2, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
                      <span style={{ fontSize: 14 }}><strong>{STATUS_LABEL(a.action).replace(/\./g, ' · ')}</strong></span>
                      <span className="small muted">{a.actor_name || a.actor_email || 'System'} · {fmtDateTime(a.created_at)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="muted">Nothing has happened yet.</p>}
            </Card>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 20 }}>
            <Card>
              <h2 style={{ fontSize: 18, margin: '0 0 16px' }}>Walk-ins compared with pre-registered</h2>
              <div style={{ display: 'grid', gap: 14 }}>
                {perMarket.length === 0 && <p className="muted">No markets in this view.</p>}
                {perMarket.map((r) => {
                  const total = Math.max(1, r.registered + r.walkins);
                  return (
                    <div key={r.market_id}>
                      <div className="small" style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <span>{r.market}</span>
                        <span className="muted">{r.registered} pre-registered · {r.walkins} walk-ins</span>
                      </div>
                      <div style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', background: 'var(--track, #23493A)', marginTop: 6 }}>
                        <div title="Pre-registered" style={{ width: (r.registered / total * 100) + '%', background: 'var(--green)' }} />
                        <div title="Walk-ins" style={{ width: (r.walkins / total * 100) + '%', background: 'var(--lemon)' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card>
              <h2 style={{ fontSize: 18, margin: '0 0 16px' }}>Marketplace</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div><div className="small muted">Active</div><strong style={{ fontSize: 22 }}>{data.marketplace.active}</strong></div>
                <div><div className="small muted">Lapsed</div><strong style={{ fontSize: 22 }}>{data.marketplace.lapsed}</strong></div>
                <div><div className="small muted">Listings</div><strong style={{ fontSize: 22 }}>{data.marketplace.listings}</strong></div>
                <div><div className="small muted">Buyer chats</div><strong style={{ fontSize: 22 }}>{data.marketplace.chats_started}</strong></div>
              </div>
              <div style={{ marginTop: 18, display: 'grid', gap: 10 }}>
                <div className="small muted">Most viewed</div>
                {data.marketplace.top_listings.slice(0, 3).map((l) => (
                  <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{l.name}</span><strong>{l.views}</strong></div>
                ))}
                {!data.marketplace.top_listings.length && <p className="muted" style={{ margin: 0 }}>No views yet.</p>}
              </div>
            </Card>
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
            <Table
              cols={[{ key: 'market', label: 'Market' }, { key: 'count', label: 'No-shows' }]}
              rows={data.vendors.no_shows}
              empty="No vendor no-shows recorded yet."
            />
          </Section>
        </>
      )}

      <Section title="Compare two markets side by side">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <MarketSelect value={compare.a} onChange={(v) => setCompare({ ...compare, a: v })} markets={markets.data} />
          <MarketSelect value={compare.b} onChange={(v) => setCompare({ ...compare, b: v })} markets={markets.data} />
        </div>
        {a && b && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Figure</th><th>{a.attendance.per_market[0]?.market}</th><th>{b.attendance.per_market[0]?.market}</th></tr></thead>
              <tbody>
                {[
                  ['Registered', (d) => d.attendance.per_market[0]?.registered ?? 0],
                  ['Walk-ins', (d) => d.attendance.per_market[0]?.walkins ?? 0],
                  ['Attended', (d) => d.attendance.per_market[0]?.attended ?? 0],
                  ['Booths sold', (d) => d.cards.booths_sold],
                  ['Booth fees', (d) => money(d.cards.booth_fees_cents)],
                ].map(([label, f]) => (
                  <tr key={label}><td>{label}</td><td>{f(a)}</td><td>{f(b)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </>
  );
}
