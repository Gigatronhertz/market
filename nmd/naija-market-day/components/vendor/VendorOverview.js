'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate, money } from '../../lib/format';
import { useBusiness, BusinessSwitcher } from '../useBusiness';
import { Donut } from '../admin/Charts';
import { Hello, Kpi, Ring, Card, QuickActions, Pill } from '../dash/Dash';

// Vendor overview in the V1 design, the same dashboard pieces as the admin home.
// Numbers come from /vendor/dashboard and /vendor/listings.
const STATUS_COLOURS = { under_review: '#E8BE52', more_info: '#2E43A0', approved: '#2A5C1E', declined: '#C0392B', submitted: '#9A8E7C', waitlisted: '#7E3414', draft: '#DDD6C8', offered: '#3B7429' };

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
  const mix = d ? Object.entries(counts).map(([status, n]) => ({ label: status.replace(/_/g, ' '), value: n, color: STATUS_COLOURS[status] || '#9A8E7C' })) : [];

  const total = d?.applications_total || 0;
  return (
    <div className="zk dsx">
      <Hello kicker="Vendor portal" title={greeting} sub="Applications, booths, chats and your products in one place.">
        <BusinessSwitcher businesses={businesses} value={bizId} onChange={setBizId} />
        <Link className="btn btn-ink btn-sm" href="/vendor/products/new">Add product</Link>
      </Hello>
      {error && <div className="alert bad">{error}</div>}

      {d && (
        <div className="dsx-kpis">
          <Kpi icon="clipboard" tone="palm" label="Applications" value={total} href="/vendor/applications" sub="All markets"
            ring={total ? <Ring value={counts.approved || 0} total={total} size={48} stroke={6} label={`${counts.approved || 0}`} /> : null} />
          <Kpi icon="calendar" tone="turmeric" label="Under review" value={counts.under_review || 0} href="/vendor/applications" sub="Waiting on the team" />
          <Kpi icon="pen" tone={counts.more_info ? 'pepper' : 'adire'} label="Need your reply" value={counts.more_info || 0} href="/vendor/applications"
            sub={counts.more_info ? 'Action needed' : 'All caught up'} alert={counts.more_info ? 'REPLY' : null} />
          <Kpi icon="check" tone="palm" label="Approved" value={counts.approved || 0} href="/vendor/applications" sub="Ready to trade" />
          <Kpi icon="chat" tone="kola" label="Unread messages" value={d.unread_messages} href="/vendor/messages" sub={d.unread_messages ? 'From buyers' : 'No new messages'} />
          <Kpi icon="bag" tone="adire" label="Online store" value={marketplaceLabel} href="/vendor/marketplace" sub={`${live} product${live === 1 ? '' : 's'} live`} />
        </div>
      )}

      <div className="dsx-grid2">
        <Card title="Your next market" tone="palm" action={d?.next_market ? <Link href={`/vendor/markets/${d.next_market.id}`} style={{ color: 'var(--turmeric-400)' }}>View market</Link> : null}>
          {d?.next_market ? (
            <div className="dsx-qr">
              {qr ? <img src={qr} alt="Your vendor QR code" /> : null}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 200, flex: 1 }}>
                <span className="ds-date" style={{ alignSelf: 'flex-start' }}>{fmtDate(d.next_market.date)}</span>
                <b style={{ font: '800 26px/1.05 var(--font-display)', color: 'var(--white)' }}>{d.next_market.name}</b>
                <span style={{ color: 'var(--palm-100)' }}>{d.next_market.city} · Booth <strong style={{ color: 'var(--white)' }}>{d.next_market.booth || 'to be confirmed'}</strong></span>
                <span style={{ color: 'var(--palm-200)', fontSize: 13 }}>Show the QR code to NMD staff when you arrive.</span>
                <div style={{ marginTop: 6 }}><Link className="btn btn-gold btn-sm" href={`/vendor/applications/${d.next_market.application_id}`}>Open application</Link></div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
              <p style={{ margin: 0 }}>No approved upcoming market yet. Your booth, QR code and payment show here once you are approved.</p>
              <Link className="btn btn-gold btn-sm" href="/vendor/markets">Find a market</Link>
            </div>
          )}
        </Card>
        <Card title="Application mix">
          {mix.length ? (
            <Donut centre={total} sub="applications" parts={mix} />
          ) : <p className="muted" style={{ margin: 0 }}>Your applications will appear here once you apply to a market.</p>}
        </Card>
      </div>

      <Card title="Quick actions">
        <QuickActions items={[
          { label: 'Find a market', href: '/vendor/markets', icon: 'calendar', tone: 'palm' },
          { label: 'Add a product', href: '/vendor/products/new', icon: 'plus', tone: 'turmeric' },
          { label: 'Messages', href: '/vendor/messages', icon: 'chat', tone: 'kola' },
          { label: 'My businesses', href: '/vendor/businesses', icon: 'store', tone: 'adire' },
          { label: 'Receipts', href: '/vendor/receipts', icon: 'ticket', tone: 'palm' },
          { label: 'QR codes', href: '/vendor/qr', icon: 'scan', tone: 'turmeric' },
        ]} />
      </Card>

      <Card title="Your products" action={<Link href="/vendor/products">Show all</Link>}>
        {listings.length ? (
          <div className="dsx-products">
            {listings.slice(0, 6).map((l) => (
              <Link key={l.id} href="/vendor/products" className="ds-card ds-product" style={{ color: 'inherit', textDecoration: 'none' }}>
                <div className="img" style={Array.isArray(l.photos) && l.photos[0] ? { backgroundImage: `url(${l.photos[0]})` } : undefined} />
                <div className="b">
                  <span className="n">{l.name}</span>
                  <span className="v">{l.category || 'No category'}</span>
                  <div className="f">
                    <span className="ds-date" style={{ fontSize: 13 }}>{l.sale_price_cents ? money(l.sale_price_cents) : money(l.price_cents)}</span>
                    <Pill tone={l.hidden ? 'ink' : l.subscription_active ? 'palm' : 'turmeric'}>{l.hidden ? 'Draft' : l.subscription_active ? 'Live' : 'Offline'}</Pill>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <p className="muted" style={{ margin: 0 }}>No products yet.</p>
            <Link className="btn btn-ink btn-sm" href="/vendor/products/new">Add your first product</Link>
          </div>
        )}
      </Card>
    </div>
  );
}
