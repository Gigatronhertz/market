'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { MarketSelect, money, fmtDateTime, useData } from '@/components/admin/ui';
import { Sparkline, AreaChart, Donut, HBars } from '@/components/admin/Charts';
import OrdersTable from '@/components/admin/OrdersTable';
import { Hello, Kpi, Ring, Card, Setup, QuickActions, Feed, GroupBars, Pill } from '@/components/dash/Dash';
import Select from '@/components/Select';

// Admin home in the V1 design: greeting band with filters, headline number cards, the season setup as tiles,
// charts, quick actions, activity feed and attendance bars. Tables only where a list needs one (applications).
const STATUS_COLOURS = { under_review: '#E8BE52', more_info: '#2E43A0', approved: '#2A5C1E', declined: '#C0392B', submitted: '#9A8E7C', waitlisted: '#7E3414', draft: '#DDD6C8', offered: '#3B7429' };
const PALETTE = ['#2A5C1E', '#E8BE52', '#7E3414', '#2E43A0', '#3B7429', '#1E1812'];
const RANGES = [
  { label: 'All dates', from: '', to: '' },
  { label: 'Upcoming', from: 'today', to: '' },
  { label: 'Next 90 days', from: 'today', to: '+90' },
];
const cap = (s) => String(s || '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const shortDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
const ymd = (offset = 0) => { const t = new Date(); t.setDate(t.getDate() + offset); return t.toISOString().slice(0, 10); };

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
    { key: 'registered', label: 'Registered', color: '#2A5C1E' },
    { key: 'attended', label: 'Attended', color: '#1E1812' },
    { key: 'walkins', label: 'Walk-ins', color: '#D9A93A' },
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

  const feed = activity.data ? activity.data.map((a, i) => ({
    key: a.id ?? i,
    initial: (a.actor_name || a.actor_email || 'S').charAt(0).toUpperCase(),
    title: cap(a.action).replace(/\./g, ' · '),
    sub: (a.actor_name || a.actor_email || 'System') + ' · ' + fmtDateTime(a.created_at),
  })) : null;
  const toReview = data ? data.cards.applications_awaiting_review : 0;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="zk dsx">
      <Hello kicker="Admin" title={greet} sub="How your markets, vendors and guests are doing.">
        <Select aria-label="Date range" value={range} onChange={(e) => setRange(Number(e.target.value))}>
          {RANGES.map((r, i) => <option key={r.label} value={i}>{r.label}</option>)}
        </Select>
        <Select aria-label="City" value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">All cities</option>{cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <MarketSelect value={marketId} onChange={setMarketId} markets={markets.data} allowAll />
        <a className="btn btn-sm" href={'/api/admin/dashboard.csv' + (query ? '?' + query : '')}>Export</a>
        <Link className="btn btn-ink btn-sm" href="/admin/markets/new">Create market</Link>
      </Hello>
      {error && <p role="alert" style={{ color: 'var(--pepper-600)', margin: 0 }}>{error}</p>}

      {!cardsOk ? <p className="muted">Loading your numbers...</p> : (
        <>
          <div className="dsx-kpis">
            <Kpi icon="money" tone="palm" label="Booth fees received" value={money(data.cards.booth_fees_cents)}
              sub={`${data.vendors.fees_by_market.length} market${data.vendors.fees_by_market.length === 1 ? '' : 's'} in view`}
              ring={data.vendors.fees_by_market.length > 1 ? <Sparkline values={data.vendors.fees_by_market.map((f) => f.amount_cents)} width={90} height={34} /> : null} />
            <Kpi icon="store" tone="turmeric" label="Booths sold" value={data.cards.booths_sold} href="/admin/booths"
              sub={`${data.cards.booths_available} free of ${booths}`}
              ring={<Ring value={data.cards.booths_sold} total={booths || 1} size={48} stroke={6} color="var(--turmeric-500)" />} />
            <Kpi icon="users" tone="kola" label="Guests attended" value={totals.attended} href="/admin/guests"
              sub={`${totals.registered} registered · ${totals.walkins} walk-ins`} />
            <Kpi icon="clipboard" tone={toReview ? 'pepper' : 'adire'} label="Applications to review" value={toReview} href="/admin/applications?status=under_review"
              sub={toReview ? 'Paid applications to check' : 'All caught up'} alert={toReview ? 'ACTION' : null} />
            <Kpi icon="bag" tone="palm" label="Online Stores" value={data.marketplace.active} href="/admin/marketplace"
              sub={`${data.marketplace.listings} listings live · ${data.marketplace.new_last_30_days} new in 30 days`} />
          </div>

          {setupDone < setup.length && <Setup title="Set up your season" steps={setup} />}

          <div className="dsx-grid2">
            <Card title="Guests over the season" action={
              <div className="zk-tabs" role="tablist" style={{ display: 'flex', gap: 6 }}>
                {seasonTabs.map((t) => (
                  <button key={t.key} type="button" role="tab" aria-selected={metric === t.key} onClick={() => setMetric(t.key)}>{t.label}</button>
                ))}
              </div>
            }>
              <div style={{ font: '800 36px/1 var(--font-display)', letterSpacing: '-0.03em', marginBottom: 8 }}>
                {totals[metric]} <span style={{ font: '600 14px/1 var(--font-body)', color: 'var(--ink-500)' }}>{seasonTabs.find((t) => t.key === metric).label.toLowerCase()}</span>
              </div>
              {byDate.length ? (
                <AreaChart labels={byDate.map((r) => shortDate(r.date))} series={[
                  { key: metric, label: seasonTabs.find((t) => t.key === metric).label, color: tabColour, values: byDate.map((r) => r[metric]) },
                ]} />
              ) : <p className="muted">No markets in this view yet.</p>}
            </Card>
            <Card title="Quick actions">
              <QuickActions items={[
                { label: 'Create a market', href: '/admin/markets/new', icon: 'plus', tone: 'palm' },
                { label: 'Review applications', href: '/admin/applications', icon: 'clipboard', tone: 'turmeric' },
                { label: 'Check-in', href: '/admin/checkin', icon: 'scan', tone: 'kola' },
                { label: 'Send an email', href: '/admin/messaging', icon: 'mail', tone: 'adire' },
                { label: 'Banner ads', href: '/admin/banners', icon: 'image', tone: 'palm' },
                { label: 'Site content', href: '/admin/content', icon: 'pen', tone: 'turmeric' },
              ]} />
            </Card>
          </div>

          <div className="dsx-grid3">
            <Card title="Booths by tier">
              {data.vendors.booths_by_tier.length ? (
                <Donut centre={data.cards.booths_sold} sub="booths sold"
                  parts={data.vendors.booths_by_tier.map((t, i) => ({ label: cap(t.tier), value: t.n, color: PALETTE[i % PALETTE.length] }))} />
              ) : <p className="muted" style={{ margin: 0 }}>No booths sold in this view yet.</p>}
            </Card>
            <Card title="Applications by status" action={<Link href="/admin/applications">Open</Link>}>
              {data.vendors.by_status.length ? (
                <Donut centre={data.vendors.by_status.reduce((n, x) => n + x.n, 0)} sub="applications"
                  parts={data.vendors.by_status.map((x) => ({ label: cap(x.status), value: x.n, color: STATUS_COLOURS[x.status] || '#9A8E7C' }))} />
              ) : <p className="muted" style={{ margin: 0 }}>No applications yet.</p>}
            </Card>
            <Card title="Online Stores" tone="palm" action={<Link href="/admin/marketplace" style={{ color: 'var(--turmeric-400)' }}>Manage</Link>}>
              <div className="dsx-stat"><span className="k">Active subscriptions<small>{data.marketplace.new_last_30_days} new in 30 days</small></span><span className="v">{data.marketplace.active}</span></div>
              <div className="dsx-stat"><span className="k">Listings live<small>{data.marketplace.lapsed} lapsed</small></span><span className="v">{data.marketplace.listings}</span></div>
              <div className="dsx-stat"><span className="k">Buyer chats<small>started</small></span><span className="v">{data.marketplace.chats_started}</span></div>
              <div className="dsx-stat"><span className="k">Upcoming markets<small>published</small></span><span className="v">{data.cards.upcoming_markets}</span></div>
            </Card>
          </div>

          <div className="dsx-grid3">
            <Card title="Booth fees by market">
              <HBars items={data.vendors.fees_by_market} label="market" value="amount_cents" format={money} />
            </Card>
            <Card title="Top listings">
              {data.marketplace.top_listings.length ? (
                <HBars items={data.marketplace.top_listings} label="name" value="views" format={(v) => `${v} views`} />
              ) : <p className="muted" style={{ margin: 0 }}>No listing views yet.</p>}
            </Card>
            <Card title="Recent activity" action={<Link href="/admin/activity">See all</Link>}>
              <Feed items={feed} />
            </Card>
          </div>

          <Card title="Attendance by market" action={<Link href="/admin/guests">Guests</Link>}>
            {perMarket.length ? (
              <GroupBars rows={byDate.map((r, i) => ({ id: i, label: `${r.market} · ${shortDate(r.date)}`, registered: r.registered, walkins: r.walkins, attended: r.attended }))}
                keys={[
                  { key: 'registered', label: 'Registered', color: 'var(--palm-600)' },
                  { key: 'walkins', label: 'Walk-ins', color: 'var(--turmeric-400)' },
                  { key: 'attended', label: 'Attended', color: 'var(--ink-900)' },
                ]} />
            ) : <p className="muted" style={{ margin: 0 }}>No markets in this view yet.</p>}
            {data.vendors.no_shows.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18, alignItems: 'center' }}>
                <span style={{ font: '700 13px/1 var(--font-body)', color: 'var(--ink-500)' }}>Vendor no-shows</span>
                {data.vendors.no_shows.map((n) => <Pill key={n.market} tone="pepper">{n.market}: {n.count}</Pill>)}
              </div>
            )}
          </Card>

          <OrdersTable query={query} />
        </>
      )}

      <Card title="Compare two markets">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <MarketSelect value={compare.a} onChange={(v) => setCompare({ ...compare, a: v })} markets={markets.data} />
          <MarketSelect value={compare.b} onChange={(v) => setCompare({ ...compare, b: v })} markets={markets.data} />
        </div>
        {pair.a && pair.b ? (
          <div className="dsx-vs">
            {[pair.a, pair.b].map((d, i) => (
              <div key={i}>
                <h3>{d.attendance.per_market[0]?.market || 'Market'}</h3>
                {[
                  ['Registered', d.attendance.per_market[0]?.registered ?? 0],
                  ['Walk-ins', d.attendance.per_market[0]?.walkins ?? 0],
                  ['Attended', d.attendance.per_market[0]?.attended ?? 0],
                  ['Booths sold', d.cards.booths_sold],
                  ['Booth fees', money(d.cards.booth_fees_cents)],
                ].map(([label, v]) => <div key={label} className="dsx-stat"><span className="k">{label}</span><span className="v" style={{ fontSize: 18 }}>{v}</span></div>)}
              </div>
            ))}
          </div>
        ) : <p className="muted" style={{ margin: 0 }}>Pick two markets to see them side by side.</p>}
      </Card>
    </div>
  );
}
