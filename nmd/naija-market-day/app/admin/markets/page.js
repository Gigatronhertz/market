'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { PageHead, Section, Table, Status, useData, fmtDate, inputStyle } from '@/components/admin/ui';
import Select from '@/components/Select';

// Markets list with status and filters (ADM-06). Draft, Published, Closed and Past.
export default function MarketsPage() {
  const markets = useData('/admin/markets');
  const [season, setSeason] = useState('');
  const [city, setCity] = useState('');
  const rows = useMemo(() => (markets.data || []).filter((m) => (!season || m.season === season) && (!city || m.city === city)), [markets.data, season, city]);
  const seasons = [...new Set((markets.data || []).map((m) => m.season).filter(Boolean))];
  const cities = [...new Set((markets.data || []).map((m) => m.city))].sort();

  return (
    <>
      <PageHead title="Markets" text="Set up, publish and close markets. Past markets keep their applications, guests and reports."
        actions={<Link className="btn btn-ink" href="/admin/markets/new">New market</Link>} />
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <Select value={season} onChange={(e) => setSeason(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
          <option value="">All seasons</option>{seasons.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Select value={city} onChange={(e) => setCity(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
          <option value="">All cities</option>{cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
      </div>
      <Table
        cols={[
          { key: 'name', label: 'Market', render: (m) => <Link href={'/admin/markets/' + m.id}>{m.name}</Link> },
          { key: 'city', label: 'City' },
          { key: 'date', label: 'Date', render: (m) => fmtDate(m.date) },
          { key: 'status', label: 'Status', render: (m) => <Status value={m.effective_status || m.status} /> },
          { key: 'guests', label: 'Guests registered', render: (m) => `${m.guests_registered} / ${m.guest_capacity || '∞'}` },
          { key: 'vendors', label: 'Vendor applications', render: (m) => `${m.vendor_applications} / ${m.vendor_capacity || '∞'}` },
        ]}
        rows={rows}
        empty="No markets yet. Create the first one."
      />
    </>
  );
}
