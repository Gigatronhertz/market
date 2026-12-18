'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, MarketSelect, useData, useRun, money, inputStyle } from '@/components/admin/ui';
import Select from '@/components/Select';

// Booth overview and waitlist for a market (ADM-24, ADM-26). Offer a released booth to the next waitlisted vendor.
function Booths() {
  const params = useSearchParams();
  const [market, setMarket] = useState(params.get('market') || '');
  const [offer, setOffer] = useState({});
  const markets = useData('/admin/markets');
  const booths = useData(market ? '/admin/booths?market_id=' + market : null);
  const waitlist = useData(market ? '/admin/waitlist?market_id=' + market : null);
  const run = useRun(() => { booths.reload(); waitlist.reload(); });
  const available = (booths.data || []).filter((b) => b.available);
  const counts = (booths.data || []).reduce((acc, b) => ({ ...acc, [b.status]: (acc[b.status] || 0) + 1 }), {});

  return (
    <>
      <PageHead title="Booths and waitlist" text="Which booths are free, who holds each one, and who is waiting for an opening." />
      <div style={{ marginBottom: 16 }}><MarketSelect value={market} onChange={setMarket} markets={markets.data} /></div>
      {!market ? <p className="muted">Choose a market to see its booths.</p> : (
        <>
          <p className="muted" style={{ margin: '0 0 12px' }}>
            {Object.entries(counts).map(([k, n]) => `${n} ${k.replace(/_/g, ' ')}`).join(' · ') || 'No booths yet.'}
          </p>
          <Section title="Booth overview">
            <Table
              cols={[
                { key: 'number', label: 'Booth' },
                { key: 'tier', label: 'Tier' },
                { key: 'type', label: 'Type' },
                { key: 'price_cents', label: 'Price', render: (b) => money(b.price_cents) },
                { key: 'status', label: 'Status', render: (b) => <Status value={b.status} /> },
                { key: 'holder', label: 'Vendor holding it', render: (b) => (b.assigned_application_id ? `Application #${b.assigned_application_id}` : (b.held_application_id ? `Held by application #${b.held_application_id}` : '')) },
              ]}
              rows={booths.data || []}
              empty="No booths yet. Add them on the market page."
            />
          </Section>
          <Section title="Waitlist" actions={null}>
            <Table
              cols={[
                { key: 'business_name', label: 'Vendor', render: (w) => w.business_name || w.owner_email },
                { key: 'market_name', label: 'Market' },
                { key: 'tier', label: 'Tier wanted' },
                { key: 'created_at', label: 'Joined', render: (w) => new Date(w.created_at).toLocaleDateString('en-CA') },
                { key: 'status', label: 'Status', render: (w) => <Status value={w.status} /> },
                { key: 'offer', label: 'Offer a booth', render: (w) => (
                  <span style={{ display: 'flex', gap: 6 }}>
                    <Select style={{ ...inputStyle, width: 'auto', padding: '6px 8px' }} value={offer[w.id] || ''} onChange={(e) => setOffer({ ...offer, [w.id]: e.target.value })}>
                      <option value="">Choose</option>
                      {available.map((b) => <option key={b.id} value={b.id}>{b.number} · {b.tier}</option>)}
                    </Select>
                    <button className="btn ghost small-btn" type="button" disabled={!offer[w.id]} onClick={() => run(() => api(`/admin/waitlist/${w.id}/offer`, { method: 'POST', body: { booth_id: offer[w.id] } }), 'Offer sent. The vendor has been notified and can complete payment.')}>Offer</button>
                  </span>) },
              ]}
              rows={waitlist.data || []}
              empty="Nobody is waiting for a booth in this market."
            />
          </Section>
        </>
      )}
    </>
  );
}

export default function BoothsPage() {
  return <Suspense fallback={null}><Booths /></Suspense>;
}
