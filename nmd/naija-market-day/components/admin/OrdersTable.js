'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { money, fmtDateTime } from '@/components/admin/ui';

// Orders panel, matched to the orders design reference: exact colours, sizes, grid columns and states.
// Rows are applications from /admin/applications.
const TABS = [
  { key: 'all', label: 'All Applications', test: () => true },
  { key: 'open', label: 'Open', test: (r) => ['submitted', 'under_review', 'more_info', 'waitlisted'].includes(r.status) },
  { key: 'unfulfilled', label: 'Unfulfilled', test: (r) => r.status !== 'approved' && r.status !== 'declined' },
  { key: 'unpaid', label: 'Unpaid', test: (r) => r.payment_status !== 'paid' },
];
const PAGE = 10;
const Y = '#ffea8a', G = '#dfe3e8';
const COLS = '28px 76px 150px minmax(150px,1fr) 140px 150px 100px';
const words = (s) => String(s || '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const BLUE = '#2a7fb8';

const btn = { all: 'unset', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #c4cdd5', borderRadius: 3, background: '#f9fafb' };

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

  return (
    <div style={{ fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif', fontSize: 13, color: '#212b36', background: '#f4f6f8', borderRadius: 4 }}>
      <div style={{ background: '#fff', borderBottom: '1px solid #dfe3e8', padding: '16px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10, fontSize: 21, fontWeight: 400, color: '#212b36' }}>
          <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill="#212b36"></rect><path d="M4.5 8l2.5 2.5L11.5 5.5" fill="none" stroke="#fff" strokeWidth="1.8"></path></svg>
          Applications
        </h2>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ display: 'flex', border: '1px solid #c4cdd5', borderRadius: 3, background: '#f9fafb' }}>
            <button type="button" aria-label="Previous" disabled={page === 0} onClick={() => setPage(page - 1)} style={{ ...btn, width: 38, height: 32, border: 0, borderRight: '1px solid #c4cdd5', borderRadius: 0, background: 'transparent' }}>
              <svg width="10" height="12" viewBox="0 0 10 12" fill="none" stroke="#919eab" strokeWidth="1.6"><path d="M7 1L2 6l5 5"></path></svg>
            </button>
            <button type="button" aria-label="Next" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} style={{ ...btn, width: 38, height: 32, border: 0, borderRadius: 0, background: 'transparent' }}>
              <svg width="10" height="12" viewBox="0 0 10 12" fill="none" stroke={BLUE} strokeWidth="1.6"><path d="M3 1l5 5-5 5"></path></svg>
            </button>
          </div>
          <button type="button" aria-label="More actions" style={{ ...btn, width: 40, height: 34 }}>
            <svg width="14" height="4" viewBox="0 0 14 4" fill={BLUE}><circle cx="2" cy="2" r="1.6"></circle><circle cx="7" cy="2" r="1.6"></circle><circle cx="12" cy="2" r="1.6"></circle></svg>
          </button>
          <a href={'/api/admin/applications' + (query ? '?' + query : '')} style={{ ...btn, height: 34, padding: '0 14px', color: BLUE, fontSize: 13, textDecoration: 'none' }}>Export</a>
        </div>
      </div>

      <div style={{ padding: '16px 24px 32px' }}>
        {notice && waiting > 0 && (
          <div style={{ background: '#eaf3f8', border: '1px solid #c0dcec', borderRadius: 3, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true" style={{ flex: 'none' }}><path d="M2 1v14" stroke="#47b5f0" strokeWidth="2"></path><path d="M2 2h10l-2.5 3L12 8H2z" fill="#47b5f0"></path></svg>
            <div style={{ flex: 1, lineHeight: 1.4 }}><Link href="/admin/applications?status=under_review" style={{ color: BLUE }}>{waiting} application{waiting === 1 ? ' is' : 's are'} waiting for review</Link> in the markets you manage.</div>
            <button type="button" aria-label="Dismiss" onClick={() => setNotice(false)} style={{ ...btn, width: 22, height: 22, borderRadius: '50%', background: '#919eab', border: 0, flex: 'none' }}>
              <svg width="9" height="9" viewBox="0 0 9 9" stroke="#fff" strokeWidth="1.8"><path d="M1 1l7 7M8 1L1 8"></path></svg>
            </button>
          </div>
        )}

        <div style={{ background: '#fff', border: '1px solid #dfe3e8', borderRadius: 3, boxShadow: '0 1px 0 rgba(22,29,37,.05)' }}>
          <div role="tablist" style={{ display: 'flex', background: '#f4f6f8', borderBottom: '1px solid #dfe3e8', overflowX: 'auto' }}>
            {TABS.map((t, i) => {
              const on = tab === t.key;
              return (
                <button key={t.key} type="button" role="tab" aria-selected={on} onClick={() => { setTab(t.key); setPage(0); }}
                  style={{ all: 'unset', cursor: 'pointer', padding: '0 16px', height: 42, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap',
                    background: on ? '#fff' : 'transparent', color: on ? '#212b36' : '#637381',
                    border: on ? '1px solid #dfe3e8' : 0, borderBottom: on ? '1px solid #fff' : 0,
                    borderRight: !on && i < TABS.length - 1 ? '1px solid #dfe3e8' : undefined,
                    marginBottom: on ? -1 : 0, marginTop: on ? -1 : 0, marginLeft: on ? -1 : 0 }}>
                  {t.label}
                </button>
              );
            })}
          </div>

          <div style={{ padding: '16px 16px 12px', display: 'flex', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flex: '1 1 320px', border: '1px solid #c4cdd5', borderRadius: 3, minWidth: 0 }}>
              <button type="button" style={{ all: 'unset', cursor: 'pointer', boxSizing: 'border-box', padding: '0 14px', height: 34, display: 'flex', alignItems: 'center', gap: 5, color: BLUE, borderRight: '1px solid #c4cdd5', background: '#f9fafb', whiteSpace: 'nowrap' }}>
                Filter applications <svg width="8" height="5" viewBox="0 0 8 5" fill={BLUE}><path d="M0 0h8L4 5z"></path></svg>
              </button>
              <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', minWidth: 0 }}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#919eab" strokeWidth="1.8" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5"></circle><path d="M10 10l4.5 4.5"></path></svg>
                <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Start typing to search for applications..." aria-label="Search applications"
                  style={{ border: 0, outline: 0, flex: 1, minWidth: 0, font: 'inherit', fontSize: 13, background: 'transparent', color: '#212b36' }} />
              </label>
            </div>
          </div>

          <div style={{ overflowX: 'auto', paddingBottom: 8 }}>
            <div style={{ minWidth: 760 }}>
              <div style={{ display: 'grid', gridTemplateColumns: COLS, alignItems: 'center', height: 42, padding: '0 16px', fontSize: 13, color: '#212b36' }}>
                <input type="checkbox" aria-label="Select all applications" style={{ margin: 0, width: 14, height: 14 }} />
                <span>Order</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>Date <svg width="8" height="5" viewBox="0 0 8 5" fill="#212b36"><path d="M0 0h8L4 5z"></path></svg></span>
                <span>Customer</span>
                <span>Payment Status</span>
                <span>Fulfillment Status</span>
                <span style={{ textAlign: 'right' }}>Total</span>
              </div>

              {rows === null && <div style={{ padding: '14px 16px', color: '#637381', borderTop: '1px solid #dfe3e8' }}>Loading applications...</div>}
              {rows !== null && shown.length === 0 && <div style={{ padding: '14px 16px', color: '#637381', borderTop: '1px solid #dfe3e8' }}>No applications match.</div>}

              {shown.map((r) => {
                const muted = r.status === 'draft';
                const danger = r.status === 'declined';
                const unfulfilled = r.status !== 'approved' && r.status !== 'declined' && r.status !== 'draft';
                const fulLabel = r.status === 'approved' ? 'Fulfilled' : danger ? 'Declined' : unfulfilled ? 'Unfulfilled' : 'Draft';
                const payLabel = r.payment_status === 'paid' ? 'Paid' : r.payment_status === 'refunded' ? 'Refunded' : 'Unpaid';
                const accent = muted ? '#6b7785' : danger ? '#c0392b' : BLUE;
                const ink = muted ? '#6b7785' : danger ? '#c0392b' : '#212b36';
                return (
                  <div key={r.id} style={{ position: 'relative', display: 'grid', gridTemplateColumns: COLS, alignItems: 'center', height: 39, padding: '0 16px', borderTop: '1px solid #dfe3e8', background: '#fff' }}>
                    <input type="checkbox" aria-label={`Select application ${r.id}`} style={{ margin: 0, width: 14, height: 14 }} />
                    <a href="#" style={{ color: accent, textDecoration: 'none' }}>#{r.id}</a>
                    <span style={{ color: ink }}>{r.submitted_at ? fmtDateTime(r.submitted_at) : r.date_started ? fmtDateTime(r.date_started) : '—'}</span>
                    <span onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)}>
                      <a href="#" style={{ color: '#212b36', textDecoration: 'underline' }} onClick={(e) => e.preventDefault()}>{r.business || 'No business name'}</a>
                      {hover === r.id && (
                        <div role="tooltip" style={{ position: 'absolute', left: 'calc(28px + 76px + 150px + 16px)', bottom: 'calc(100% - 1px)', width: 260, boxSizing: 'border-box', background: '#fff', border: '1px solid #c4cdd5', borderRadius: 3, boxShadow: '0 4px 14px rgba(22,29,37,.18)', zIndex: 5 }}>
                          <div style={{ padding: '9px 8px', background: '#f4f9fd', borderBottom: '1px solid #dfe3e8', fontWeight: 600, color: BLUE }}>{r.business || 'No business name'}</div>
                          <div style={{ padding: '10px 8px 12px', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#212b36', lineHeight: 1.35 }}>
                            <div>{r.market_name}</div>
                            <div>{r.owner_email || 'No email on file'}</div>
                            <div>{r.category ? words(r.category) : 'No category'}</div>
                            <div>Booth {r.booth || 'not assigned'}{r.tier ? ` · ${words(r.tier)}` : ''}</div>
                          </div>
                        </div>
                      )}
                    </span>
                    <span><span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 3, background: G, color: '#454f5b', fontSize: 13, lineHeight: '16px' }}>{payLabel}</span></span>
                    <span><span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 3, background: unfulfilled ? Y : G, color: '#454f5b', fontSize: 13, lineHeight: '16px' }}>{fulLabel}</span></span>
                    <span style={{ textAlign: 'right', color: ink, textDecoration: danger ? 'line-through' : 'none', fontVariantNumeric: 'tabular-nums' }}>{r.amount_cents != null ? money(r.amount_cents) : '—'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
