'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { SITE_IMAGE_SLOTS } from '@/lib/site-images';
import { Section, useData, useRun, inputStyle, readImage } from './ui';
import { useToast } from '../Toast';

// Site content > Site pictures: change the pictures on the public site (hero, upcoming market cards,
// homepage bands, About and News pages). A place with nothing uploaded shows the design's photo.
export default function SitePictures() {
  const list = useData('/admin/site-images');
  const rows = Array.isArray(list.data) ? list.data : [];
  return (
    <>
      <p className="muted" style={{ marginTop: 0, fontSize: 14, maxWidth: 760 }}>
        Upload your own pictures for each place on the site. Large photos are shrunk before upload so the site stays fast.
        Until you upload one, the place shows the design&apos;s photo. Each upcoming market&apos;s own picture is its flyer, set in Markets.
        Past market photos are in the Past market gallery tab, and blog pictures in the Blog tab.
      </p>
      {list.error && <div className="card" style={{ marginBottom: 16 }}><p className="muted" style={{ margin: 0 }}>Could not load the site pictures: {list.error}</p></div>}
      {SITE_IMAGE_SLOTS.map((slot) => (
        <Slot key={slot.key} slot={slot} items={rows.filter((r) => r.slot === slot.key)} reload={list.reload} />
      ))}
    </>
  );
}

function Slot({ slot, items, reload }) {
  const run = useRun(reload);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const single = slot.max === 1;
  const full = !single && items.length >= slot.max;

  async function upload(files) {
    const picked = Array.from(files || []).slice(0, single ? 1 : slot.max - items.length);
    if (!picked.length) return;
    setBusy(true);
    try {
      for (const f of picked) {
        const image_url = await readImage(f);
        await api('/admin/site-images', { method: 'POST', body: { slot: slot.key, image_url } });
      }
      toast(picked.length > 1 ? `${picked.length} pictures added.` : single && items.length ? 'Picture replaced.' : 'Picture added.');
      reload();
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  }

  async function replace(item, file) {
    if (!file) return;
    try {
      const image_url = await readImage(file);
      await run(() => api(`/admin/site-images/${item.id}`, { method: 'PUT', body: { image_url } }), 'Picture replaced.');
    } catch (e) {
      toast(e.message, true);
    }
  }

  return (
    <Section
      title={slot.label}
      actions={
        <label className={'btn small-btn ' + (full || busy ? 'ghost' : 'btn-ink')} style={{ cursor: full || busy ? 'not-allowed' : 'pointer', opacity: full ? 0.6 : 1 }}>
          {busy ? 'Uploading...' : single ? (items.length ? 'Replace picture' : 'Upload picture') : 'Add pictures'}
          <input type="file" accept="image/*" multiple={!single} disabled={full || busy} style={{ display: 'none' }}
            onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
        </label>
      }
    >
      <p className="muted" style={{ margin: '0 0 14px', fontSize: 13 }}>
        {slot.where}{!single && ` Up to ${slot.max} pictures, shown in this order.`}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
        {items.length === 0 && slot.defaults.map((url, i) => (
          <figure key={url + i} style={{ margin: 0 }}>
            <img src={url} alt="" loading="lazy" style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--line)', opacity: 0.85 }} />
            <figcaption className="muted" style={{ fontSize: 12, marginTop: 6 }}>Design photo (built in)</figcaption>
          </figure>
        ))}
        {items.map((item, i) => (
          <figure key={item.id} style={{ margin: 0, display: 'grid', gap: 6 }}>
            <img src={item.url} alt={item.alt || ''} style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--line)' }} />
            <input aria-label="Description for screen readers" placeholder="Short description (optional)" defaultValue={item.alt} style={{ ...inputStyle, padding: '6px 10px', fontSize: 13 }}
              onBlur={(e) => { if (e.target.value !== item.alt) run(() => api(`/admin/site-images/${item.id}`, { method: 'PUT', body: { alt: e.target.value } }), 'Description saved.'); }} />
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <label className="btn ghost small-btn" style={{ cursor: 'pointer' }}>
                Replace
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { replace(item, e.target.files[0]); e.target.value = ''; }} />
              </label>
              {!single && i > 0 && <button type="button" className="btn ghost small-btn" aria-label="Move earlier" onClick={() => run(() => api(`/admin/site-images/${item.id}`, { method: 'PUT', body: { move: 'up' } }))}>&larr;</button>}
              {!single && i < items.length - 1 && <button type="button" className="btn ghost small-btn" aria-label="Move later" onClick={() => run(() => api(`/admin/site-images/${item.id}`, { method: 'PUT', body: { move: 'down' } }))}>&rarr;</button>}
              <button type="button" className="btn ghost small-btn"
                onClick={() => { if (window.confirm(items.length === 1 ? 'Remove this picture? The design photo will show again.' : 'Remove this picture?')) run(() => api(`/admin/site-images/${item.id}`, { method: 'DELETE' }), 'Picture removed.'); }}>
                Remove
              </button>
            </span>
          </figure>
        ))}
      </div>
    </Section>
  );
}
