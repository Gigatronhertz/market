'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, Stat, useData, useRun, fmtDate, inputStyle, readFile } from '@/components/admin/ui';
import Select from '@/components/Select';

// Banner ads: upload, placement, frequency and dates, with slots per city (ADM-50 to ADM-52).
function statusOf(b) {
  const today = new Date().toISOString().slice(0, 10);
  if (!b.active) return 'hidden';
  if (b.starts_on > today) return 'scheduled';
  if (b.ends_on < today) return 'ended';
  return 'live';
}

const EMPTY = { image_url: '', link: '', advertiser: '', city: '', location: 'home', frequency_seconds: 6, starts_on: '', ends_on: '', active: true };

export default function BannersPage() {
  const list = useData('/admin/banners');
  const settings = useData('/admin/settings');
  const run = useRun(list.reload);
  const [draft, setDraft] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const slots = settings.data?.banner_slots_per_city ?? 6;
  const live = (list.data || []).filter((b) => statusOf(b) === 'live').length;

  const save = async (e) => {
    e.preventDefault();
    const body = { ...draft, active: !!draft.active };
    const ok = await run(() => (editing ? api('/admin/banners/' + editing, { method: 'PUT', body }) : api('/admin/banners', { method: 'POST', body })), editing ? 'Banner saved.' : 'Banner scheduled.');
    if (ok) { setDraft(EMPTY); setEditing(null); }
  };

  return (
    <>
      <PageHead title="Banner ads" text="Upload a banner, choose where and when it shows, and how often it rotates. There is no vendor request form: vendors contact you directly." />
      <div className="kpi" style={{ marginBottom: 16 }}>
        <Stat label="Live now" value={live} />
        <Stat label="Slots per city" value={slots} />
        <Stat label="Banners" value={(list.data || []).length} />
      </div>
      <Section title={editing ? 'Edit banner' : 'New banner'} actions={editing && <button className="btn ghost small-btn" type="button" onClick={() => { setEditing(null); setDraft(EMPTY); }}>Cancel edit</button>}>
        <form onSubmit={save} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <Field label={editing ? 'Replace image (optional)' : 'Image'}>
            <input type="file" accept="image/*" required={!editing} onChange={async (e) => { const f = e.target.files[0]; if (f) setDraft({ ...draft, image_url: await readFile(f) }); }} />
          </Field>
          <Field label="Link"><input style={inputStyle} placeholder="https://..." value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} /></Field>
          <Field label="Advertiser name"><input style={inputStyle} value={draft.advertiser} onChange={(e) => setDraft({ ...draft, advertiser: e.target.value })} /></Field>
          <Field label="City" hint="Banners are placed by city."><input required style={inputStyle} value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} /></Field>
          <Field label="Where it shows">
            <Select style={inputStyle} value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })}><option value="home">Home page</option><option value="blog">Blog</option></Select>
          </Field>
          <Field label="Rotates every (seconds)"><input type="number" min="3" max="120" style={inputStyle} value={draft.frequency_seconds} onChange={(e) => setDraft({ ...draft, frequency_seconds: e.target.value })} /></Field>
          <Field label="Starts"><input required type="date" style={inputStyle} value={draft.starts_on} onChange={(e) => setDraft({ ...draft, starts_on: e.target.value })} /></Field>
          <Field label="Ends"><input required type="date" style={inputStyle} value={draft.ends_on} onChange={(e) => setDraft({ ...draft, ends_on: e.target.value })} /></Field>
          <Field label="Turned on"><Select style={inputStyle} value={draft.active ? '1' : '0'} onChange={(e) => setDraft({ ...draft, active: e.target.value === '1' })}><option value="1">Yes</option><option value="0">No</option></Select></Field>
          <div style={{ alignSelf: 'end' }}><button className="btn btn-ink" type="submit">{editing ? 'Save banner' : 'Add banner'}</button></div>
        </form>
      </Section>
      <Table
        cols={[
          { key: 'image', label: '', render: (b) => <img src={b.image_url} alt="" style={{ width: 96, height: 56, objectFit: 'cover', borderRadius: 8 }} /> },
          { key: 'advertiser', label: 'Advertiser' },
          { key: 'city', label: 'City' },
          { key: 'location', label: 'Shows on' },
          { key: 'frequency_seconds', label: 'Every (s)' },
          { key: 'dates', label: 'Dates', render: (b) => `${fmtDate(b.starts_on)} to ${fmtDate(b.ends_on)}` },
          { key: 'status', label: 'Status', render: (b) => <Status value={statusOf(b)} /> },
          { key: 'edit', label: '', render: (b) => <button className="btn ghost small-btn" type="button" onClick={() => { setEditing(b.id); setDraft({ ...b, active: !!b.active, image_url: '' }); }}>Edit</button> },
        ]}
        rows={list.data || []}
        empty="No banners yet."
      />
    </>
  );
}
