'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Stat, MarketSelect, Table, Status, money, fmtDate, useData, inputStyle } from '@/components/admin/ui';
import Bars from '@/components/admin/Bars';

// Admin dashboard: key numbers, attendance, vendor and Marketplace analytics, filters, comparison, download (ADM-01 to ADM-05).
export default function AdminDashboard() {
  const [filters, setFilters] = useState({ city: '', market_id: '', from: '', to: '' });
  const [compare, setCompare] = useState({ a: '', b: '' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [a, setA] = useState(null);
  const [b, setB] = useState(null);
  const markets = useData('/admin/markets');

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

  return (
    <>
      <PageHead title="Dashboard" text="Key numbers and charts for every market. Change a filter and every card and chart updates."
        actions={<a className="btn ghost" href={csvHref}>Download spreadsheet</a>} />

      <Section title="Filters">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label style={{ display: 'grid', gap: 6, fontSize: 14 }}><span>City</span>
            <select value={filters.city} onChange={set('city')} style={{ ...inputStyle, width: 'auto', minWidth: 180 }}>
              <option value="">All cities</option>{cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label style={{ display: 'grid', gap: 6, fontSize: 14 }}><span>Market</span>
            <MarketSelect value={filters.market_id} onChange={(v) => setFilters({ ...filters, market_id: v })} markets={markets.data} allowAll />
          </label>
          <label style={{ display: 'grid', gap: 6, fontSize: 14 }}><span>From</span><input type="date" value={filters.from} onChange={set('from')} style={inputStyle} /></label>
          <label style={{ display: 'grid', gap: 6, fontSize: 14 }}><span>To</span><input type="date" value={filters.to} onChange={set('to')} style={inputStyle} /></label>
          <button className="btn ghost small-btn" type="button" onClick={() => setFilters({ city: '', market_id: '', from: '', to: '' })}>Clear</button>
        </div>
        {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      </Section>

      {!data ? <p className="muted">Loading the numbers...</p> : (
        <>
          <div className="kpi" style={{ marginBottom: 20 }}>
            <Stat label="Upcoming markets" value={data.cards.upcoming_markets} />
            <Stat label="Applications awaiting review" value={data.cards.applications_awaiting_review} />
            <Stat label="Booths sold" value={`${data.cards.booths_sold} / ${data.cards.booths_sold + data.cards.booths_available}`} />
            <Stat label="Booths available" value={data.cards.booths_available} />
            <Stat label="Guest registrations" value={data.cards.guest_registrations} />
            <Stat label="Booth fees received" value={money(data.cards.booth_fees_cents)} />
            <Stat label="Active Marketplace subscriptions" value={data.cards.active_marketplace_subscriptions} />
          </div>

          <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: 20 }}>
            <Section title="Guest attendance per market">
              <Bars items={perMarket} label="market" value="registered" />
              <p className="muted" style={{ fontSize: 13 }}>Registered guests. Actual attendance and walk-ins are in the table below.</p>
            </Section>
            <Section title="Attended by city">
              <Bars items={data.attendance.by_city} label="city" value="attended" />
            </Section>
            <Section title="Attendance trend across the season">
              <Bars items={data.attendance.trend} label="date" value="attended" />
            </Section>
            <Section title="Vendors by status">
              <Bars items={data.vendors.by_status} label="status" value="n" />
            </Section>
            <Section title="Vendors by category">
              <Bars items={data.vendors.by_category} label="category" value="n" />
            </Section>
            <Section title="Booths sold by tier">
              <Bars items={data.vendors.booths_by_tier} label="tier" value="n" />
            </Section>
            <Section title="New compared with returning vendors">
              <Bars items={[{ k: 'New', n: data.vendors.new_vs_returning.new }, { k: 'Returning', n: data.vendors.new_vs_returning.returning }]} label="k" value="n" />
            </Section>
            <Section title="Booth fees received per market">
              <Bars items={data.vendors.fees_by_market} label="market" value="amount_cents" format={money} />
            </Section>
          </div>

          <Section title="Walk-ins compared with pre-registered guests">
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
                    <div style={{ display: 'flex', height: 12, borderRadius: 999, overflow: 'hidden', background: 'var(--track, #EEF3F0)', marginTop: 6 }}>
                      <div title="Pre-registered" style={{ width: (r.registered / total * 100) + '%', background: 'var(--green)' }} />
                      <div title="Walk-ins" style={{ width: (r.walkins / total * 100) + '%', background: 'var(--lemon)' }} />
                    </div>
                  </div>
                );
              })}
              <div className="small muted" style={{ display: 'flex', gap: 16 }}>
                <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: 'var(--green)', marginRight: 6 }} />Pre-registered</span>
                <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: 'var(--lemon)', marginRight: 6 }} />Walk-ins</span>
              </div>
            </div>
          </Section>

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

          <Section title="Marketplace">
            <div className="kpi" style={{ marginBottom: 16 }}>
              <Stat label="Active subscriptions" value={data.marketplace.active} />
              <Stat label="New in 30 days" value={data.marketplace.new_last_30_days} />
              <Stat label="Lapsed" value={data.marketplace.lapsed} />
              <Stat label="Listings" value={data.marketplace.listings} />
              <Stat label="Buyer chats started" value={data.marketplace.chats_started} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
              <div>
                <h3 style={{ fontSize: 15 }}>Most viewed listings</h3>
                <Table cols={[{ key: 'name', label: 'Listing' }, { key: 'views', label: 'Views' }]} rows={data.marketplace.top_listings} empty="No views yet." />
              </div>
              <div>
                <h3 style={{ fontSize: 15 }}>Most viewed vendors</h3>
                <Table cols={[{ key: 'name', label: 'Vendor' }, { key: 'views', label: 'Views' }]} rows={data.marketplace.top_vendors} empty="No views yet." />
              </div>
            </div>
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
