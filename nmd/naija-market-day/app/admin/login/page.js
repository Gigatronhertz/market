'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, Suspense } from 'react';
import { api } from '@/lib/api';

function Form() {
  const router = useRouter();
  const next = useSearchParams().get('next') || '/admin';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget;
    setBusy(true); setError('');
    try {
      await api('/auth/login', { method: 'POST', body: { email: f.elements.email.value, password: f.elements.password.value, portal: 'staff' } });
      router.push(next);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }
  return (
    <div className="card" style={{ maxWidth: 420, margin: '0 auto', padding: 28 }}>
      <h1 style={{ fontSize: 24, marginTop: 0 }}>Admin sign in</h1>
      <p className="muted">Admins and check-in staff sign in here. Staff go straight to check-in.</p>
      <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
        <label style={{ display: 'grid', gap: 6 }}><span>Email</span><input name="email" type="email" required style={{ padding: 12, borderRadius: 10, border: '1.5px solid var(--line)' }} /></label>
        <label style={{ display: 'grid', gap: 6 }}><span>Password</span><input name="password" type="password" required style={{ padding: 12, borderRadius: 10, border: '1.5px solid var(--line)' }} /></label>
        {error && <p role="alert" style={{ color: '#b42318', margin: 0 }}>{error}</p>}
        <button className="btn btn-ink" type="submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </div>
  );
}

export default function AdminLogin() {
  return <Suspense fallback={null}><Form /></Suspense>;
}
