'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate, money } from '../../lib/format';
import { Hello, Kpi, Card, StatusPill, Trouble, Ico } from '../dash/Dash';

export default function Receipts() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); setRows(null); api('/vendor/receipts').then(setRows).catch((e) => { setError(e.message); setRows([]); }); };
  useEffect(() => { load(); }, []);
  const paid = (rows || []).filter((r) => r.kind !== 'refund').reduce((s, r) => s + (r.amount_cents || 0), 0);
  const refunded = (rows || []).filter((r) => r.kind === 'refund').reduce((s, r) => s + (r.amount_cents || 0), 0);
  return (
    <div className="zk dsx">
      <Hello kicker="Receipts" title="Booth fees and refunds" sub="Every payment you made for a booth, and any refund." />
      {error && <Trouble message={error} onRetry={load} />}
      {rows && !error && (
        <div className="dsx-kpis">
          <Kpi icon="money" tone="palm" label="Booth fees paid" value={money(paid)} sub={`${rows.filter((r) => r.kind !== 'refund').length} payment(s)`} />
          <Kpi icon="ticket" tone={refunded ? 'pepper' : 'adire'} label="Refunded" value={money(refunded)} sub={refunded ? 'Back to your card' : 'No refunds'} />
        </div>
      )}
      <Card title="All payments">
        {!rows ? <p className="muted" style={{ margin: 0 }}>Loading...</p> : rows.length ? (
          <div className="dsx-rows">
            {rows.map((r) => (
              <div key={r.id} className="dsx-row">
                <span className={'dsx-chip ' + (r.kind === 'refund' ? 'pepper' : 'palm')}><Ico name={r.kind === 'refund' ? 'arrow' : 'ticket'} size={18} /></span>
                <div className="t"><b>{r.market_name}</b><span>{fmtDate(r.created_at)} · {r.kind === 'refund' ? 'Refund' : 'Booth fee'}{r.booth ? ' · booth ' + r.booth : ''}</span></div>
                <div className="r"><b style={{ font: '800 18px/1 var(--font-display)' }}>{money(r.amount_cents)}</b><StatusPill status={r.kind === 'refund' ? 'refunded' : 'paid'} /></div>
              </div>
            ))}
          </div>
        ) : <p className="muted" style={{ margin: 0 }}>No payments yet.</p>}
      </Card>
    </div>
  );
}
