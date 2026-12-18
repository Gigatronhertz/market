'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, MarketSelect, useData, useRun, fmtDate, fmtDateTime, inputStyle, readImage } from '@/components/admin/ui';
import SitePictures from '@/components/admin/SitePictures';
import BlogPosts from '@/components/admin/BlogPosts';
import { useToast } from '@/components/Toast';
import Select from '@/components/Select';

// Site content: site pictures, blog, community events, past-market gallery, resources, sponsors, inquiries and subscribers (ADM-53 to ADM-59).
export default function ContentPage() {
  const [tab, setTab] = useState('pictures');
  const tabs = [['pictures', 'Site pictures'], ['blog', 'Blog'], ['events', 'Community events'], ['gallery', 'Past market gallery'], ['resources', 'Vendor resources'], ['sponsors', 'Sponsors'], ['inquiries', 'Inquiries'], ['subscribers', 'Newsletter subscribers']];
  return (
    <>
      <PageHead title="Site content" text="Everything the public site shows that is not a market. Changes appear on the site straight away." />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {tabs.map(([k, label]) => <button key={k} type="button" className={tab === k ? 'btn btn-ink small-btn' : 'btn ghost small-btn'} onClick={() => setTab(k)}>{label}</button>)}
      </div>
      {tab === 'pictures' && <SitePictures />}
      {tab === 'blog' && <BlogPosts />}
      {tab === 'events' && <Events />}
      {tab === 'gallery' && <Gallery />}
      {tab === 'resources' && <Crud table="resources" title="Vendor resources" label="Resource" cols={[['section', 'Section'], ['city', 'City'], ['title', 'Title'], ['sort_order', 'Order']]}
        fields={[['section', 'Section', 'select:faq,insurance,training,health', true], ['city', 'City', 'text'], ['title', 'Title', 'text', true], ['url', 'Link', 'text'], ['body', 'Text', 'textarea'], ['sort_order', 'Order', 'number']]} />}
      {tab === 'sponsors' && <Crud table="sponsors" title="Sponsors" label="Sponsor" cols={[['name', 'Name'], ['link', 'Link'], ['sort_order', 'Order']]}
        fields={[['name', 'Name', 'text', true], ['link', 'Link', 'text'], ['sort_order', 'Order', 'number'], ['logo_url', 'Logo', 'image']]} />}
      {tab === 'inquiries' && <Inquiries />}
      {tab === 'subscribers' && <Subscribers />}
    </>
  );
}

