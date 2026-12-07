'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate, money } from '../../lib/format';
import { useBusiness, BusinessSwitcher } from '../useBusiness';
import { Donut } from '../admin/Charts';

// Vendor overview, styled like a store dashboard: greeting, headline numbers, application mix,
// next market, QR check-in and products. Numbers come from /vendor/dashboard and /vendor/listings.
const STATUS_COLOURS = { under_review: '#F2D84B', more_info: '#FB923C', approved: '#3CC08A', declined: '#F87171', submitted: '#60A5FA', waitlisted: '#A78BFA', draft: '#94A3B8', offered: '#7BE0B4' };

function Tile({ label, value, sub, href }) {
  const inner = (
    <div className="card dash-tile" style={{ display: 'grid', gap: 6, height: '100%', padding: 20 }}>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }}>{String(value)}</div>
      {sub && <div style={{ fontSize: 13, color: 'var(--hi)' }}>{sub}</div>}
    </div>
  );
  return href ? <Link href={href} style={{ color: 'inherit', textDecoration: 'none' }}>{inner}</Link> : inner;
}

export default function VendorOverview() {
  const [bizId, setBizId] = useBusiness();
  const [businesses, setBusinesses] = useState([]);
  const [d, setD] = useState(null);
  const [listings, setListings] = useState([]);
  const [qr, setQr] = useState(null);
  const [error, setError] = useState('');
  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
    api('/vendor/businesses').then(setBusinesses).catch(() => {});
  }, []);
  useEffect(() => {
    const q = bizId ? '?business_id=' + bizId : '';
    api('/vendor/dashboard' + q).then(setD).catch((e) => setError(e.message));
    api('/vendor/listings' + q).then(setListings).catch(() => {});
  }, [bizId]);
  useEffect(() => {
    if (!d?.next_market) { setQr(null); return; }
    api('/vendor/applications/' + d.next_market.application_id + '/qr').then((r) => setQr(r.qr_data_url)).catch(() => setQr(null));
  }, [d]);

  const counts = d?.application_counts || {};
  const live = listings.filter((l) => !l.hidden && l.subscription_active).length;
  const sub = d?.subscription;
  const marketplaceLabel = sub?.active ? (sub.status === 'trial' ? 'Free period' : 'Active') : 'Not subscribed';
  const mix = d ? Object.entries(counts).map(([status, n]) => ({ label: status.replace(/_/g, ' '), value: n, color: STATUS_COLOURS[status] || '#94A3B8' })) : [];

  return (
    <>
      <div className="pagehead dash-greet">
        <div>
          <h1>{greeting}</h1>
          <p>Applications, booths, chats and your products in one place.</p>
        </div>
        {d?.next_market && <span className="dash-chip">Next market: {d.next_market.name} · {fmtDate(d.next_market.date)}</span>}
      </div>
      <BusinessSwitcher businesses={businesses} value={bizId} onChange={setBizId} />
      {error && <div className="alert bad">{error}</div>}

      {d && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, margin: '16px 0 20px' }}>
          <Tile label="Applications" value={d.applications_total} href="/vendor/applications" sub="All markets" />
          <Tile label="Under review" value={counts.under_review || 0} href="/vendor/applications" sub="Waiting on the team" />
          <Tile label="Need your reply" value={counts.more_info || 0} href="/vendor/applications" sub={counts.more_info ? 'Action needed' : 'All caught up'} />
          <Tile label="Approved" value={counts.approved || 0} href="/vendor/applications" sub="Ready to trade" />
          <Tile label="Unread messages" value={d.unread_messages} href="/vendor/messages" sub={d.unread_messages ? 'From buyers' : 'No new messages'} />
          <Tile label="Marketplace" value={marketplaceLabel} href="/vendor/marketplace" sub={`${live} product${live === 1 ? '' : 's'} live`} />
        </div>
      )}

      <div className="dash-row" style={{ display: 'grid', gap: 16, alignItems: 'start' }}>
        <section className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 14px' }}>Application mix</h3>
          {mix.length ? (
            <Donut centre={d.applications_total} sub="applications" parts={mix} />
          ) : <p className="muted" style={{ margin: 0 }}>Your applications will appear here once you apply to a market.</p>}
        </section>
        <div style={{ display: 'grid', gap: 16 }}>
          <section className="card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 14px' }}>Booth and payments</h3>
            {d?.next_market ? (
              <div className="stack">
                <div className="line"><span className="muted">Market</span><span>{d.next_market.name} · {d.next_market.city}</span></div>
                <div className="line"><span className="muted">Date</span><span>{fmtDate(d.next_market.date)}</span></div>
                <div className="line"><span className="muted">Booth</span><span>{d.next_market.booth || 'To be confirmed'}</span></div>
                <Link className="btn primary" href="/vendor/booth">Pay booth fee</Link>
              </div>
            ) : <p className="muted" style={{ margin: 0 }}>No approved upcoming market yet. <Link href="/markets">Apply to a market</Link>.</p>}
          </section>
          <section className="card" style={{ padding: 20, textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 10px' }}>QR check-in</h3>
            {qr ? <img className="qr" src={qr} alt="Your vendor QR code" /> : <p className="muted" style={{ margin: 0 }}>Your code appears here once an application is approved.</p>}
            <div className="small muted" style={{ marginTop: 8 }}>Show this code to NMD staff when you arrive.</div>
          </section>
        </div>
      </div>

      <section className="card" style={{ padding: 20, marginTop: 16 }}>
        <div className="spread" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Products</h3>
          <Link className="btn primary small-btn" href="/vendor/products/new">Add product</Link>
        </div>
        {listings.length ? (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th></tr></thead>
              <tbody>
                {listings.slice(0, 6).map((l) => (
                  <tr key={l.id}>
                    <td>{l.name}</td><td className="muted">{l.category || ''}</td>
                    <td>{l.sale_price_cents ? money(l.sale_price_cents) : money(l.price_cents)}</td>
                    <td><span className={'badge ' + (l.hidden ? '' : l.subscription_active ? 'ok' : 'bad')}>{l.hidden ? 'Draft' : l.subscription_active ? 'Live' : 'Offline'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="small muted" style={{ marginTop: 8 }}>{live} live now.</p>
          </div>
        ) : <p className="muted" style={{ margin: 0 }}>No products yet. Add your first product.</p>}
      </section>
    </>
  );
}
