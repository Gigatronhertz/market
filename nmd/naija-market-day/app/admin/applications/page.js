'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { PageHead, Section, Table, Status, MarketSelect, useData, fmtDate, inputStyle } from '@/components/admin/ui';
import Select from '@/components/Select';

// Applications list with filters (ADM-16). Paid applications waiting for review are easy to find with the status filter.
function List() {
  const params = useSearchParams();
  const [market, setMarket] = useState(params.get('market') || '');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [photo, setPhoto] = useState('');
  const markets = useData('/admin/markets');
  const apps = useData('/admin/applications');
  const rows = useMemo(() => (apps.data || []).filter((a) =>
    (!market || String(a.market_id) === market) && (!status || a.status === status) && (!category || a.category === category) && (!photo || (photo === 'yes' ? a.photo_consent === 1 : a.photo_consent === 0))), [apps.data, market, status, category, photo]);
  const categories = [...new Set((apps.data || []).map((a) => a.category).filter(Boolean))].sort();

  return (
    <>
      <PageHead title="Applications" text="Every vendor application across markets. Open one to review, approve, ask for more information or decline." />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <MarketSelect value={market} onChange={setMarket} markets={markets.data} allowAll />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
          <option value="">All statuses</option>
          {['submitted', 'under_review', 'more_info', 'approved', 'waitlisted', 'declined', 'draft'].map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </Select>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
          <option value="">All categories</option>{categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={photo} onChange={(e) => setPhoto(e.target.value)} style={{ ...inputStyle, width: 'auto' }} aria-label="Booth photo permission">
          <option value="">Any photo choice</option>
          <option value="yes">Allows booth photos</option>
          <option value="no">Says no to photos</option>
        </Select>
        <Link className="btn ghost" href="/admin/applications/unfinished">Unfinished applications</Link>
      </div>
      <Table
        cols={[
          { key: 'id', label: '#', render: (a) => <Link href={'/admin/applications/' + a.id}>{a.id}</Link> },
          { key: 'owner_email', label: 'Vendor' },
          { key: 'business', label: 'Business' },
          { key: 'market_name', label: 'Market' },
          { key: 'category', label: 'Category' },
          { key: 'booth', label: 'Booth', render: (a) => a.booth || '' },
          { key: 'payment_status', label: 'Payment', render: (a) => <Status value={a.payment_status} /> },
          { key: 'status', label: 'Application', render: (a) => <Status value={a.status} /> },
          { key: 'photo', label: 'Photos', render: (a) => (a.photo_consent == null ? 'Not asked' : a.photo_consent ? 'Yes' : 'No') },
          { key: 'submitted_at', label: 'Submitted', render: (a) => (a.submitted_at ? fmtDate(a.submitted_at) : 'Not submitted') },
        ]}
        rows={rows}
        empty="No applications match these filters."
      />
    </>
  );
}

export default function ApplicationsPage() {
  return <Suspense fallback={null}><List /></Suspense>;
}
