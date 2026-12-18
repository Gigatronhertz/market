'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, useData, useRun, fmtDate, inputStyle } from '@/components/admin/ui';
import Select from '@/components/Select';

// All accounts in one list, filters, and invitations for admins and check-in staff (ADM-61, ADM-63).
export default function UsersPage() {
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const markets = useData('/admin/markets');
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (role) params.set('role', role);
  if (status) params.set('status', status);
  const list = useData('/admin/users' + (params.toString() ? '?' + params.toString() : ''));
  const run = useRun(list.reload);
  const [inv, setInv] = useState({ email: '', name: '', role: 'staff', market_ids: [] });

  return (
    <>
      <PageHead title="Users" text="Every account on the platform. Find someone, open their profile, or invite an admin or check-in staff member." />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <input style={{ ...inputStyle, width: 260 }} placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select value={role} onChange={(e) => setRole(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
          <option value="">All roles</option><option value="admin">Admin</option><option value="staff">Check-in staff</option><option value="vendor">Vendor</option><option value="buyer">Buyer</option>
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
          <option value="">All statuses</option><option value="active">Active</option><option value="invited">Invited</option><option value="suspended">Suspended</option><option value="removed">Removed</option>
        </Select>
      </div>
      <Table
        cols={[
          { key: 'name', label: 'Name', render: (u) => <Link href={'/admin/users/' + u.id}>{u.name || u.email}</Link> },
          { key: 'email', label: 'Email' },
          { key: 'roles', label: 'Role', render: (u) => u.roles.split(',').map((r) => ({ admin: 'Admin', staff: 'Check-in staff', vendor: 'Vendor', buyer: 'Buyer' }[r] || r)).join(', ') },
          { key: 'status', label: 'Status', render: (u) => <Status value={u.status} /> },
          { key: 'created_at', label: 'Joined', render: (u) => fmtDate(u.created_at) },
          { key: 'last_sign_in_at', label: 'Last sign-in', render: (u) => (u.last_sign_in_at ? fmtDate(u.last_sign_in_at) : 'Never') },
        ]}
        rows={list.data || []}
        empty="No accounts match these filters."
      />

      <Section title="Invite an admin or check-in staff member">
        <form onSubmit={(e) => { e.preventDefault(); run(() => api('/admin/users/invite', { method: 'POST', body: inv }), 'Invitation sent. They set a password from the emailed link.').then(() => setInv({ email: '', name: '', role: 'staff', market_ids: [] })); }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, alignItems: 'end' }}>
          <Field label="Name"><input required style={inputStyle} value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} /></Field>
          <Field label="Email"><input required type="email" style={inputStyle} value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} /></Field>
          <Field label="Role">
            <Select style={inputStyle} value={inv.role} onChange={(e) => setInv({ ...inv, role: e.target.value })}><option value="staff">Check-in staff</option><option value="admin">Admin</option></Select>
          </Field>
          {inv.role === 'staff' && (
            <Field group label="Markets they check in for" hint="Tick every market they check in for.">
              <Select multiple style={inputStyle} value={inv.market_ids} onChange={(e) => setInv({ ...inv, market_ids: [...e.target.selectedOptions].map((o) => Number(o.value)) })}>
                {(markets.data || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </Select>
            </Field>
          )}
          <div><button className="btn btn-ink" type="submit">Send invitation</button></div>
        </form>
      </Section>
    </>
  );
}