// Generic list-and-edit screen for content tables that the server saves in one place.
function Crud({ table, title, label, cols, fields }) {
  const list = useData('/admin/content/' + table);
  const run = useRun(list.reload);
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({});
  const [previews, setPreviews] = useState({});
  const blank = () => { setEditing(null); setDraft({}); setPreviews({}); };
  const save = async (e) => {
    e.preventDefault();
    const ok = await run(() => (editing ? api(`/admin/content/${table}/${editing}`, { method: 'PUT', body: draft }) : api(`/admin/content/${table}`, { method: 'POST', body: draft })), editing ? `${label} saved.` : `${label} added.`);
    if (ok) blank();
  };
  return (
    <>
      <Section title={editing ? `Edit ${label.toLowerCase()}` : `New ${label.toLowerCase()}`} actions={editing && <button className="btn ghost small-btn" type="button" onClick={blank}>Cancel</button>}>
        <form onSubmit={save} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          {fields.map(([key, labelText, kind, required]) => {
            const value = draft[key] ?? '';
            const pick = async (e) => {
              const f = e.target.files[0];
              e.target.value = '';
              if (!f) return;
              try { const url = await readImage(f); setDraft({ ...draft, [key]: url }); setPreviews({ ...previews, [key]: url }); } catch (err) { toast(err.message, true); }
            };
            const shown = previews[key];
            if (kind === 'image') return (
              <Field key={key} label={labelText} hint={editing ? 'Leave empty to keep the current picture.' : undefined}>
                {shown && <img src={shown} alt="" style={{ maxWidth: 200, maxHeight: 120, objectFit: 'cover', borderRadius: 8 }} />}
                <input type="file" accept="image/*" onChange={pick} />
              </Field>
            );
            // A photo upload, or a link (for videos and photos hosted elsewhere).
            if (kind === 'imagelink') return (
              <Field key={key} label={labelText} hint="Upload a photo, or paste a link for a video or a photo hosted elsewhere.">
                {shown && /^(data:image|\/api\/|https?:)/.test(shown) && draft.kind !== 'video' && <img src={shown} alt="" style={{ maxWidth: 200, maxHeight: 120, objectFit: 'cover', borderRadius: 8 }} />}
                <input type="file" accept="image/*" onChange={pick} />
                <input required={required && !value} type="text" placeholder="https://..." style={inputStyle} value={String(value).startsWith('data:') || String(value).startsWith('/api/') ? '' : value}
                  onChange={(e) => { setDraft({ ...draft, [key]: e.target.value }); setPreviews({ ...previews, [key]: e.target.value }); }} />
              </Field>
            );
            if (kind === 'textarea') return <Field key={key} label={labelText}><textarea rows={4} required={required} style={inputStyle} value={value} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} /></Field>;
            if (kind.startsWith('select:')) return (
              <Field key={key} label={labelText}><Select style={inputStyle} value={value} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}>
                {kind.slice(7).split(',').map((o) => <option key={o} value={o}>{o}</option>)}
              </Select></Field>
            );
            return <Field key={key} label={labelText}><input required={required} type={kind} style={inputStyle} value={value} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} /></Field>;
          })}
          <div style={{ alignSelf: 'end' }}><button className="btn btn-ink" type="submit">{editing ? 'Save' : 'Add'}</button></div>
        </form>
      </Section>
      <Table
        cols={[
          ...cols.map(([key, labelText, render]) => ({ key, label: labelText, render: render || ((r) => String(r[key] ?? '')) })),
          { key: 'actions', label: '', render: (r) => (
            <span style={{ display: 'flex', gap: 6 }}>
              <button className="btn ghost small-btn" type="button" onClick={() => { const { image_url, logo_url, ...rest } = r; setEditing(r.id); setDraft(rest); setPreviews({ image_url, logo_url, url: r.url }); }}>Edit</button>
              <button className="btn ghost small-btn" type="button" onClick={() => { if (window.confirm('Delete this?')) run(() => api(`/admin/content/${table}/${r.id}`, { method: 'DELETE' }), `${label} deleted.`); }}>Delete</button>
            </span>) },
        ]}
        rows={list.data || []}
        empty={`No ${title.toLowerCase()} yet.`}
      />
    </>
  );
}

function Events() {
  const list = useData('/admin/events');
  const run = useRun(list.reload);
  const [v, setV] = useState({ title: '', event_date: '', place: '', description: '', link: '' });
  return (
    <>
      <Section title="Add an event">
        <form onSubmit={(e) => { e.preventDefault(); run(() => api('/admin/events', { method: 'POST', body: v }), 'Event published.').then(() => setV({ title: '', event_date: '', place: '', description: '', link: '' })); }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Field label="Title"><input required style={inputStyle} value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} /></Field>
          <Field label="Date"><input required type="date" style={inputStyle} value={v.event_date} onChange={(e) => setV({ ...v, event_date: e.target.value })} /></Field>
          <Field label="Place"><input style={inputStyle} value={v.place} onChange={(e) => setV({ ...v, place: e.target.value })} /></Field>
          <Field label="Link (optional)"><input style={inputStyle} value={v.link} onChange={(e) => setV({ ...v, link: e.target.value })} /></Field>
          <Field label="Description"><textarea rows={2} style={inputStyle} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} /></Field>
          <div style={{ alignSelf: 'end' }}><button className="btn btn-ink" type="submit">Publish event</button></div>
        </form>
      </Section>
      <Section title="Community events">
        <p className="muted" style={{ marginTop: 0, fontSize: 13 }}>Submitted events wait here until you approve them. Only approved events appear on the Events page.</p>
        <Table
          cols={[
            { key: 'title', label: 'Event' },
            { key: 'event_date', label: 'Date', render: (e) => fmtDate(e.event_date) },
            { key: 'place', label: 'Place' },
            { key: 'submitter_email', label: 'Submitted by', render: (e) => e.submitter_email || 'Admin' },
            { key: 'status', label: 'Status', render: (e) => <Status value={e.status === 'approved' ? 'active' : e.status === 'rejected' ? 'hidden' : 'pending'} label={e.status} /> },
            { key: 'decide', label: '', render: (e) => (
              <span style={{ display: 'flex', gap: 6 }}>
                {e.status !== 'approved' && <button className="btn ghost small-btn" type="button" onClick={() => run(() => api(`/admin/events/${e.id}/decide`, { method: 'POST', body: { decision: 'approve' } }), 'Event approved.')}>Approve</button>}
                {e.status !== 'rejected' && <button className="btn ghost small-btn" type="button" onClick={() => run(() => api(`/admin/events/${e.id}/decide`, { method: 'POST', body: { decision: 'reject' } }), 'Event rejected.')}>Reject</button>}
              </span>) },
          ]}
          rows={list.data || []}
          empty="No community events yet."
        />
      </Section>
    </>
  );
}

