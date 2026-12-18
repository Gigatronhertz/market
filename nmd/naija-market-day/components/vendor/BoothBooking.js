'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate } from '../../lib/format';
import { Hello, Kpi, Card, StatusPill, Trouble, DateStamp } from '../dash/Dash';

// Booth and payments: every booking with its booth and payment state, and the next step for each.
// Booking itself happens on Find markets → market → Book a booth, inside the portal.
export default function BoothBooking() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); setRows(null); api('/vendor/applications').then(setRows).catch((e) => { setError(e.message); setRows([]); }); };
  useEffect(() => { load(); }, []);
  const paid = (rows || []).filter((a) => a.payment_status === 'paid');
  const unpaid = (rows || []).filter((a) => a.payment_status !== 'paid' && ['draft', 'waitlisted', 'offered'].includes(a.status));
  return (
    <div className="zk dsx">
      <Hello kicker="Booth and payments" title="Your booths" sub="Booths you have paid for, and bookings you can still finish.">
        <Link className="btn btn-ink btn-sm" href="/vendor/markets">Book a booth</Link>
      </Hello>
      {error && <Trouble message={error} onRetry={load} />}
      {rows && !error && (
        <div className="dsx-kpis">
          <Kpi icon="ticket" tone="palm" label="Booths paid" value={paid.length} sub="Across all markets" />
          <Kpi icon="pen" tone={unpaid.length ? 'turmeric' : 'adire'} label="Bookings to finish" value={unpaid.length} sub={unpaid.length ? 'Choose a booth and pay' : 'Nothing waiting'} alert={unpaid.length ? 'FINISH' : null} />
          <Kpi icon="check" tone="palm" label="Approved" value={(rows || []).filter((a) => a.status === 'approved').length} sub="Booth confirmed" href="/vendor/qr" />
        </div>
      )}
      {!rows ? <p className="muted">Loading...</p> : rows.length ? (
        <div className="dsx-grid2">
          <Card title="Booked and paid">
            {paid.length ? <div className="dsx-rows">{paid.map((a) => <BookingRow key={a.id} a={a} href={`/vendor/applications/${a.id}`} />)}</div>
              : <p className="muted" style={{ margin: 0 }}>No paid booths yet.</p>}
          </Card>
          <Card title="Still to finish" className="dsx-cream">
            {unpaid.length ? <div className="dsx-rows">{unpaid.map((a) => <BookingRow key={a.id} a={a} href={`/vendor/markets/${a.market_id}/book`} cta="Finish" />)}</div>
              : <p className="muted" style={{ margin: 0 }}>Nothing to finish. <Link href="/vendor/markets">Find a market</Link> to book another booth.</p>}
          </Card>
        </div>
      ) : !error && (
        <Card><p style={{ marginTop: 0 }}>You have not booked a booth yet.</p><Link className="btn btn-ink btn-sm" href="/vendor/markets">Find a market</Link></Card>
      )}
    </div>
  );
}

function BookingRow({ a, href, cta }) {
  return (
    <Link className="dsx-row" href={href}>
      <DateStamp date={a.market_date} />
      <div className="t"><b>{a.market_name}</b><span>{a.city} · {fmtDate(a.market_date)} · {a.business || 'No business yet'}{a.booth ? ' · booth ' + a.booth : ''}</span></div>
      <div className="r">{cta ? <span className="btn btn-ink btn-sm">{cta}</span> : <StatusPill status={a.status} />}</div>
    </Link>
  );
}
