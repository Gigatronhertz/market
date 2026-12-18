'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate, money } from '../../lib/format';
import { Hello, Card, Ring, StatusPill, Trouble, DateStamp, Pill } from '../dash/Dash';

const TYPE_LABEL = { standard: 'Standard', premium: 'Premium', corporate: 'Corporate', food_truck: 'Food truck', food: 'Food' };

// One market, shown inside the vendor portal (it used to open the public market page).
export default function VendorMarket({ id }) {
  const [m, setM] = useState(null);
  const [app, setApp] = useState(undefined);
  const [error, setError] = useState('');

  const load = () => {
    setError(''); setM(null);
    api('/markets/' + id).then(setM).catch((e) => setError(e.message));
    api('/vendor/applications').then((rows) => {
      const forThis = rows.filter((a) => String(a.market_id) === String(id));
      setApp(forThis.find((a) => a.status !== 'draft') || forThis[0] || null);
    }).catch(() => setApp(null));
  };
  useEffect(() => { load(); }, [id]);

  if (error) {
    return (
      <div className="zk dsx">
        <p style={{ margin: 0 }}><Link href="/vendor/markets">← All markets</Link></p>
        <Trouble message={error} onRetry={/not found/i.test(error) ? null : load} />
      </div>
    );
  }
  if (!m) return <p className="muted">Loading market...</p>;

  const tiers = m.booth_tiers || [];
  const boothsTotal = tiers.reduce((s, t) => s + t.total, 0);
  const boothsFree = tiers.reduce((s, t) => s + t.available, 0);
  const canBook = m.applications_open && (!app || app.status === 'draft');

  return (
    <div className="zk dsx">
      <p style={{ margin: 0 }}><Link href="/vendor/markets">← All markets</Link></p>
      <Hello kicker={`${m.city} · ${fmtDate(m.date)}`} title={m.name}
        sub={[m.start_time && (m.start_time + (m.end_time ? '–' + m.end_time : '')), m.venue].filter(Boolean).join(' · ') || 'Times and venue are posted before the day.'}>
        <DateStamp date={m.date} />
        {canBook && <Link className="btn btn-gold" href={`/vendor/markets/${m.id}/book`}>{app ? 'Continue booking' : 'Book a booth'}</Link>}
        {app && app.status !== 'draft' && <Link className="btn btn-ink" href={`/vendor/applications/${app.id}`}>My application</Link>}
      </Hello>

      <div className="dsx-grid2">
        <Card title="About this market">
          {m.flyer_url && <img src={m.flyer_url} alt="Market flyer" style={{ width: '100%', maxHeight: 360, objectFit: 'cover', borderRadius: 14, marginBottom: 14 }} />}
          <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{m.description || 'Market day with food, fashion, music and small businesses.'}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
            <Pill tone={m.applications_open ? 'palm' : 'ink'}>{m.applications_open ? 'Vendor booking open' : 'Vendor booking closed'}</Pill>
            {m.app_closes_on && <Pill tone="turmeric">Booking closes {fmtDate(m.app_closes_on)}</Pill>}
            {m.guests_registered ? <Pill tone="adire">{m.guests_registered} guests registered</Pill> : null}
          </div>
        </Card>

        <Card title={app ? 'Your booking' : 'Your booth here'} tone="palm">
          {app ? (
            <div className="dsx-sum">
              <div><span>Status</span><StatusPill status={app.status} /></div>
              <div><span>Payment</span><StatusPill status={app.payment_status || 'unpaid'} /></div>
              <div><span>Business</span><b>{app.business || 'Not chosen yet'}</b></div>
              <div><span>Booth</span><b>{app.booth || 'Not chosen yet'}</b></div>
            </div>
          ) : (
            <p style={{ margin: 0 }}>{m.applications_open ? 'You have not booked here yet. Pick your business, choose a booth on the map and pay, all in a few steps.' : 'Booking is not open for this market right now.'}</p>
          )}
          <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {canBook && <Link className="btn btn-gold btn-sm" href={`/vendor/markets/${m.id}/book`}>{app ? 'Continue booking' : 'Book a booth'}</Link>}
            {app && app.status !== 'draft' && <Link className="btn btn-gold btn-sm" href={`/vendor/applications/${app.id}`}>Open application</Link>}
          </div>
        </Card>
      </div>

      <Card title="Booths" action={boothsTotal ? <Ring value={boothsFree} total={boothsTotal} size={56} stroke={7} label={`${boothsFree}`} /> : null}>
        {tiers.length ? (
          <>
            <p className="muted" style={{ marginTop: 0 }}>{boothsFree} of {boothsTotal} booths are free.</p>
            <div className="dsx-tiers">
              {tiers.map((t) => (
                <div key={t.tier + t.type} className="dsx-tier">
                  <Ring value={t.available} total={t.total} size={50} stroke={6} label={`${t.available}`} color={t.available ? 'var(--palm-600)' : 'var(--pepper-600)'} />
                  <div><b>{t.tier}</b><span>{TYPE_LABEL[t.type] || 'Standard'} · {money(t.price_cents)}</span><span>{t.available} of {t.total} free</span></div>
                </div>
              ))}
            </div>
          </>
        ) : <p className="muted" style={{ margin: 0 }}>Booths will be listed when booking opens.</p>}
      </Card>
    </div>
  );
}
