'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, Stat, useData, useRun, fmtDate, money, inputStyle } from '@/components/admin/ui';

// Marketplace: subscriptions, plans, and listings (ADM-41 to ADM-44). Access turns on and off automatically with the subscription.
export default function MarketplacePage() {
  const subs = useData('/admin/subscriptions');
  const plans = useData('/admin/plans');
  const listings = useData('/admin/listings');
  const reloadAll = () => { subs.reload(); plans.reload(); listings.reload(); };
  const run = useRun(reloadAll);
  const [edit, setEdit] = useState({});
  const data = subs.data || [];

  return (
    <>
      <PageHead title="Marketplace" text="Who is subscribed and their status. Listings open and close automatically with the subscription." />
      <div className="kpi" style={{ marginBottom: 16 }}>
        <Stat label="Active" value={data.filter((s) => s.status === 'active').length} />
        <Stat label="Free period" value={data.filter((s) => s.status === 'trial').length} />
        <Stat label="Lapsed" value={data.filter((s) => s.status === 'lapsed' || s.status === 'cancelled').length} />
        <Stat label="Listings" value={(listings.data || []).length} />
      </div>

      <Section title="Subscriptions">
        <Table
          cols={[
            { key: 'business', label: 'Business' },
            { key: 'vendor_email', label: 'Vendor' },
            { key: 'plan_code', label: 'Plan', render: (s) => (s.plan_code === 'annual' ? 'Annual' : 'Monthly') },
            { key: 'status', label: 'Status', render: (s) => <Status value={s.status} /> },
            { key: 'renews_at', label: 'Renewal', render: (s) => fmtDate(s.renews_at) },
          ]}
          rows={data}
          empty="No subscriptions yet."
        />
      </Section>

      <Section title="Plans" actions={null}>
        <p className="muted" style={{ marginTop: 0, fontSize: 13 }}>Changing a price here changes what new subscribers see.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {(plans.data || []).map((p) => {
            const price = edit[p.code]?.price ?? (p.price_cents / 100).toFixed(2);
            const free = edit[p.code]?.free_days ?? p.free_days;
            return (
              <div key={p.code} className="card" style={{ padding: 18, display: 'grid', gap: 12 }}>
                <strong>{p.name}</strong>
                <Field label="Price (CAD)"><input style={inputStyle} value={price} onChange={(e) => setEdit({ ...edit, [p.code]: { price: e.target.value, free_days: free } })} /></Field>
                <Field label="Free starting period (days)"><input type="number" min="0" style={inputStyle} value={free} onChange={(e) => setEdit({ ...edit, [p.code]: { price, free_days: e.target.value } })} /></Field>
                <button className="btn ghost small-btn" type="button" onClick={() => run(() => api('/admin/plans/' + p.code, { method: 'PUT', body: { price, free_days: free } }), p.name + ' plan saved.')}>Save plan</button>
                <span className="muted" style={{ fontSize: 13 }}>Currently {money(p.price_cents)} · {p.free_days} free days</span>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Listings">
        <Table
          cols={[
            { key: 'name', label: 'Listing' },
            { key: 'vendor', label: 'Vendor' },
            { key: 'price_cents', label: 'Price', render: (l) => money(l.price_cents) },
            { key: 'views', label: 'Views' },
            { key: 'hidden', label: 'Status', render: (l) => <Status value={l.hidden ? 'hidden' : 'published'} label={l.hidden ? 'Hidden' : 'Visible'} /> },
            { key: 'toggle', label: '', render: (l) => (
              <button className="btn ghost small-btn" type="button" onClick={() => {
                if (l.hidden) run(() => api(`/admin/listings/${l.id}/hide`, { method: 'POST', body: { hidden: false } }), 'Listing is visible again.');
                else {
                  const reason = window.prompt('Why hide this listing? The vendor is told.', '');
                  if (reason !== null) run(() => api(`/admin/listings/${l.id}/hide`, { method: 'POST', body: { hidden: true, reason } }), 'Listing hidden and the vendor has been told.');
                }
              }}>{l.hidden ? 'Show' : 'Hide'}</button>) },
          ]}
          rows={listings.data || []}
          empty="No listings yet."
        />
      </Section>
    </>
  );
}
