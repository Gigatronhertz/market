'use client';
import { useState } from 'react';
import { Field, inputStyle, readImage } from './ui';

const EMPTY = { name: '', city: '', venue: '', season: '', date: '', start_time: '10:00', end_time: '18:00', description: '', terms: '', guest_capacity: 0, vendor_capacity: 0, app_opens_on: '', app_closes_on: '' };

// Market details used for both creating and editing (ADM-06 to ADM-08, ADM-13).
export default function MarketForm({ initial, onSave, saveLabel = 'Save market', busy }) {
  const [v, setV] = useState({ ...EMPTY, ...(initial || {}) });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(v); }} style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <Field label="Market name"><input required style={inputStyle} value={v.name} onChange={set('name')} /></Field>
        <Field label="City"><input required style={inputStyle} value={v.city} onChange={set('city')} /></Field>
        <Field label="Venue"><input style={inputStyle} value={v.venue} onChange={set('venue')} /></Field>
        <Field label="Season"><input style={inputStyle} value={v.season} onChange={set('season')} placeholder="2027" /></Field>
        <Field label="Date"><input required type="date" style={inputStyle} value={v.date} onChange={set('date')} /></Field>
        <Field label="Start time"><input type="time" style={inputStyle} value={v.start_time} onChange={set('start_time')} /></Field>
        <Field label="End time"><input type="time" style={inputStyle} value={v.end_time} onChange={set('end_time')} /></Field>
        <Field label="Guest capacity" hint="Guest registration stops when this is reached."><input type="number" min="0" style={inputStyle} value={v.guest_capacity} onChange={set('guest_capacity')} /></Field>
        <Field label="Vendor capacity" hint="Booth selection stops when this is reached."><input type="number" min="0" style={inputStyle} value={v.vendor_capacity} onChange={set('vendor_capacity')} /></Field>
        <Field label="Vendor applications open"><input type="date" style={inputStyle} value={v.app_opens_on || ''} onChange={set('app_opens_on')} /></Field>
        <Field label="Vendor applications close"><input type="date" style={inputStyle} value={v.app_closes_on || ''} onChange={set('app_closes_on')} /></Field>
      </div>
      <Field label="Description"><textarea rows={4} style={inputStyle} value={v.description} onChange={set('description')} /></Field>
      <Field label="Event terms" hint="Vendors see these exact terms before paying, including the no-refund policy. Required before publishing."><textarea rows={5} style={inputStyle} value={v.terms} onChange={set('terms')} /></Field>
      <div><button className="btn btn-ink" type="submit" disabled={busy}>{busy ? 'Saving...' : saveLabel}</button></div>
    </form>
  );
}

export function ImageField({ label, current, onFile, accept = 'image/*', hint }) {
  return (
    <Field label={label} hint={hint}>
      {current && <img src={current} alt="" style={{ maxWidth: 260, maxHeight: 160, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--line)' }} />}
      <input type="file" accept={accept} onChange={async (e) => { const f = e.target.files[0]; if (f) { try { onFile(await readImage(f)); } catch (err) { window.alert(err.message); } } e.target.value = ''; }} />
    </Field>
  );
}
