'use client';
import Link from 'next/link';
import { use, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, useData, useRun, fmtDate, fmtDateTime, inputStyle } from '@/components/admin/ui';
import Select from '@/components/Select';

// One user: details, role-specific activity, and account actions (ADM-62, ADM-64, ADM-65).
export default function UserProfile({ params }) {
  const { id } = use(params);
  const user = useData('/admin/users/' + id);
  const markets = useData('/admin/markets');
  const run = useRun(user.reload);
  const [picked, setPicked] = useState(null);
  if (user.error) return <p role="alert">{user.error}</p>;
  if (!user.data) return <p className="muted">Loading the profile...</p>;
  const u = user.data;
  const roles = (u.roles || []);
  const action = (name, label, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    run(() => api(`/admin/users/${id}/${name}`, { method: 'POST' }), label);
  };

  return (
    <>
      <PageHead title={u.name || u.email} text={`${u.email} · ${roles.join(', ')}`}
        actions={<><Status value={u.status} /><Link className="btn ghost" href="/admin/users">Back to users</Link></>} />
      <Section title="Account actions">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {u.status !== 'suspended' && u.status !== 'removed' && <button className="btn ghost" type="button" onClick={() => action('suspend', 'Account suspended. They are signed out.', 'Suspend this account? They will be signed out and cannot sign in.')}>Suspend</button>}
          {(u.status === 'suspended') && <button className="btn ghost" type="button" onClick={() => action('reactivate', 'Account reactivated.')}>Reactivate</button>}
          <button className="btn ghost" type="button" onClick={() => action('reset', 'Password reset link sent.')}>Send password reset</button>
          {u.status !== 'removed' && <button className="btn danger" type="button" onClick={() => action('remove', 'Account removed.', 'Remove this account? It can no longer sign in.')}>Remove account</button>}
        </div>
      </Section>

      {roles.includes('staff') && (
        <Section title="Markets they check in for">
          <Field group label="Assigned markets">
            <Select multiple style={inputStyle} value={picked || (u.assigned_markets || []).map((m) => String(m.id))} onChange={(e) => setPicked([...e.target.selectedOptions].map((o) => o.value))}>
              {(markets.data || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </Field>
          <button className="btn btn-ink" type="button" style={{ marginTop: 10 }} onClick={() => run(() => api(`/admin/users/${id}/markets`, { method: 'PUT', body: { market_ids: (picked || []).map(Number) } }), 'Markets saved.')}>Save markets</button>
          <p className="muted" style={{ fontSize: 13 }}>Check-ins done: {u.checkins_done}</p>
        </Section>
      )}

      {roles.includes('vendor') && (
        <>
          <Section title="Applications">
            <Table cols={[
              { key: 'market_name', label: 'Market' }, { key: 'booth', label: 'Booth' },
              { key: 'status', label: 'Application', render: (a) => <Status value={a.status} /> },
              { key: 'payment_status', label: 'Payment', render: (a) => <Status value={a.payment_status} /> },
              { key: 'id', label: '', render: (a) => <Link href={'/admin/applications/' + a.id}>Open</Link> },
            ]} rows={u.applications} empty="No applications yet." />
          </Section>
          <Section title="Businesses"><Table cols={[{ key: 'name', label: 'Business' }]} rows={u.businesses} empty="No businesses." /></Section>
        </>
      )}

      {roles.includes('buyer') && (
        <Section title="Chats"><Table cols={[{ key: 'business_name', label: 'Vendor' }, { key: 'last_message_at', label: 'Last message', render: (c) => fmtDateTime(c.last_message_at) }]} rows={u.chats} empty="No chats." /></Section>
      )}

      <Section title="Recent activity by this user">
        <Table cols={[
          { key: 'created_at', label: 'When', render: (a) => fmtDateTime(a.created_at) },
          { key: 'action', label: 'Action' }, { key: 'detail', label: 'Detail' },
        ]} rows={u.activity} empty="No recorded actions." />
      </Section>
    </>
  );
}
