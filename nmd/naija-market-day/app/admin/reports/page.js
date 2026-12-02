'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { PageHead, Section, Table, Stat, MarketSelect, useData, money } from '@/components/admin/ui';

// Market report: registrations, attendance, walk-ins, vendors, no-shows, booths and fees. Download as a spreadsheet (ADM-60).
function Reports() {
  const params = useSearchParams();
  const [market, setMarket] = useState(params.get('market') || '');
  const markets = useData('/admin/markets');
  const report = useData(market ? '/admin/markets/' + market + '/report' : null);
  const r = report.data;
  return (
    <>
      <PageHead title="Market report" text="Numbers for one market. They match the guest list, check-ins and payments."
        actions={market && <a className="btn ghost" href={`/api/admin/markets/${market}/report.csv`}>Download report</a>} />
      <div style={{ marginBottom: 16 }}><MarketSelect value={market} onChange={setMarket} markets={markets.data} /></div>
      {!market ? <p className="muted">Choose a market to see its report.</p> : !r ? <p className="muted">Loading the report...</p> : (
        <>
          <div className="kpi" style={{ marginBottom: 16 }}>
            <Stat label="Registrations" value={r.registrations} />
            <Stat label="Actual attendance" value={r.attended} />
            <Stat label="Walk-ins" value={r.walkins} />
            <Stat label="Vendor no-shows" value={r.vendor_no_shows} />
            <Stat label="Booths sold" value={r.booths_sold} />
            <Stat label="Booth fees received" value={money(r.booth_fees_cents)} />
          </div>
          <Section title="Vendors by category">
            <Table cols={[{ key: 'category', label: 'Category' }, { key: 'n', label: 'Vendors' }]} rows={r.vendors_by_category} empty="No approved vendors yet." />
          </Section>
        </>
      )}
    </>
  );
}

export default function ReportsPage() {
  return <Suspense fallback={null}><Reports /></Suspense>;
}
