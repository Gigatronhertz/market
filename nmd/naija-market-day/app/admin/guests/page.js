'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, MarketSelect, Stat, useData, useRun, fmtDateTime, inputStyle } from '@/components/admin/ui';

// Guest list for a market, with search, download and walk-in registration (ADM-27, ADM-28).
function Guests() {
  const params = useSearchParams();
  const [market, setMarket] = useState(params.get('market') || '');
  const [q, setQ] = useState('');
  const [walkin, setWalkin] = useState({ name: '', email: '', phone: '', guests_count: 1 });
  const markets = useData('/admin/markets');
  const list = useData(market ? `/admin/markets/${market}/guests${q ? '?q=' + encodeURIComponent(q) : ''}` : null);
  const run = useRun(list.reload);
  const rows = list.data || [];
  const people = rows.reduce((n, g) => n + (Number(g.guests_count) || 1), 0);
  const attended = rows.filter((g) => g.checked_in).length;

  return (
    <>
      <PageHead title="Guests" text="Everyone registered for a market, plus walk-ins. Search by name or email, or download the list."
        actions={market && <a className="btn ghost" href={`/api/admin/markets/${market}/guests.csv`}>Download guests</a>} />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <MarketSelect value={market} onChange={setMarket} markets={markets.data} />
        <input style={{ ...inputStyle, width: 260 }} placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {!market ? <p className="muted">Choose a market to see its guests.</p> : (
        <>
          <div className="kpi" style={{ marginBottom: 16 }}>
            <Stat label="Guest records" value={rows.length} />
            <Stat label="People (with companions)" value={people} />
            <Stat label="Checked in" value={attended} />
          </div>
          <Table
            cols={[
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              { key: 'source', label: 'Registered', render: (g) => (g.source === 'walkin' ? 'Walk-in' : 'Online') },
              { key: 'guests_count', label: 'People' },
              { key: 'checked_in', label: 'Attendance', render: (g) => <Status value={g.checked_in ? 'checked_in' : 'registered'} label={g.checked_in ? 'Checked in' : 'Not arrived'} /> },
              { key: 'checked_in_at', label: 'Checked in at', render: (g) => (g.checked_in_at ? fmtDateTime(g.checked_in_at) : '') },
            ]}
            rows={rows}
            empty="No guests yet for this market."
          />
          <Section title="Add a walk-in" >
            <form onSubmit={(e) => { e.preventDefault(); run(() => api(`/admin/markets/${market}/walkin`, { method: 'POST', body: walkin }), 'Walk-in added and marked as attended.').then(() => setWalkin({ name: '', email: '', phone: '', guests_count: 1 })); }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'end' }}>
              <Field label="Name"><input required style={inputStyle} value={walkin.name} onChange={(e) => setWalkin({ ...walkin, name: e.target.value })} /></Field>
              <Field label="Email (optional)"><input type="email" style={inputStyle} value={walkin.email} onChange={(e) => setWalkin({ ...walkin, email: e.target.value })} /></Field>
              <Field label="Phone (optional)"><input style={inputStyle} value={walkin.phone} onChange={(e) => setWalkin({ ...walkin, phone: e.target.value })} /></Field>
              <Field label="People"><input type="number" min="1" max="10" style={inputStyle} value={walkin.guests_count} onChange={(e) => setWalkin({ ...walkin, guests_count: e.target.value })} /></Field>
              <div><button className="btn btn-ink" type="submit">Add walk-in</button></div>
            </form>
          </Section>
        </>
      )}
    </>
  );
}

export default function GuestsPage() {
  return <Suspense fallback={null}><Guests /></Suspense>;
}
