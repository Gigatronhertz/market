'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { fmtDate } from '../lib/format';
import Select from '@/components/Select';

// Vendor list for one market (WEB-19): search by name, filter by category. Browse only, no export.
export default function VendorList({ market, marketId, initial = [] }) {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [vendors, setVendors] = useState(initial);
  const categories = [...new Set(initial.map((v) => v.category_label || v.category).filter(Boolean))].sort();

  useEffect(() => {
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (category) qs.set('category', category);
    const t = setTimeout(() => {
      api('/directory/markets/' + marketId + '/vendors' + (qs.toString() ? '?' + qs.toString() : '')).then(setVendors).catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [q, category, marketId]);

  return (
    <section className="section-tight">
      <div className="section-head">
        <p><Link href="/directory">Directory</Link> / {market ? market.city : ''}</p>
        <h1>{market ? market.name : 'Vendors'}</h1>
        <p>{market ? fmtDate(market.date) + ' · ' + (market.venue || '') : ''}</p>
      </div>
      <div className="field-row" style={{ marginBottom: 18 }}>
        <input aria-label="Search vendors" placeholder="Search by business name" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Business</th><th>Category</th><th>Booth</th></tr></thead>
          <tbody>
            {vendors.length === 0 && <tr><td colSpan={3} className="muted">No vendors match.</td></tr>}
            {vendors.map((v) => (
              <tr key={v.business_id}>
                <td><Link href={'/directory/vendor/' + v.business_id}>{v.name}</Link></td>
                <td>{v.category_label || v.category}</td>
                <td>{v.booth_number || '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
