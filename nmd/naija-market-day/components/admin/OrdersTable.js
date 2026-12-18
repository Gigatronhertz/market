'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { money, fmtDateTime } from '@/components/admin/ui';

// Latest applications on the admin home, in the V1 design: tab pills, search, and light rows
// (initials bubble, business, market, payment and status pills, amount). Rows open the application.
// Rows are applications from /admin/applications.
const TABS = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'open', label: 'Open', test: (r) => ['submitted', 'under_review', 'more_info', 'waitlisted'].includes(r.status) },
  { key: 'unfulfilled', label: 'Not decided', test: (r) => r.status !== 'approved' && r.status !== 'declined' },
  { key: 'unpaid', label: 'Unpaid', test: (r) => r.payment_status !== 'paid' },
];
const PAGE = 8;
const words = (s) => String(s || '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const STATUS_TONE = { approved: 'palm', declined: 'pepper', draft: 'ink', under_review: 'turmeric', more_info: 'turmeric', submitted: 'ink', waitlisted: 'ink', offered: 'palm' };

export default function OrdersTable({ query }) {
  const [rows, setRows] = useState(null);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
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
    <section className="dsx-card">
      <div className="dsx-card-head">
        <h2>Latest applications</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <a className="btn btn-sm" href={'/api/admin/applications' + (query ? '?' + query : '')}>Export</a>
          <Link className="btn btn-sm btn-ink" href="/admin/applications">Open all</Link>
        </div>
      </div>

      {notice && waiting > 0 && (
        <div className="dsx-note">
          <span className="ds-date" style={{ fontSize: 12 }}>{waiting}</span>
          <div style={{ flex: 1 }}><Link href="/admin/applications?status=under_review">application{waiting === 1 ? ' is' : 's are'} waiting for review</Link> in the markets you manage.</div>
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(false)}>×</button>
        </div>
      )}

      <div className="dsx-toolbar">
        <div role="tablist" className="dsx-tabs">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => { setTab(t.key); setPage(0); }}>
              {t.label}{rows && <em>{rows.filter(t.test).length}</em>}
            </button>
          ))}
        </div>
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search business, email or market" aria-label="Search applications" />
      </div>

      {rows === null && <p className="muted" style={{ margin: '8px 0 0' }}>Loading applications...</p>}
      {rows !== null && shown.length === 0 && <p className="muted" style={{ margin: '8px 0 0' }}>No applications match.</p>}

      <div className="dsx-rows">
        {shown.map((r, i) => {
          const pay = r.payment_status === 'paid' ? ['Paid', 'palm'] : r.payment_status === 'refunded' ? ['Refunded', 'ink'] : ['Unpaid', 'turmeric'];
          return (
            <Link key={r.id} href={'/admin/applications/' + r.id} className="dsx-row">
              <span className={'dsx-bub t' + (i % 4)}>{(r.business || '?').charAt(0).toUpperCase()}</span>
              <span className="who"><b>{r.business || 'No business name'}</b><small>#{r.id} · {r.market_name || 'No market'} · {r.submitted_at ? fmtDateTime(r.submitted_at) : r.date_started ? fmtDateTime(r.date_started) : 'not submitted'}</small></span>
              <span className={'dsx-pill ' + pay[1]}>{pay[0]}</span>
              <span className={'dsx-pill ' + (STATUS_TONE[r.status] || 'ink')}>{words(r.status)}</span>
              <span className="amt" style={{ textDecoration: r.status === 'declined' ? 'line-through' : 'none' }}>{r.amount_cents != null ? money(r.amount_cents) : '—'}</span>
            </Link>
          );
        })}
      </div>

      {pages > 1 && (
        <div className="ds-arrows" style={{ alignItems: 'center', marginTop: 14 }}>
          <span className="muted" style={{ font: '600 13px/1 var(--font-body)', marginRight: 'auto' }}>Page {page + 1} of {pages}</span>
          <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)}>‹</button>
          <button type="button" aria-label="Next page" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>›</button>
        </div>
      )}
    </section>
  );
}
