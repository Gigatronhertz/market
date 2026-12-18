'use client';
import Link from 'next/link';
import { use, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, inputStyle, useData, useRun, fmtDate, money } from '@/components/admin/ui';
import MarketForm, { ImageField } from '@/components/admin/MarketForm';
import Select from '@/components/Select';

// One market: details, publish and close, flyer and floor plan, booths (ADM-07 to ADM-15).
export default function MarketDetail({ params }) {
  const { id } = use(params);
  const market = useData('/admin/markets/' + id);
  const run = useRun(market.reload);
  const [busy, setBusy] = useState(false);
  const [range, setRange] = useState({ from: '', to: '', prefix: '', tier: 'Standard', type: 'standard', price: '120' });
  const [prices, setPrices] = useState({});

  if (market.error) return <p role="alert">{market.error}</p>;
  if (!market.data) return <p className="muted">Loading the market...</p>;
  const m = market.data;
  const status = m.effective_status || m.status;

  const save = async (values) => {
    setBusy(true);
    await run(() => api('/admin/markets/' + id, { method: 'PUT', body: values }), 'Market saved.');
    setBusy(false);
  };
  const publish = () => run(() => api(`/admin/markets/${id}/${m.status === 'published' ? 'unpublish' : 'publish'}`, { method: 'POST' }),
    m.status === 'published' ? 'Market moved back to draft. The public cannot see it.' : 'Market published. It is now visible and open for applications.');
  const close = () => { if (window.confirm('Close this market? New applications and guest registrations stop.')) run(() => api(`/admin/markets/${id}/close`, { method: 'POST' }), 'Market closed.'); };

  return (
    <>
      <PageHead title={m.name}
        text={`${m.city} · ${fmtDate(m.date)} · ${m.venue || 'Venue not set'}`}
        actions={<>
          <Status value={status} />
          {m.status !== 'closed' && <button className="btn ghost" type="button" onClick={publish}>{m.status === 'published' ? 'Unpublish' : 'Publish'}</button>}
          {m.status === 'published' && <button className="btn danger" type="button" onClick={close}>Close market</button>}
          <Link className="btn ghost" href={'/admin/guests?market=' + id}>Guests</Link>
          <Link className="btn ghost" href={'/admin/reports?market=' + id}>Report</Link>
          <Link className="btn ghost" href={'/admin/directory?market=' + id}>Directory</Link>
        </>} />

      <Section title="Details"><MarketForm initial={m} onSave={save} busy={busy} /></Section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
        <Section title="Flyer">
          <ImageField label="Market flyer" current={m.flyer_url} hint="Shown on the market card and detail page."
            onFile={(data) => run(() => api('/admin/markets/' + id, { method: 'PUT', body: { flyer_url: data } }), 'Flyer saved.')} />
        </Section>
        <Section title="Floor plan">
          <ImageField label="Numbered floor plan" current={m.floor_plan_url} hint="Upload the numbered plan you made. Vendors see this image during booth selection."
            onFile={(data) => run(() => api(`/admin/markets/${id}/floor-plan`, { method: 'POST', body: { data_url: data } }), 'Floor plan saved.')} />
        </Section>
      </div>

      <Section title={`Booths (${m.booths?.length || 0})`}>
        <form onSubmit={(e) => { e.preventDefault(); run(() => api(`/admin/markets/${id}/booths`, { method: 'POST', body: range }), 'Booths added.'); }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, alignItems: 'end', marginBottom: 18 }}>
          <Field label="From number"><input required type="number" style={inputStyle} value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></Field>
          <Field label="To number"><input required type="number" style={inputStyle} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></Field>
          <Field label="Label prefix"><input style={inputStyle} placeholder="e.g. A" value={range.prefix} onChange={(e) => setRange({ ...range, prefix: e.target.value })} /></Field>
          <Field label="Tier"><input required style={inputStyle} value={range.tier} onChange={(e) => setRange({ ...range, tier: e.target.value })} /></Field>
          <Field label="Type"><Select style={inputStyle} value={range.type} onChange={(e) => setRange({ ...range, type: e.target.value })}><option value="standard">Standard</option><option value="premium">Premium</option><option value="corporate">Corporate</option><option value="food_truck">Food truck</option></Select></Field>
          <Field label="Price (CAD)"><input required style={inputStyle} value={range.price} onChange={(e) => setRange({ ...range, price: e.target.value })} /></Field>
          <div><button className="btn btn-ink" type="submit">Add booth range</button></div>
        </form>
        <Table
          cols={[
            { key: 'number', label: 'Booth' },
            { key: 'tier', label: 'Tier' },
            { key: 'type', label: 'Type' },
            { key: 'price', label: 'Price', render: (b) => (
              <span style={{ display: 'flex', gap: 6 }}>
                <input style={{ ...inputStyle, width: 110, padding: '6px 8px' }} value={prices[b.id] ?? (b.price_cents / 100).toFixed(2)} onChange={(e) => setPrices({ ...prices, [b.id]: e.target.value })} />
                <button className="btn ghost small-btn" type="button" onClick={() => run(() => api('/admin/booths/' + b.id, { method: 'PUT', body: { price: prices[b.id] ?? (b.price_cents / 100).toFixed(2) } }), 'Price saved.')}>Save</button>
              </span>) },
            { key: 'status', label: 'Status', render: (b) => <Status value={b.status} /> },
            { key: 'holder', label: 'Vendor holding it', render: (b) => b.assigned_application_id ? 'Application #' + b.assigned_application_id : (b.held_application_id ? 'Held (paying)' : '') },
            { key: 'reserve', label: 'Reserve', render: (b) => (b.assigned_application_id ? '' : (
              <button className="btn ghost small-btn" type="button" onClick={() => {
                const note = b.reserved ? '' : (window.prompt('Why reserve this booth? (for example, a sponsor)', '') || '');
                run(() => api(`/admin/booths/${b.id}/reserve`, { method: 'POST', body: { reserved: !b.reserved, note } }), b.reserved ? 'Booth released.' : 'Booth reserved.');
              }}>{b.reserved ? 'Release' : 'Reserve'}</button>)) },
          ]}
          rows={m.booths || []}
          empty="No booths yet. Add a number range above."
        />
      </Section>
    </>
  );
}
