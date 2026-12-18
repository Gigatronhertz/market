'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { money } from '../../lib/format';
import { useToast } from '../Toast';
import { Hello, Kpi, Card, Pill, Trouble } from '../dash/Dash';

export default function ProductList() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/vendor/listings').then((r) => { setRows(r); setError(''); }).catch((e) => { setError(e.message); setRows((old) => old || []); });
  useEffect(() => { load(); }, []);
  async function remove(id, name) {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await api('/vendor/listings/' + id, { method: 'DELETE' }); toast('Deleted'); load(); } catch (e) { toast(e.message, true); }
  }
  const live = (rows || []).filter((l) => !l.hidden && l.subscription_active).length;
  const views = (rows || []).reduce((s, l) => s + (l.views || 0), 0);
  return (
    <div className="zk dsx">
      <Hello kicker="Products" title="Your products" sub="Live products appear in Online Stores while the business has a Marketplace subscription.">
        <Link className="btn btn-ink btn-sm" href="/vendor/products/new">Add product</Link>
      </Hello>
      {error && <Trouble message={error} onRetry={load} />}
      {rows && rows.length > 0 && (
        <div className="dsx-kpis">
          <Kpi icon="bag" tone="palm" label="Products" value={rows.length} sub="All businesses" />
          <Kpi icon="check" tone="turmeric" label="Live now" value={live} sub="Showing in Online Stores" href="/vendor/marketplace" />
          <Kpi icon="users" tone="adire" label="Views" value={views} sub="All products" />
        </div>
      )}
      <Card title="All products">
        {!rows ? <p className="muted" style={{ margin: 0 }}>Loading...</p> : rows.length ? (
          <div className="dsx-products">
            {rows.map((l) => (
              <div key={l.id} className="ds-card ds-product">
                <div className="img" style={Array.isArray(l.photos) && l.photos[0] ? { backgroundImage: `url(${JSON.stringify(l.photos[0])})` } : undefined} />
                <div className="b">
                  <span className="n">{l.name}</span>
                  <span className="v">{l.category || 'No category'} · {l.views || 0} views</span>
                  <div className="f">
                    <span className="ds-date" style={{ fontSize: 13 }}>{l.sale_price_cents ? money(l.sale_price_cents) : money(l.price_cents)}</span>
                    <Pill tone={l.hidden ? 'ink' : l.subscription_active ? 'palm' : 'turmeric'}>{l.hidden ? 'Draft' : l.subscription_active ? 'Live' : 'Offline'}</Pill>
                  </div>
                  <button className="btn ghost small-btn" type="button" onClick={() => remove(l.id, l.name)} style={{ marginTop: 8 }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        ) : <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}><p className="muted" style={{ margin: 0 }}>No products yet.</p><Link className="btn btn-ink btn-sm" href="/vendor/products/new">Add your first product</Link></div>}
      </Card>
    </div>
  );
}
