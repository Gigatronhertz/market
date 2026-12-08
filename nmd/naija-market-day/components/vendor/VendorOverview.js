'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate, money } from '../../lib/format';
import { useBusiness, BusinessSwitcher } from '../useBusiness';
import { Donut } from '../admin/Charts';

// Vendor overview in the same light settings-style layout as the admin home (.zk).
// Numbers come from /vendor/dashboard and /vendor/listings.
const STATUS_COLOURS = { under_review: '#919eab', more_info: '#2a7fb8', approved: '#212b36', declined: '#c0392b', submitted: '#637381', waitlisted: '#454f5b', draft: '#c4cdd5', offered: '#5b8fb9' };

function Row({ icon, bg, title, sub, right, action }) {
  return (
    <div className="zk-row">
      <span className="zk-ico" style={{ background: bg }}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{title}</div>
        {sub && <div className="zk-muted" style={{ fontSize: 13 }}>{sub}</div>}
      </div>
      <div>{right}</div>
      <div>{action}</div>
    </div>
  );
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
    <div className="zk">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 26, margin: 0 }}>{greeting}</h1>
          <p className="zk-muted" style={{ margin: '4px 0 0', fontSize: 14 }}>Applications, booths, chats and your products in one place.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <BusinessSwitcher businesses={businesses} value={bizId} onChange={setBizId} />
          <Link className="zk-btn primary" href="/vendor/products/new">Add product</Link>
        </div>
      </div>
      {error && <div className="alert bad">{error}</div>}

      {d && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 16 }}>
          {[
            ['Applications', d.applications_total, '/vendor/applications', 'All markets'],
            ['Under review', counts.under_review || 0, '/vendor/applications', 'Waiting on the team'],
            ['Need your reply', counts.more_info || 0, '/vendor/applications', counts.more_info ? 'Action needed' : 'All caught up'],
            ['Approved', counts.approved || 0, '/vendor/applications', 'Ready to trade'],
            ['Unread messages', d.unread_messages, '/vendor/messages', d.unread_messages ? 'From buyers' : 'No new messages'],
            ['Marketplace', marketplaceLabel, '/vendor/marketplace', `${live} product${live === 1 ? '' : 's'} live`],
          ].map(([label, value, href, subText]) => (
            <Link key={label} href={href} className="zk-card" style={{ color: 'inherit', textDecoration: 'none', padding: 16 }}>
              <div className="zk-muted" style={{ fontSize: 13 }}>{label}</div>
              <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{String(value)}</div>
              <div className="zk-muted" style={{ fontSize: 12, marginTop: 2 }}>{subText}</div>
            </Link>
          ))}
        </div>
      )}

      <div className="dash-row" style={{ display: 'grid', gap: 16, alignItems: 'start' }}>
        <section className="zk-card">
          <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>Application mix</h2>
          {mix.length ? (
            <Donut centre={d.applications_total} sub="applications" parts={mix} />
          ) : <p className="zk-muted" style={{ margin: 0 }}>Your applications will appear here once you apply to a market.</p>}
        </section>
        <div style={{ display: 'grid', gap: 16 }}>
          <section className="zk-card">
            <h2 style={{ fontSize: 16, margin: '0 0 6px' }}>Booth and payments</h2>
            {d?.next_market ? (
              <>
                <div style={{ display: 'grid', gap: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{d.next_market.name}</div>
                  <div className="zk-muted" style={{ fontSize: 13 }}>{d.next_market.city} · {fmtDate(d.next_market.date)}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, borderTop: '1px solid var(--zk-line)', paddingTop: 10 }}>
                    <span>Booth <strong>{d.next_market.booth || 'to be confirmed'}</strong></span>
                    <Link className="zk-btn primary" href="/vendor/booth">Pay booth fee</Link>
                  </div>
                </div>
              </>
            ) : <p className="zk-muted" style={{ margin: 0 }}>No approved upcoming market yet. <Link href="/markets" className="zk-link">Apply to a market</Link>.</p>}
          </section>
          <section className="zk-card" style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: 16, margin: '0 0 10px' }}>QR check-in</h2>
            {qr ? <img className="qr" src={qr} alt="Your vendor QR code" /> : <p className="zk-muted" style={{ margin: 0 }}>Your code appears here once an application is approved.</p>}
            <div className="zk-muted" style={{ fontSize: 12, marginTop: 8 }}>Show this code to NMD staff when you arrive.</div>
          </section>
        </div>
      </div>

      <section className="zk-card" style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <h2 style={{ fontSize: 16, margin: 0 }}>Products</h2>
          <Link className="zk-link" href="/vendor/products">Show all products</Link>
        </div>
        {listings.length ? (
          <>
            {listings.slice(0, 6).map((l) => (
              <Row key={l.id}
                icon={(l.name || '?').charAt(0).toUpperCase()} bg="#454f5b"
                title={l.name} sub={l.category || 'No category'}
                right={<strong>{l.sale_price_cents ? money(l.sale_price_cents) : money(l.price_cents)}</strong>}
                action={<span className={'zk-pill ' + (l.hidden ? 'idle' : l.subscription_active ? '' : 'warn')}>{l.hidden ? 'Draft' : l.subscription_active ? 'Live' : 'Offline'}</span>} />
            ))}
            <p className="zk-muted" style={{ fontSize: 13, margin: '8px 0 0' }}>{live} live now.</p>
          </>
        ) : <p className="zk-muted" style={{ margin: 0 }}>No products yet. Add your first product.</p>}
      </section>
    </div>
  );
}
