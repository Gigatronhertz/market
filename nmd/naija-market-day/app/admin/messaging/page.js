'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, MarketSelect, useData, useRun, fmtDateTime, inputStyle } from '@/components/admin/ui';
import Select from '@/components/Select';

// Messaging: templates for guests and vendors, bulk email to a group, outbox, and reminders (ADM-45 to ADM-49).
export default function MessagingPage() {
  const [tab, setTab] = useState('templates');
  const tabs = [['templates', 'Templates'], ['bulk', 'Bulk email'], ['outbox', 'Outbox'], ['reminders', 'Reminders']];
  return (
    <>
      <PageHead title="Messaging" text="Edit what guests and vendors receive, send a message to a group, and check what has gone out." />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {tabs.map(([k, label]) => <button key={k} type="button" className={tab === k ? 'btn btn-ink small-btn' : 'btn ghost small-btn'} onClick={() => setTab(k)}>{label}</button>)}
      </div>
      {tab === 'templates' && <Templates />}
      {tab === 'bulk' && <Bulk />}
      {tab === 'outbox' && <Outbox />}
      {tab === 'reminders' && <Reminders />}
    </>
  );
}

function Templates() {
  const list = useData('/admin/messaging/templates');
  const markets = useData('/admin/markets');
  const [key, setKey] = useState('');
  const [draft, setDraft] = useState(null);
  const [market, setMarket] = useState('');
  const [preview, setPreview] = useState(null);
  const run = useRun(list.reload);
  const selected = (list.data || []).find((t) => t.key === key);
  useEffect(() => { if (selected) setDraft({ ...selected }); }, [key, selected?.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps

  const groups = {};
  (list.data || []).forEach((t) => { (groups[t.audience] ||= []).push(t); });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 280px) 1fr', gap: 20, alignItems: 'start' }}>
      <div className="card" style={{ padding: 12, maxHeight: 640, overflow: 'auto' }}>
        {Object.entries(groups).map(([aud, items]) => (
          <div key={aud} style={{ marginBottom: 10 }}>
            <div className="sect" style={{ margin: '6px 8px', textTransform: 'capitalize' }}>{aud}</div>
            {items.map((t) => (
              <button key={t.key} type="button" onClick={() => { setKey(t.key); setPreview(null); }}
                className={key === t.key ? 'btn btn-ink small-btn block' : 'btn ghost small-btn block'} style={{ justifyContent: 'flex-start', marginBottom: 4 }}>
                {t.name}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div>
        {!draft ? <p className="muted">Choose a message to edit. Variables such as {'{{first_name}}'} and {'{{market_name}}'} fill in automatically.</p> : (
          <Section title={draft.name} actions={<Status value={draft.active ? 'active' : 'hidden'} label={draft.active ? 'On' : 'Off'} />}>
            <form onSubmit={(e) => { e.preventDefault(); run(() => api('/admin/messaging/templates/' + draft.key, { method: 'PUT', body: draft }), 'Message saved.'); }} style={{ display: 'grid', gap: 14 }}>
              <Field label="Subject"><input style={inputStyle} value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} /></Field>
              <Field label="Message"><textarea rows={9} style={inputStyle} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></Field>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                <Field label="When it sends">
                  <Select style={inputStyle} value={draft.trigger_type} onChange={(e) => setDraft({ ...draft, trigger_type: e.target.value })}>
                    <option value="action">On an action</option><option value="before_market">Before the market</option><option value="after_market">After the market</option><option value="manual">Manually</option>
                  </Select>
                </Field>
                <Field label="Days before or after"><input type="number" style={inputStyle} value={draft.offset_days} onChange={(e) => setDraft({ ...draft, offset_days: e.target.value })} /></Field>
                <Field label="Turned on"><Select style={inputStyle} value={draft.active ? '1' : '0'} onChange={(e) => setDraft({ ...draft, active: e.target.value === '1' ? 1 : 0 })}><option value="1">Yes</option><option value="0">No</option></Select></Field>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-ink" type="submit">Save message</button>
                <button className="btn ghost" type="button" onClick={async () => {
                  const r = await api(`/admin/messaging/templates/${draft.key}/preview?market_id=${market}`).catch((e) => ({ error: e.message }));
                  setPreview(r);
                }}>Preview</button>
                <button className="btn ghost" type="button" onClick={() => run(() => api('/admin/messaging/test', { method: 'POST', body: { key: draft.key } }), 'Test sent to your admin email.')}>Send a test to me</button>
              </div>
              <Field label="Preview with a market (optional)">
                <MarketSelect value={market} onChange={setMarket} markets={markets.data} allowAll />
              </Field>
            </form>
            {preview && (
              <div className="card" style={{ marginTop: 16, background: '#FAFBFA' }}>
                {preview.error ? <p role="alert">{preview.error}</p> : <>
                  <p style={{ margin: '0 0 8px', fontWeight: 700 }}>{preview.subject}</p>
                  <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{preview.body}</pre>
                </>}
              </div>
            )}
          </Section>
        )}
      </div>
    </div>
  );
}

function Bulk() {
  const markets = useData('/admin/markets');
  const [v, setV] = useState({ group: 'vendors', market_id: '', subject: '', message: '' });
  const [preview, setPreview] = useState(null);
  const run = useRun(null);
  const needsMarket = v.group !== 'subscribers';
  const body = { ...v, market_id: needsMarket ? v.market_id : undefined };

  return (
    <Section title="Send an email to a group">
      <p className="muted" style={{ marginTop: 0 }}>Preview first. A test reaches only the group you choose: guests never receive vendor emails, and vendors never receive guest emails.</p>
      <div style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Field label="Who gets it">
            <Select style={inputStyle} value={v.group} onChange={(e) => { setV({ ...v, group: e.target.value }); setPreview(null); }}>
              <option value="vendors">Vendors of a market</option>
              <option value="guests">Guests of a market</option>
              <option value="no_shows">No-show vendors of a market</option>
              <option value="subscribers">Newsletter subscribers</option>
            </Select>
          </Field>
          {needsMarket && <Field label="Market"><MarketSelect value={v.market_id} onChange={(x) => { setV({ ...v, market_id: x }); setPreview(null); }} markets={markets.data} /></Field>}
        </div>
        <Field label="Subject"><input style={inputStyle} value={v.subject} onChange={(e) => setV({ ...v, subject: e.target.value })} /></Field>
        <Field label="Message"><textarea rows={7} style={inputStyle} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} /></Field>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn ghost" type="button" disabled={!v.subject || !v.message} onClick={() => run(async () => setPreview(await api('/admin/messaging/bulk/preview', { method: 'POST', body })))}>Preview</button>
          <button className="btn btn-ink" type="button" disabled={!preview || !preview.recipients} onClick={() => {
            if (window.confirm(`Send this to ${preview.recipients} people?`)) run(() => api('/admin/messaging/bulk/send', { method: 'POST', body: { ...body, channel: 'email' } }), 'Email queued for the group.').then(() => setPreview(null));
          }}>Send to the group</button>
        </div>
        {preview && (
          <div className="card" style={{ background: '#FAFBFA' }}>
            <p style={{ margin: '0 0 6px' }}><strong>{preview.recipients}</strong> recipients{preview.sample_recipients.length ? ' · for example ' + preview.sample_recipients.join(', ') : ''}</p>
            <p style={{ margin: '0 0 6px', fontWeight: 700 }}>{preview.subject}</p>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{preview.body}</pre>
          </div>
        )}
      </div>
    </Section>
  );
}

function Outbox() {
  const rows = useData('/admin/outbox');
  return (
    <Section title="Outbox" actions={null}>
      <Table
        cols={[
          { key: 'created_at', label: 'When', render: (r) => fmtDateTime(r.created_at) },
          { key: 'to_address', label: 'To' },
          { key: 'subject', label: 'Subject' },
          { key: 'channel', label: 'Channel' },
          { key: 'status', label: 'Status', render: (r) => <Status value={r.status === 'sent' ? 'succeeded' : r.status} label={r.status} /> },
        ]}
        rows={rows.data || []}
        empty="Nothing has been sent yet."
      />
    </Section>
  );
}

function Reminders() {
  const run = useRun(null);
  return (
    <Section title="Automatic reminders">
      <p style={{ marginTop: 0 }}>Reminders for unfinished applications and before each market go out automatically. The timing is set under Settings. They stop once an application is complete or the market has passed.</p>
      <button className="btn ghost" type="button" onClick={() => run(() => api('/admin/scheduler/run', { method: 'POST' }), 'Reminders checked and sent where due.')}>Send due reminders now</button>
    </Section>
  );
}
