'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { fmtDate } from '../../lib/format';
import { Hello, Card, Trouble, StatusPill, DateStamp } from '../dash/Dash';

// QR check-in (VEN-26): every approved booking with its code, ready to show at the entrance.
export default function QrCodes() {
  const [cards, setCards] = useState(null);
  const [error, setError] = useState('');
  const load = () => {
    setError(''); setCards(null);
    api('/vendor/applications').then(async (rows) => {
      const approved = rows.filter((a) => a.status === 'approved');
      const out = await Promise.all(approved.map(async (a) => {
        const q = await api('/vendor/applications/' + a.id + '/qr').catch(() => null);
        return { ...a, qr: q?.qr_data_url };
      }));
      setCards(out);
    }).catch((e) => { setError(e.message); setCards([]); });
  };
  useEffect(() => { load(); }, []);
  return (
    <div className="zk dsx">
      <Hello kicker="QR check-in" title="Your entry codes" sub="Show the code at the entrance. Staff scan it on arrival and check you out when you leave." />
      {error && <Trouble message={error} onRetry={load} />}
      {!cards ? <p className="muted">Loading...</p> : cards.length ? (
        <div className="dsx-grid3">
          {cards.map((a) => (
            <Card key={a.id} title={a.market_name} action={<StatusPill status={a.attendance || 'not_arrived'} />}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
                {a.qr ? <img className="dsx-big-qr" src={a.qr} alt={'QR for ' + a.market_name} /> : <p className="muted">QR not ready yet</p>}
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><DateStamp date={a.market_date} /><span className="muted small">{a.business}{a.booth ? ' · booth ' + a.booth : ''} · {fmtDate(a.market_date)}</span></div>
              </div>
            </Card>
          ))}
        </div>
      ) : !error && <Card><p style={{ marginTop: 0 }}>No approved bookings yet. Your QR code appears here once an application is approved.</p><Link className="btn btn-ink btn-sm" href="/vendor/markets">Find a market</Link></Card>}
    </div>
  );
}
