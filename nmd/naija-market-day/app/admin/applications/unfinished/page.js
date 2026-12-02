'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, MarketSelect, useData, useRun, fmtDate, inputStyle } from '@/components/admin/ui';

// Vendors who started an application and did not finish it (ADM-17). Reminders also go out automatically.
function Unfinished() {
  const params = useSearchParams();
  const [market, setMarket] = useState(params.get('market') || '');
  const [picked, setPicked] = useState([]);
  const markets = useData('/admin/markets');
  const list = useData('/admin/applications/unfinished' + (market ? '?market_id=' + market : ''));
  const run = useRun(list.reload);
  const rows = list.data || [];
  const toggle = (id) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const remind = (ids) => run(() => api('/admin/applications/unfinished/remind', { method: 'POST', body: { market_id: market || undefined, ids } }), 'Reminders sent.');

  return (
    <>
      <PageHead title="Unfinished applications" text="Everyone who started and did not finish. Remind one vendor, the selected ones, or everyone."
        actions={<>
          <button className="btn ghost" type="button" disabled={!picked.length} onClick={() => remind(picked)}>Remind selected ({picked.length})</button>
          <button className="btn btn-ink" type="button" disabled={!rows.length} onClick={() => { if (window.confirm(`Remind all ${rows.length} vendors?`)) remind(undefined); }}>Remind all</button>
        </>} />
      <div style={{ marginBottom: 16 }}><MarketSelect value={market} onChange={(v) => { setMarket(v); setPicked([]); }} markets={markets.data} allowAll /></div>
      <Table
        cols={[
          { key: 'pick', label: '', render: (r) => <input type="checkbox" aria-label={'Select ' + r.owner_email} checked={picked.includes(r.id)} onChange={() => toggle(r.id)} /> },
          { key: 'owner_email', label: 'Vendor email' },
          { key: 'business', label: 'Business' },
          { key: 'market', label: 'Market' },
          { key: 'last_step', label: 'Last step reached', render: (r) => (r.last_step || '').replace(/_/g, ' ') },
          { key: 'date_started', label: 'Date started', render: (r) => fmtDate(r.date_started) },
          { key: 'reminders_sent', label: 'Reminders sent' },
          { key: 'remind', label: '', render: (r) => <button className="btn ghost small-btn" type="button" onClick={() => remind([r.id])}>Remind</button> },
        ]}
        rows={rows}
        empty="Nobody is stuck halfway. Every started application has been finished."
      />
    </>
  );
}

export default function UnfinishedPage() {
  return <Suspense fallback={null}><Unfinished /></Suspense>;
}
