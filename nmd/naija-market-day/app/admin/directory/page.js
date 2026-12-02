'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, MarketSelect, useData, useRun } from '@/components/admin/ui';

// Each market's vendor directory, built automatically from approved vendors (ADM-38 to ADM-40).
function Directory() {
  const params = useSearchParams();
  const [market, setMarket] = useState(params.get('market') || '');
  const markets = useData('/admin/markets');
  const rows = useData(market ? '/admin/directory?market_id=' + market : null);
  const run = useRun(rows.reload);
  const data = rows.data || [];
  const shown = data.filter((r) => !r.hidden_from_directory).length;
  const current = (markets.data || []).find((m) => String(m.id) === market);

  return (
    <>
      <PageHead title="Directory" text="Built automatically from the vendors approved for each market. Hide an entry to take it off the public directory."
        actions={market && <button className="btn btn-ink" type="button" onClick={() => {
          if (window.confirm(`Email the ${current?.name || 'market'} directory to everyone registered as a guest?`)) {
            run(() => api(`/admin/markets/${market}/send-directory`, { method: 'POST' }), 'Directory emailed to the guests of this market.');
          }
        }}>Email directory to guests</button>} />
      <div style={{ marginBottom: 16 }}><MarketSelect value={market} onChange={setMarket} markets={markets.data} /></div>
      {!market ? <p className="muted">Choose a market to see its directory.</p> : (
        <>
          <p className="muted" style={{ margin: '0 0 12px' }}>{shown} shown publicly · {data.length - shown} hidden</p>
          <Table
            cols={[
              { key: 'business', label: 'Business' },
              { key: 'owner_email', label: 'Contact email' },
              { key: 'category', label: 'Category' },
              { key: 'booth', label: 'Booth' },
              { key: 'attendance', label: 'Attendance', render: (r) => <Status value={r.attendance} /> },
              { key: 'hidden', label: 'Listing', render: (r) => <Status value={r.hidden_from_directory ? 'hidden' : 'active'} label={r.hidden_from_directory ? 'Hidden' : 'Shown'} /> },
              { key: 'toggle', label: '', render: (r) => (
                <button className="btn ghost small-btn" type="button" onClick={() => run(() => api(`/admin/applications/${r.id}/directory`, { method: 'POST', body: { hidden: !r.hidden_from_directory } }), r.hidden_from_directory ? 'Shown in the directory.' : 'Hidden from the directory.')}>
                  {r.hidden_from_directory ? 'Show' : 'Hide'}
                </button>) },
            ]}
            rows={data}
            empty="No approved vendors for this market yet."
          />
        </>
      )}
    </>
  );
}

export default function DirectoryPage() {
  return <Suspense fallback={null}><Directory /></Suspense>;
}