function Gallery() {
  const markets = useData('/admin/markets');
  return (
    <Crud table="gallery" title="Past market gallery" label="Gallery item"
      cols={[['url', 'Picture', (r) => (r.kind !== 'video' && r.url ? <img src={r.url} alt="" style={{ width: 72, height: 48, objectFit: 'cover', borderRadius: 6, display: 'block' }} /> : 'Video link')], ['title', 'Title'], ['kind', 'Type'], ['market_id', 'Market', (r) => (markets.data || []).find((m) => m.id === r.market_id)?.name || r.market_id]]}
      fields={[['market_id', 'Market', 'select:' + ((markets.data || []).map((m) => m.id).join(',') || '0'), true], ['kind', 'Type', 'select:photo,flyer,video', true], ['title', 'Title', 'text'], ['url', 'Photo or video', 'imagelink', true]]} />
  );
}

function Inquiries() {
  const list = useData('/admin/inquiries');
  const run = useRun(list.reload);
  const [reply, setReply] = useState({});
  return (
    <Section title="Contact inquiries">
      <Table
        cols={[
          { key: 'created_at', label: 'Date', render: (r) => fmtDateTime(r.created_at) },
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'topic', label: 'Topic' },
          { key: 'message', label: 'Message' },
          { key: 'status', label: 'Status', render: (r) => <Status value={r.status} /> },
          { key: 'reply', label: 'Reply', render: (r) => (
            <span style={{ display: 'grid', gap: 6, minWidth: 240 }}>
              <textarea rows={2} style={inputStyle} value={reply[r.id] || ''} onChange={(e) => setReply({ ...reply, [r.id]: e.target.value })} />
              <span style={{ display: 'flex', gap: 6 }}>
                <button className="btn ghost small-btn" type="button" disabled={!reply[r.id]} onClick={() => run(() => api(`/admin/inquiries/${r.id}/reply`, { method: 'POST', body: { body: reply[r.id] } }), 'Reply sent and marked handled.').then(() => setReply({ ...reply, [r.id]: '' }))}>Send reply</button>
                {r.status !== 'handled' && <button className="btn ghost small-btn" type="button" onClick={() => run(() => api(`/admin/inquiries/${r.id}/handle`, { method: 'POST' }), 'Marked handled.')}>Mark handled</button>}
              </span>
            </span>) },
        ]}
        rows={list.data || []}
        empty="No messages from the contact form yet."
      />
    </Section>
  );
}

function Subscribers() {
  const list = useData('/admin/subscribers');
  const run = useRun(list.reload);
  const active = (list.data || []).filter((s) => !s.unsubscribed_at);
  return (
    <Section title={`Newsletter subscribers (${active.length} active)`} actions={<a className="btn ghost small-btn" href="/api/admin/subscribers.csv">Download list</a>}>
      <Table
        cols={[
          { key: 'email', label: 'Email' },
          { key: 'consent_at', label: 'Signed up', render: (s) => fmtDate(s.consent_at) },
          { key: 'status', label: 'Status', render: (s) => <Status value={s.unsubscribed_at ? 'removed' : 'active'} label={s.unsubscribed_at ? 'Unsubscribed' : 'Active'} /> },
          { key: 'remove', label: '', render: (s) => <button className="btn ghost small-btn" type="button" onClick={() => { if (window.confirm('Remove this subscriber?')) run(() => api('/admin/subscribers/' + s.id, { method: 'DELETE' }), 'Subscriber removed.'); }}>Remove</button> },
        ]}
        rows={list.data || []}
        empty="No subscribers yet."
      />
    </Section>
  );
}
