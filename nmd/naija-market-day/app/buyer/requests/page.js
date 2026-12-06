'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { fmtDateTime } from '@/lib/format';
import { badge } from '@/components/Badge';

// Requests sent to vendors (BUY-11): vendor, items, date and whether the vendor has replied. Each row opens its chat.
export default function BuyerRequests() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api('/buyer/requests').then(setRows).catch(() => setRows([])); }, []);
  return (
    <>
      <div className="pagehead"><div><h1>My requests</h1><p>Items you asked vendors about. Open a request to see the chat.</p></div></div>
      {!rows ? <p className="muted">Loading...</p> : rows.length ? (
        <section className="card"><div className="table-wrap"><table>
          <thead><tr><th>Vendor</th><th>Items</th><th>Sent</th><th>Status</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}>
              <td><Link href={`/buyer/messages/${r.id}`}>{r.business_name}</Link></td>
              <td style={{ whiteSpace: 'pre-wrap' }}>{r.items || r.last_message}</td>
              <td>{fmtDateTime(r.requested_at)}</td>
              <td>{badge(r.status)}</td>
            </tr>))}
          </tbody></table></div></section>
      ) : <div className="card empty-state">No requests yet. Add items to your cart and proceed with a vendor.</div>}
    </>
  );
}
