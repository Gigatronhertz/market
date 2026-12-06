'use client';
import { useState } from 'react';
import { api } from '../lib/api';

export default function UnsubscribeButton({ token }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  async function confirm() {
    setError('');
    try {
      await api('/newsletter/unsubscribe', { method: 'POST', body: { token } });
      setDone(true);
    } catch (err) { setError(err.message); }
  }
  return (
    <section className="section-tight">
      <div className="section-head"><h1>Unsubscribe</h1></div>
      {!token && <p className="muted">This link is incomplete. Use the unsubscribe link in the email again.</p>}
      {token && !done && (
        <>
          <p>Stop receiving Naija Market Day news and offers by email?</p>
          <button className="btn btn-ink" type="button" onClick={confirm}>Unsubscribe me</button>
          {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
        </>
      )}
      {done && <p>You are unsubscribed. You will not receive marketing emails from us.</p>}
    </section>
  );
}
