'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate } from '../../lib/format';
import { useBusiness, BusinessSwitcher } from '../useBusiness';
import { Hello, Card, StatusPill, Trouble, DateStamp } from '../dash/Dash';

const TABS = [['all', 'All'], ['action', 'Needs you'], ['review', 'Under review'], ['approved', 'Approved'], ['closed', 'Declined']];
const inTab = (a, t) => t === 'all' ? true
  : t === 'action' ? a.status === 'more_info' || (a.payment_status !== 'paid' && ['draft', 'offered'].includes(a.status))
  : t === 'review' ? ['under_review', 'submitted', 'waitlisted'].includes(a.status)
  : t === 'approved' ? a.status === 'approved' : a.status === 'declined';

export default function Applications() {
  const [bizId, setBizId] = useBusiness();
  const [businesses, setBusinesses] = useState([]);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const load = () => { setError(''); setRows(null); api('/vendor/applications' + (bizId ? '?business_id=' + bizId : '')).then(setRows).catch((e) => { setError(e.message); setRows([]); }); };
  useEffect(() => { api('/vendor/businesses').then(setBusinesses).catch(() => {}); }, []);
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [bizId]);
  const shown = (rows || []).filter((a) => inTab(a, tab));
  return (
    <div className="zk dsx">
      <Hello kicker="Applications" title="Every market you applied to" sub="Status, booth and payment for each market, across cities.">
        <BusinessSwitcher businesses={businesses} value={bizId} onChange={setBizId} />
        <Link className="btn btn-ink btn-sm" href="/vendor/markets">Find a market</Link>
      </Hello>
      {error && <Trouble message={error} onRetry={load} />}
      <Card>
        <div className="dsx-tabs" role="group" aria-label="Filter applications" style={{ marginBottom: 10 }}>
          {TABS.map(([k, l]) => <button key={k} type="button" className="dsx-tab" aria-pressed={tab === k} onClick={() => setTab(k)}>{l} {rows ? `(${rows.filter((a) => inTab(a, k)).length})` : ''}</button>)}
        </div>
        {!rows ? <p className="muted" style={{ margin: 0 }}>Loading...</p> : shown.length ? (
          <div className="dsx-rows">
            {shown.map((a) => (
              <Link key={a.id} className="dsx-row" href={a.status === 'draft' && a.payment_status !== 'paid' ? `/vendor/markets/${a.market_id}/book` : `/vendor/applications/${a.id}`}>
                <DateStamp date={a.market_date} />
                <div className="t"><b>{a.market_name}</b><span>{a.city} · {fmtDate(a.market_date)} · {a.business || 'No business yet'}{a.booth ? ' · booth ' + a.booth : ''}</span></div>
                <div className="r"><StatusPill status={a.status} /><StatusPill status={a.payment_status || 'unpaid'} /></div>
              </Link>
            ))}
          </div>
        ) : <p className="muted" style={{ margin: 0 }}>{rows.length ? 'Nothing in this list.' : 'You have no applications yet.'} {!rows.length && <Link href="/vendor/markets">Find a market</Link>}</p>}
      </Card>
    </div>
  );
}
