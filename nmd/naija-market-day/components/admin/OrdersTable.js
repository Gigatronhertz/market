'use client';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { money, fmtDate } from '@/components/admin/ui';

// Orders-style list of applications: tabs, search, checkbox rows, payment and status pills,
// and a hover card with the business details. Uses /admin/applications.
const TABS = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'review', label: 'Under review', test: (r) => r.status === 'under_review' || r.status === 'more_info' },
  { key: 'approved', label: 'Approved', test: (r) => r.status === 'approved' },
  { key: 'unpaid', label: 'Unpaid', test: (r) => r.payment_status !== 'paid' },
];
const PAGE = 10;
const label = (s) => String(s || '').replace(/_/g, ' ');

function statusClass(s) {
  if (s === 'approved' || s === 'paid') return '';
  if (s === 'under_review' || s === 'more_info' || s === 'unpaid' || s === 'pending') return 'warn';
  return 'idle';
}

export default function OrdersTable({ query }) {
  const [rows, setRows] = useState(null);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState({});
  const [hover, setHover] = useState(null);

  useEffect(() => {
    setRows(null);
    api('/admin/applications' + (query ? '?' + query : '')).then((r) => setRows(Array.isArray(r) ? r : [])).catch(() => setRows([]));
  }, [query]);

  const filtered = useMemo(() => {
    const t = TABS.find((x) => x.key === tab);
    const needle = q.trim().toLowerCase();
    return (rows || []).filter((r) => t.test(r) && (!needle || [r.business, r.owner_email, r.market_name, String(r.id)].join(' ').toLowerCase().includes(needle)));
  }, [rows, tab, q]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const allShownPicked = shown.length > 0 && shown.every((r) => picked[r.id]);
  const toggleAll = () => {
    const next = { ...picked };
    shown.forEach((r) => { if (allShownPicked) delete next[r.id]; else next[r.id] = true; });
    setPicked(next);
  };

  return (
    <section className="zk-card" style={{ marginBottom: 16, padding: 0, overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--zk-line)', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ fontSize: 16, margin: 0 }}>Applications</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button type="button" className="zk-btn" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Previous page">‹</button>
          <button type="button" className="zk-btn" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} aria-label="Next page">›</button>
          <a className="zk-btn" href={'/api/admin/applications' + (query ? '?' + query : '')}>Export</a>
        </div>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 4, padding: '0 20px', borderBottom: '1px solid var(--zk-line)', overflowX: 'auto' }}>
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => { setTab(t.key); setPage(0); }}
            style={{ font: 'inherit', fontSize: 14, background: 'none', border: 0, padding: '12px 10px', cursor: 'pointer', color: tab === t.key ? 'var(--zk-accent)' : 'var(--zk-muted)', borderBottom: tab === t.key ? '2px solid var(--zk-accent)' : '2px solid transparent', fontWeight: tab === t.key ? 650 : 500 }}>
            {t.label}
          </button>
        ))}
      </div>
      <div style={{ padding: '12px 20px' }}>
        <input type="search" aria-label="Search applications" placeholder="Search applications by business, email or market" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} style={{ width: '100%', maxWidth: 420, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--zk-line)', font: 'inherit' }} />
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--zk-muted)', fontSize: 13 }}>
              <th style={{ padding: '10px 20px', width: 36 }}><input type="checkbox" aria-label="Select all shown" checked={allShownPicked} onChange={toggleAll} /></th>
              <th style={{ padding: '10px 12px' }}>Application</th>
              <th style={{ padding: '10px 12px' }}>Market</th>
              <th style={{ padding: '10px 12px' }}>Business</th>
              <th style={{ padding: '10px 12px' }}>Booth</th>
              <th style={{ padding: '10px 12px' }}>Payment</th>
              <th style={{ padding: '10px 12px' }}>Status</th>
              <th style={{ padding: '10px 20px', textAlign: 'right' }}>Fee</th>
            </tr>
          </thead>
          <tbody>
            {rows === null && <tr><td colSpan={8} style={{ padding: 20, color: 'var(--zk-muted)' }}>Loading applications...</td></tr>}
            {rows !== null && shown.length === 0 && <tr><td colSpan={8} style={{ padding: 20, color: 'var(--zk-muted)' }}>No applications match.</td></tr>}
            {shown.map((r) => (
              <tr key={r.id} style={{ borderTop: '1px solid var(--zk-line)', background: picked[r.id] ? '#F0F6FF' : 'transparent' }}>
                <td style={{ padding: '12px 20px' }}><input type="checkbox" aria-label={`Select application ${r.id}`} checked={!!picked[r.id]} onChange={() => setPicked({ ...picked, [r.id]: !picked[r.id] })} /></td>
                <td style={{ padding: '12px', color: 'var(--zk-accent)', fontWeight: 600 }}>#{r.id}</td>
                <td style={{ padding: '12px' }}>{r.market_name}</td>
                <td style={{ padding: '12px', position: 'relative' }}
                  onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)}>
                  <span style={{ color: 'var(--zk-accent)', textDecoration: 'underline', textDecorationStyle: 'dotted', cursor: 'default' }}>{r.business || 'No business name'}</span>
                  {hover === r.id && (
                    <div role="tooltip" style={{ position: 'absolute', zIndex: 5, top: '100%', left: 12, marginTop: 6, width: 260, background: '#fff', border: '1px solid var(--zk-line)', borderRadius: 10, boxShadow: '0 12px 30px rgba(0,0,0,.14)', padding: 14, textAlign: 'left' }}>
                      <div style={{ fontWeight: 650, marginBottom: 8 }}>{r.business || 'No business name'}</div>
                      <div className="zk-muted" style={{ fontSize: 13, display: 'grid', gap: 4 }}>
                        <span>{r.owner_email || 'No email on file'}</span>
                        <span>{r.category ? label(r.category) : 'No category'}</span>
                        <span>Booth {r.booth || 'not assigned'}{r.tier ? ` · ${label(r.tier)}` : ''}</span>
                      </div>
                    </div>
                  )}
                </td>
                <td style={{ padding: '12px' }}>{r.booth || '—'}</td>
                <td style={{ padding: '12px' }}><span className={'zk-pill ' + statusClass(r.payment_status)}>{label(r.payment_status) || 'unpaid'}</span></td>
                <td style={{ padding: '12px' }}><span className={'zk-pill ' + statusClass(r.status)}>{label(r.status)}</span></td>
                <td style={{ padding: '12px 20px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{r.amount_cents != null ? money(r.amount_cents) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ padding: '10px 20px', borderTop: '1px solid var(--zk-line)', fontSize: 13, color: 'var(--zk-muted)', display: 'flex', justifyContent: 'space-between' }}>
        <span>{filtered.length} application{filtered.length === 1 ? '' : 's'} · {Object.keys(picked).filter((k) => picked[k]).length} selected</span>
        <span>Page {page + 1} of {pages}</span>
      </div>
    </section>
  );
}
