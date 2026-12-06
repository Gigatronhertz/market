'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { PageHead, Section, Table, Status, Stat, MarketSelect, useData, fmtDateTime, money } from '@/components/admin/ui';

// Booth fee payments and refunds for each market (ADM-36, ADM-37). Refunds are made from the application.
function Payments() {
  const params = useSearchParams();
  const [market, setMarket] = useState(params.get('market') || '');
  const markets = useData('/admin/markets');
  const rows = useData('/admin/payments' + (market ? '?market_id=' + market : ''));
  const data = rows.data || [];
  const received = data.filter((p) => p.kind === 'booth_fee' && p.status === 'succeeded').reduce((n, p) => n + p.amount_cents, 0);
  const refunded = data.filter((p) => p.kind === 'refund').reduce((n, p) => n + p.amount_cents, 0);

  return (
    <>
      <PageHead title="Payments" text="Booth fees received and refunds made. Each refund records the date, amount and who made it." />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <MarketSelect value={market} onChange={setMarket} markets={markets.data} allowAll />
      </div>
      <div className="kpi" style={{ marginBottom: 16 }}>
        <Stat label="Booth fees received" value={money(received)} />
        <Stat label="Refunded" value={money(refunded)} />
        <Stat label="Net" value={money(received - refunded)} />
      </div>
      <Section>
        <Table
          cols={[
            { key: 'created_at', label: 'Date', render: (p) => fmtDateTime(p.created_at) },
            { key: 'business', label: 'Vendor' },
            { key: 'market_name', label: 'Market' },
            { key: 'booth', label: 'Booth' },
            { key: 'kind', label: 'Kind', render: (p) => (p.kind === 'refund' ? 'Refund' : 'Booth fee') },
            { key: 'amount_cents', label: 'Amount', render: (p) => money(p.amount_cents) },
            { key: 'status', label: 'Stripe status', render: (p) => <Status value={p.status} /> },
            { key: 'provider_ref', label: 'Receipt', render: (p) => (p.receipt_url ? <a href={p.receipt_url} target="_blank" rel="noopener noreferrer">Stripe receipt</a> : <span className="muted">Simulated{p.application_id ? <> · <Link href={'/admin/applications/' + p.application_id}>application</Link></> : ''}</span>) },
          ]}
          rows={data}
          empty="No payments for these filters."
        />
      </Section>
    </>
  );
}

export default function PaymentsPage() {
  return <Suspense fallback={null}><Payments /></Suspense>;
}
