'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { money, fmtDateTime } from '@/components/admin/ui';

// Orders list, laid out exactly like the orders screen: title bar with pager and Export, blue notice bar,
// tabs, filter row, and a table with Order / Date / Customer / Payment / Fulfillment / Total columns.
// Data is the applications list. Customer hover card shows the business details.
const BLUE = '#2C7BD9';
const LINE = '#E1E5EA';
const TABS = [
  { key: 'all', label: 'All Applications', test: () => true },
  { key: 'open', label: 'Open', test: (r) => ['submitted', 'under_review', 'more_info', 'waitlisted'].includes(r.status) },
  { key: 'unfulfilled', label: 'Unfulfilled', test: (r) => r.status !== 'approved' && r.status !== 'declined' },
  { key: 'unpaid', label: 'Unpaid', test: (r) => r.payment_status !== 'paid' },
];
const PAGE = 10;
const words = (s) => String(s || '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const pill = (bg, color) => ({ display: 'inline-block', padding: '3px 9px', borderRadius: 4, fontSize: 13, background: bg, color, whiteSpace: 'nowrap' });
function paymentStyle(p) {
  if (p === 'paid') return pill('#EEF0F2', '#5C6B77');
  if (p === 'refunded' || p === 'partially_refunded') return pill('#EEF0F2', '#5C6B77');
  return pill('#EEF0F2', '#5C6B77');
}
function fulfilStyle(s) {
  if (s === 'approved') return pill('#EEF0F2', '#5C6B77');
  if (s === 'declined') return pill('#EEF0F2', '#5C6B77');
  return pill('#FFD84D', '#3D3300');
}
const fulfilLabel = (s) => (s === 'approved' ? 'Fulfilled' : s === 'declined' ? 'Declined' : 'Unfulfilled');
const paymentLabel = (p) => (p === 'paid' ? 'Paid' : p === 'refunded' ? 'Refunded' : 'Unpaid');

export default function OrdersTable({ query }) {
  const [rows, setRows] = useState(null);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [hover, setHover] = useState(null);
  const [notice, setNotice] = useState(true);

  useEffect(() => {
    setRows(null);
    api('/admin/applications' + (query ? '?' + query : '')).then((r) => setRows(Array.isArray(r) ? r : [])).catch(() => setRows([]));
  }, [query]);

  const filtered = useMemo(() => {
    const t = TABS.find((x) => x.key === tab);
    const needle = q.trim().toLowerCase();
    return (rows || []).filter((r) => t.test(r) && (!needle || [r.business, r.owner_email, r.market_name, String(r.id)].join(' ').toLowerCase().includes(needle)));
  }, [rows, tab, q]);
  const waiting = (rows || []).filter((r) => r.status === 'under_review' || r.status === 'more_info').length;
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const th = { fontWeight: 600, color: '#5C6B77', padding: '10px 12px', borderBottom: `1px solid ${LINE}`, textAlign: 'left', fontSize: 13 };
  const td = { padding: '12px', borderBottom: `1px solid ${LINE}`, fontSize: 14, color: '#202223', verticalAlign: 'middle' };

  return (
    <div style={{ background: '#F6F6F7', borderRadius: 8, fontFamily: 'inherit', color: '#202223' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', background: '#fff', borderRadius: '8px 8px 0 0', border: `1px solid ${LINE}`, borderBottom: 0 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span aria-hidden="true" style={{ width: 18, height: 18, border: '2px solid #202223', borderRadius: 3, display: 'inline-block' }} />
          Applications
        </h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)} style={btn}>‹</button>
          <button type="button" aria-label="Next page" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} style={btn}>›</button>
          <button type="button" aria-label="More actions" style={btn}>···</button>
          <a href={'/api/admin/applications' + (query ? '?' + query : '')} style={btn}>Export</a>
        </div>
      </div>

      {notice && waiting > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', background: '#F2F7FC', border: `1px solid ${LINE}`, borderTop: 0, fontSize: 14 }}>
          <span aria-hidden="true" style={{ color: BLUE }}>⚑</span>
          <span><Link href="/admin/applications?status=under_review" style={{ color: BLUE }}>{waiting} application{waiting === 1 ? '' : 's'}</Link> waiting for review.</span>
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(false)} style={{ marginLeft: 'auto', background: 'none', border: 0, color: '#8C9196', fontSize: 16, cursor: 'pointer' }}>×</button>
        </div>
      )}

      <div style={{ background: '#fff', border: `1px solid ${LINE}`, borderTop: 0, borderRadius: notice ? '0 0 8px 8px' : '0 0 8px 8px' }}>
        <div role="tablist" style={{ display: 'flex', gap: 2, padding: '0 12px', borderBottom: `1px solid ${LINE}`, overflowX: 'auto' }}>
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => { setTab(t.key); setPage(0); }}
              style={{ font: 'inherit', fontSize: 14, background: tab === t.key ? '#F6F6F7' : 'none', border: 0, borderBottom: tab === t.key ? '2px solid #202223' : '2px solid transparent', padding: '12px 14px', cursor: 'pointer', color: tab === t.key ? '#202223' : '#5C6B77', fontWeight: tab === t.key ? 600 : 400, whiteSpace: 'nowrap' }}>
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, padding: '12px', alignItems: 'center', borderBottom: `1px solid ${LINE}` }}>
          <button type="button" style={{ ...btn, color: BLUE, borderColor: LINE }}>Filter applications ▾</button>
          <div style={{ flex: 1, position: 'relative' }}>
            <span aria-hidden="true" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: BLUE, fontSize: 14 }}>⌕</span>
            <input type="search" aria-label="Search applications" placeholder="Start typing to search for applications..." value={q}
              onChange={(e) => { setQ(e.target.value); setPage(0); }}
              style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px 8px 30px', border: `1px solid ${LINE}`, borderRadius: 4, font: 'inherit', fontSize: 14, background: '#fff', color: '#202223' }} />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ ...th, width: 36 }}><input type="checkbox" aria-label="Select all shown" /></th>
                <th style={th}>Order</th>
                <th style={th}>Date ▾</th>
                <th style={th}>Customer</th>
                <th style={th}>Payment Status</th>
                <th style={th}>Fulfillment Status</th>
                <th style={{ ...th, textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows === null && <tr><td colSpan={7} style={{ ...td, color: '#5C6B77' }}>Loading applications...</td></tr>}
              {rows !== null && shown.length === 0 && <tr><td colSpan={7} style={{ ...td, color: '#5C6B77' }}>No applications match.</td></tr>}
              {shown.map((r) => {
                const faded = r.status === 'draft';
                const red = r.status === 'declined';
                const textColour = red ? '#D82C0D' : faded ? '#8C9196' : '#202223';
                return (
                  <tr key={r.id} style={{ color: textColour }}>
                    <td style={td}><input type="checkbox" aria-label={`Select application ${r.id}`} /></td>
                    <td style={{ ...td, color: faded ? '#8C9196' : BLUE }}>#{r.id}</td>
                    <td style={td}>{r.submitted_at ? fmtDateTime(r.submitted_at) : (r.date_started ? fmtDateTime(r.date_started) : '—')}</td>
                    <td style={{ ...td, position: 'relative' }} onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)}>
                      <span style={{ color: faded ? '#8C9196' : BLUE, textDecoration: 'underline', cursor: 'default' }}>{r.business || 'No business name'}</span>
                      {hover === r.id && (
                        <div role="tooltip" style={{ position: 'absolute', zIndex: 5, top: '100%', left: 12, marginTop: 4, width: 280, background: '#fff', border: `1px solid ${LINE}`, borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,.14)', textAlign: 'left', color: '#202223' }}>
                          <div style={{ padding: '10px 14px', borderBottom: `1px solid ${LINE}`, fontWeight: 600, color: BLUE }}>{r.business || 'No business name'}</div>
                          <div style={{ padding: '12px 14px', display: 'grid', gap: 6, fontSize: 13, lineHeight: 1.5 }}>
                            <span>{r.market_name}</span>
                            <span>{r.owner_email || 'No email on file'}</span>
                            <span>{r.category ? words(r.category) : 'No category'}</span>
                            <span>Booth {r.booth || 'not assigned'}{r.tier ? ` · ${words(r.tier)}` : ''}</span>
                          </div>
                        </div>
                      )}
                    </td>
                    <td style={td}><span style={paymentStyle(r.payment_status)}>{paymentLabel(r.payment_status)}</span></td>
                    <td style={td}><span style={fulfilStyle(r.status)}>{fulfilLabel(r.status)}</span></td>
                    <td style={{ ...td, textAlign: 'right', textDecoration: red ? 'line-through' : 'none', fontVariantNumeric: 'tabular-nums' }}>{r.amount_cents != null ? money(r.amount_cents) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const btn = { font: 'inherit', fontSize: 14, padding: '7px 12px', borderRadius: 4, border: `1px solid ${LINE}`, background: '#fff', color: '#202223', cursor: 'pointer', textDecoration: 'none', display: 'inline-block' };
