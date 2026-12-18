'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate, money } from '../../lib/format';
import { useToast } from '../Toast';
import { Hello, Card, StatusPill, Trouble } from '../dash/Dash';

export default function ApplicationDetail({ id }) {
  const toast = useToast();
  const [a, setA] = useState(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); api('/vendor/applications/' + id).then(setA).catch((e) => setError(e.message)); };
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);

  async function resubmit() {
    try { await api('/vendor/applications/' + id + '/resubmit', { method: 'POST' }); toast('Sent back for review'); load(); }
    catch (e) { toast(e.message, true); }
  }

  if (error) return <div className="zk dsx"><p style={{ margin: 0 }}><Link href="/vendor/applications">← Applications</Link></p><Trouble message={error} onRetry={load} /></div>;
  if (!a) return <p className="muted">Loading...</p>;
  const mid = a.market?.id;
  return (
    <div className="zk dsx">
      <p style={{ margin: 0 }}><Link href="/vendor/applications">← Applications</Link></p>
      <Hello kicker="Application" title={a.market?.name || 'Market'} sub={`${a.market?.city || ''} · ${fmtDate(a.market?.date)}${a.market?.start_time ? ' · ' + a.market.start_time : ''}${a.market?.venue ? ' · ' + a.market.venue : ''}`}>
        <StatusPill status={a.status} />
        {mid && <Link className="btn btn-ink btn-sm" href={`/vendor/markets/${mid}`}>View market</Link>}
      </Hello>
      {a.status === 'more_info' && <div className="alert warn">The team asked for more information: {a.more_info_note}<div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}><Link className="btn ghost small-btn" href="/vendor/businesses">Update my business</Link><button className="btn primary small-btn" onClick={resubmit}>I have updated it, resubmit</button></div></div>}
      {a.status === 'approved' && <div className="alert ok">Approved. Your booth is confirmed and your QR code is below.</div>}
      {a.status === 'declined' && <div className="alert bad">This application was declined and the booth fee was refunded automatically.</div>}
      {a.status === 'draft' && a.payment_status !== 'paid' && mid && <div className="alert warn">This booking is not finished. <Link href={`/vendor/markets/${mid}/book`}>Continue booking</Link>.</div>}
      <div className="dsx-grid2">
        <Card title="Booking">
          <div className="dsx-sum">
            <div><span>Business</span><b>{a.business?.name || '—'}</b></div>
            <div><span>Category</span><b>{a.category_label || '—'}</b></div>
            <div><span>Booth</span><b>{a.booth ? `${a.booth.number} (${a.booth.tier})` : 'Not chosen yet'}</b></div>
            <div><span>Payment</span><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><StatusPill status={a.payment_status || 'unpaid'} />{a.booth ? <b>{money(a.booth.price_cents)}</b> : null}</span></div>
          </div>
        </Card>
        <Card title="Your vendor QR code" tone="palm">
          {a.qr_data_url ? (
            <div style={{ textAlign: 'center' }}><img className="dsx-big-qr" src={a.qr_data_url} alt="Vendor QR code" /><p style={{ marginBottom: 0 }}>Show this at the entrance. Staff scan it on arrival.</p></div>
          ) : <p style={{ margin: 0 }}>Your QR code shows here once the application is approved.</p>}
        </Card>
      </div>
      {a.payments?.length > 0 && (
        <Card title="Payments">
          <div className="dsx-rows">
            {a.payments.map((p, i) => (
              <div key={i} className="dsx-row">
                <div className="t"><b>{p.kind === 'refund' ? 'Refund' : p.kind === 'booth_fee' ? 'Booth fee' : String(p.kind || '').replace(/_/g, ' ')}</b><span>{fmtDate(p.created_at)}</span></div>
                <div className="r"><b>{money(p.amount_cents)}</b><StatusPill status={p.status} /></div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
