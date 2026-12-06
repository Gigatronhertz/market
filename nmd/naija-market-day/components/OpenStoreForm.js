'use client';
import { useState } from 'react';
import { api, ApiError } from '../lib/api';
import { money } from '../lib/format';

// Sign-up for an online store: the business gets a vendor account, the plan is paid by card (or the free period starts).
export default function OpenStoreForm({ plans, disclaimer, cancelled }) {
  const [plan, setPlan] = useState(plans[0] ? plans[0].code : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget;
    setBusy(true); setError('');
    try {
      const r = await api('/store/start', { method: 'POST', body: {
        email: f.email.value, name: f.name.value, business: f.business.value, phone: f.phone.value, city: f.city.value, plan_code: plan,
      } });
      if (r.redirect) { window.location.href = r.redirect; return; }
      window.location.href = '/open-store/done?business=' + r.business_id;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className="wrap" style={{ padding: '40px 16px', maxWidth: 760 }}>
      <h1>Open an online store</h1>
      <p className="muted">Sell products and services on Naija Market Day. You do not need a market booth to open a store.</p>
      {cancelled && <p className="card small" role="status">Payment was cancelled. Choose a plan to try again.</p>}
      {error && <p role="alert" className="card small" style={{ color: 'var(--bad)' }}>{error}</p>}
      <form onSubmit={submit} className="card">
        <div className="grid grid-2">
          <div className="field"><label>Your email</label><input name="email" type="email" required /></div>
          <div className="field"><label>Your name</label><input name="name" required /></div>
          <div className="field"><label>Business name</label><input name="business" required /></div>
          <div className="field"><label>Phone</label><input name="phone" type="tel" required /></div>
          <div className="field"><label>City</label><input name="city" required /></div>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: '16px 0' }}>
          <legend style={{ fontWeight: 600, marginBottom: 10 }}>Plan</legend>
          <div className="grid grid-2">
            {plans.map((p) => (
              <label key={p.code} className="card" style={{ padding: 14, display: 'flex', gap: 10, cursor: 'pointer', borderColor: plan === p.code ? 'var(--ink)' : undefined }}>
                <input type="radio" name="plan" value={p.code} checked={plan === p.code} onChange={() => setPlan(p.code)} />
                <span><b>{p.name}</b> · {money(p.price_cents)} every {p.period_days} days
                  {p.free_days ? <><br /><span className="muted small">First {p.free_days} days free</span></> : null}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {disclaimer && <p className="disclaimer small" style={{ whiteSpace: 'pre-wrap' }}>{disclaimer}</p>}
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn btn-ink" type="submit" disabled={busy || !plans.length}>{busy ? 'Starting...' : 'Continue to payment'}</button>
        </div>
      </form>
    </div>
  );
}
