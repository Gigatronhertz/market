'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../lib/api';
import { useToast } from './Toast';

export default function SetPasswordForm({ token }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget;
    if (f.password.value !== f.confirm.value) { setError('The two passwords do not match.'); return; }
    setBusy(true); setError('');
    try {
      const r = await api('/auth/password/set', { method: 'POST', body: { token, password: f.password.value } });
      const roles = (r.user && r.user.roles) || [];
      toast('Your password is set. Welcome.');
      router.push(roles.includes('admin') || roles.includes('staff') ? '/admin' : roles.includes('vendor') ? '/vendor' : '/buyer');
      router.refresh();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  if (!token) return <section className="section-tight"><h1>Set your password</h1><p className="muted">This link is incomplete. Open the link from your email again.</p></section>;

  return (
    <section className="section-tight">
      <div className="section-head"><h1>Set your password</h1><p>Choose a password to sign in to your account.</p></div>
      <form onSubmit={submit} className="card" style={{ padding: 24, maxWidth: 420, display: 'grid', gap: 14 }}>
        <label style={{ display: 'grid', gap: 6 }}><span>New password (at least 8 characters)</span><input name="password" type="password" minLength={8} required /></label>
        <label style={{ display: 'grid', gap: 6 }}><span>Confirm password</span><input name="confirm" type="password" minLength={8} required /></label>
        {error && <p role="alert" style={{ color: '#b42318', margin: 0 }}>{error}</p>}
        <button className="btn btn-ink" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save password'}</button>
      </form>
    </section>
  );
}
