'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, MarketSelect, useData, useRun, inputStyle } from '@/components/admin/ui';
import Select from '@/components/Select';

const CATEGORY_OPTIONS = [['', 'Business details'], ['food', 'Food'], ['fashion', 'Fashion'], ['clothing', 'Clothing'], ['music', 'Music'], ['beauty', 'Beauty'], ['jewellery', 'Jewellery'], ['crafts', 'Crafts'], ['art', 'Art'], ['services', 'Services'], ['other', 'Other']];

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
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ name: '', category: '' });
  useEffect(() => { setEditing(null); }, [market]);
  function startEdit(r) {
    setEditing(r.id);
    setDraft({ name: r.directory_name || r.business || '', category: r.directory_category || '' });
  }
  async function saveEdit(e) {
    e.preventDefault();
    await run(() => api(`/admin/applications/${editing}/directory-entry`, { method: 'PUT', body: draft }), 'Directory entry saved.');
    setEditing(null);
  }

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
              { key: 'edit', label: '', render: (r) => <button className="btn ghost small-btn" type="button" onClick={() => startEdit(r)}>Edit</button> },
              { key: 'toggle', label: '', render: (r) => (
                <button className="btn ghost small-btn" type="button" onClick={() => run(() => api(`/admin/applications/${r.id}/directory`, { method: 'POST', body: { hidden: !r.hidden_from_directory } }), r.hidden_from_directory ? 'Shown in the directory.' : 'Hidden from the directory.')}>
                  {r.hidden_from_directory ? 'Show' : 'Hide'}
                </button>) },
            ]}
            rows={data}
            empty="No approved vendors for this market yet."
          />
          {editing && (
            <Section title="Correct this directory entry">
              <form onSubmit={saveEdit} style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
                <p className="muted small" style={{ margin: 0 }}>Changes show only in this market's directory. Leave the name blank to use the business name.</p>
                <label>Name shown in the directory<input style={inputStyle} value={draft.name} maxLength={120} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
                <label>Category<Select style={inputStyle} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>{CATEGORY_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-ink" type="submit">Save entry</button>
                  <button className="btn ghost" type="button" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            </Section>
          )}
        </>
      )}
    </>
  );
}

export default function DirectoryPage() {
  return <Suspense fallback={null}><Directory /></Suspense>;
}
