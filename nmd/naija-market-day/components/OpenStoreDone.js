'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

// Return page after the store plan is paid (or the free period starts). Confirms the Stripe payment when there is a session.
export default function OpenStoreDone() {
  const params = useSearchParams();
  const business = params.get('business') || '';
  const sessionId = params.get('session_id') || '';
  const [state, setState] = useState(sessionId ? 'checking' : 'done');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!sessionId) return;
    api('/store/confirm', { method: 'POST', body: { business_id: business, session_id: sessionId } })
      .then(() => setState('done'))
      .catch((e) => { setMessage(e.message); setState('failed'); });
  }, [business, sessionId]);

  return (
    <div className="wrap" style={{ padding: '56px 16px', maxWidth: 680, textAlign: 'center' }}>
      {state === 'checking' && <p className="muted">Confirming your payment...</p>}
      {state === 'failed' && (
        <>
          <h1>We could not confirm the payment</h1>
          <p className="muted">{message}</p>
        </>
      )}
      {state === 'done' && (
        <>
          <h1>Your online store is set up</h1>
          <p className="muted">We emailed you a link to set your password. Sign in to your vendor portal to add products and services.</p>
        </>
      )}
      <p style={{ marginTop: 24 }}><Link className="btn btn-ink" href="/login?as=vendor">Vendor sign in</Link></p>
    </div>
  );
}
