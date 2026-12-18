'use client';
import Link from 'next/link';
import { use, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, inputStyle, useData, useRun, fmtDate, fmtDateTime, money } from '@/components/admin/ui';
import Select from '@/components/Select';

// Application detail: everything the vendor submitted, and the admin actions (ADM-18 to ADM-23, ADM-25).
export default function ApplicationDetail({ params }) {
  const { id } = use(params);
  const app = useData('/admin/applications/' + id);
  const run = useRun(app.reload);
  const [note, setNote] = useState('');
  const [moreInfo, setMoreInfo] = useState('');
  const [boothId, setBoothId] = useState('');
  const [refundNote, setRefundNote] = useState('');
  const booths = useData(app.data?.market?.id ? '/admin/booths?market_id=' + app.data.market.id : null);

  if (app.error) return <p role="alert">{app.error}</p>;
  if (!app.data) return <p className="muted">Loading the application...</p>;
  const a = app.data;
  const bizName = a.business?.name || '';
  const answers = Object.entries(a.answers || {});
  const food = a.food_certificate_required && /food/i.test(a.category || '');
  const certificates = (a.documents || []);

  return (
    <>
      <PageHead title={bizName || 'Application #' + a.id}
        text={`${a.owner_email} · ${a.market?.name || ''} · ${a.category_label || a.category || 'No category'}`}
        actions={<>
          <Status value={a.status} /> <Status value={a.payment_status} />
          <Link className="btn ghost" href={'/admin/applications?market=' + (a.market?.id || '')}>Back to applications</Link>
        </>} />

      {food && (
        <Section title="Food vendor check">
          <p style={{ margin: '0 0 12px' }}>This is a food application. Check the city certification and the menu before you approve.</p>
          {certificates.length ? certificates.map((d) => (
            <p key={d.id} style={{ margin: '4px 0' }}><a href={d.data_url} download={d.filename}>{d.filename}</a> <span className="muted">({d.kind.replace(/_/g, ' ')}{d.expires_on ? ', expires ' + fmtDate(d.expires_on) : ''})</span></p>
          )) : <p className="badge warn">No food certificate uploaded yet</p>}
        </Section>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
        <Section title="Vendor and business">
          <dl style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 16px', margin: 0, fontSize: 14 }}>
            <dt className="muted">Vendor email</dt><dd style={{ margin: 0 }}>{a.owner_email}</dd>
            <dt className="muted">Business</dt><dd style={{ margin: 0 }}>{bizName || 'Not set'}</dd>
            <dt className="muted">Category</dt><dd style={{ margin: 0 }}>{a.category_label || a.category || 'Not set'}</dd>
            <dt className="muted">Booth</dt><dd style={{ margin: 0 }}>{a.booth ? `${a.booth.number} · ${a.booth.tier}` : 'Not assigned'}</dd>
            <dt className="muted">Amount</dt><dd style={{ margin: 0 }}>{money(a.amount_cents)}</dd>
            <dt className="muted">Submitted</dt><dd style={{ margin: 0 }}>{a.submitted_at ? fmtDateTime(a.submitted_at) : 'Not yet'}</dd>
            <dt className="muted">Terms accepted</dt><dd style={{ margin: 0 }}>{a.terms_accepted ? 'Yes' : 'No'}</dd>
            <dt className="muted">Booth photos</dt><dd style={{ margin: 0 }}>{a.photo_consent == null ? 'Not asked yet' : a.photo_consent ? 'Allowed on website and social media' : 'Not allowed'}</dd>
            <dt className="muted">Hidden from directory</dt><dd style={{ margin: 0 }}>{a.hidden_from_directory ? 'Yes' : 'No'}</dd>
          </dl>
          <div style={{ marginTop: 14 }}>
            <button className="btn ghost small-btn" type="button" onClick={() => run(() => api(`/admin/applications/${id}/directory`, { method: 'POST', body: { hidden: !a.hidden_from_directory } }), a.hidden_from_directory ? 'Shown in the directory.' : 'Hidden from the directory.')}>
              {a.hidden_from_directory ? 'Show in directory' : 'Hide from directory'}
            </button>
          </div>
        </Section>

        <Section title="Form answers">
          {answers.length ? (
            <dl style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 16px', margin: 0, fontSize: 14 }}>
              {answers.map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt className="muted">{k.replace(/_/g, ' ')}</dt><dd style={{ margin: 0 }}>{typeof v === 'object' ? JSON.stringify(v) : String(v)}</dd></div>)}
            </dl>
          ) : <p className="muted" style={{ margin: 0 }}>No form answers saved yet.</p>}
        </Section>
      </div>

      <Section title="Uploaded documents">
        <Table
          cols={[
            { key: 'filename', label: 'File' },
            { key: 'kind', label: 'Type', render: (d) => d.kind.replace(/_/g, ' ') },
            { key: 'expires_on', label: 'Expires', render: (d) => (d.expires_on ? fmtDate(d.expires_on) : '') },
            { key: 'open', label: '', render: (d) => <a href={d.data_url} download={d.filename}>Download</a> },
          ]}
          rows={a.documents}
          empty="No documents uploaded."
        />
      </Section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
        <Section title="Decision">
          <div style={{ display: 'grid', gap: 14 }}>
            <div>
              <p className="muted" style={{ margin: '0 0 8px', fontSize: 14 }}>Approve confirms the booth, notifies the vendor and issues the vendor QR code.</p>
              <button className="btn btn-ink" type="button" disabled={!a.booth || a.status === 'approved'} onClick={() => run(() => api(`/admin/applications/${id}/approve`, { method: 'POST' }), 'Approved. The vendor has been notified with their QR code.')}>
                {a.status === 'approved' ? 'Approved' : 'Approve'}
              </button>
              {!a.booth && a.status !== 'approved' && <p className="muted" style={{ fontSize: 13 }}>Assign a booth first.</p>}
            </div>
            <div>
              <Field label="Ask the vendor for more information" hint="The vendor is notified, updates the application and resubmits.">
                <textarea rows={3} style={inputStyle} value={moreInfo} onChange={(e) => setMoreInfo(e.target.value)} />
              </Field>
              <button className="btn ghost" type="button" disabled={!moreInfo.trim()} style={{ marginTop: 8 }} onClick={() => run(() => api(`/admin/applications/${id}/more-info`, { method: 'POST', body: { note: moreInfo } }), 'Request sent to the vendor.')}>Request more information</button>
            </div>
            <div>
              <button className="btn danger" type="button" disabled={a.status === 'declined'} onClick={() => {
                if (window.confirm('Decline this application? If it was paid, the booth fee is refunded automatically through Stripe and the booth is released.')) {
                  run(() => api(`/admin/applications/${id}/decline`, { method: 'POST' }), 'Declined. Any booth fee is refunded and the booth is released.');
                }
              }}>Decline with automatic refund</button>
            </div>
          </div>
        </Section>

        <Section title="Booth and payments">
          <Field label="Move to another booth" hint="The vendor sees the new booth and their QR shows the new number.">
            <Select style={inputStyle} value={boothId} onChange={(e) => setBoothId(e.target.value)}>
              <option value="">Choose a booth</option>
              {(booths.data || []).filter((b) => b.available || b.id === a.booth?.id).map((b) => <option key={b.id} value={b.id}>{b.number} · {b.tier} · {money(b.price_cents)}</option>)}
            </Select>
          </Field>
          <button className="btn ghost" type="button" style={{ marginTop: 8 }} disabled={!boothId} onClick={() => run(() => api(`/admin/applications/${id}/move`, { method: 'POST', body: { booth_id: boothId } }), 'Vendor moved to the new booth.')}>Move vendor</button>

          <div style={{ marginTop: 18 }}>
            <Table
              cols={[
                { key: 'created_at', label: 'Date', render: (p) => fmtDateTime(p.created_at) },
                { key: 'kind', label: 'Kind' },
                { key: 'amount_cents', label: 'Amount', render: (p) => money(p.amount_cents) },
                { key: 'status', label: 'Status', render: (p) => <Status value={p.status} /> },
                { key: 'note', label: 'Note' },
              ]}
              rows={a.payments}
              empty="No payments yet."
            />
          </div>
          {a.payment_status === 'paid' && (
            <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
              <Field label="Manual refund note" hint="For cases other than a decline, for example a booth cancelled by the vendor."><input style={inputStyle} value={refundNote} onChange={(e) => setRefundNote(e.target.value)} /></Field>
              <button className="btn ghost" type="button" onClick={() => {
                if (window.confirm('Refund the booth fee for this application?')) run(() => api(`/admin/applications/${id}/refund`, { method: 'POST', body: { note: refundNote } }), 'Refund recorded.');
              }}>Refund booth fee</button>
            </div>
          )}
        </Section>
      </div>

      <Section title="Internal notes" actions={null}>
        <p className="muted" style={{ marginTop: 0, fontSize: 13 }}>Only admins see these notes. The vendor never sees them.</p>
        <Table
          cols={[
            { key: 'created_at', label: 'When', render: (n) => fmtDateTime(n.created_at) },
            { key: 'author', label: 'By' },
            { key: 'body', label: 'Note' },
          ]}
          rows={a.notes}
          empty="No notes yet."
        />
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <input style={{ ...inputStyle, flex: 1 }} placeholder="Add a private note" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="btn ghost" type="button" disabled={!note.trim()} onClick={() => run(() => api(`/admin/applications/${id}/notes`, { method: 'POST', body: { body: note } }), 'Note saved.').then(() => setNote(''))}>Save note</button>
        </div>
      </Section>

      <Section title="Waitlist">
        <Table
          cols={[
            { key: 'tier', label: 'Tier wanted' },
            { key: 'status', label: 'Status', render: (w) => <Status value={w.status} /> },
            { key: 'created_at', label: 'Joined', render: (w) => fmtDate(w.created_at) },
          ]}
          rows={a.waitlist}
          empty="Not on the waitlist."
        />
      </Section>
    </>
  );
}
