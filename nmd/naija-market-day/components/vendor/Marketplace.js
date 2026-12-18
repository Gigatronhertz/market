'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate, money } from '../../lib/format';
import { useToast } from '../Toast';
import Select from '@/components/Select';
import { Hello, Card, Pill } from '../dash/Dash';

// Subscriptions per business (VEN-32). The first business gets a free starting period.
export default function Marketplace() {
  const toast = useToast();
  const [businesses, setBusinesses] = useState(null);
  const [plans, setPlans] = useState([]);
  const [plan, setPlan] = useState('monthly');
  // Back from Stripe Checkout: confirm the payment for the business in the link, then tidy the address bar.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const sid = p.get('session_id');
    const bid = p.get('business');
    if (!sid || !bid) return;
    api(`/vendor/businesses/${bid}/subscribe/confirm`, { method: 'POST', body: { session_id: sid } })
      .then(() => { toast('Subscribed'); load(); })
      .catch((e) => toast(e.message, true))
      .finally(() => window.history.replaceState(null, '', '/vendor/marketplace'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const load = () => api('/vendor/businesses').then(setBusinesses).catch((e) => toast(e.message, true));
  useEffect(() => {
    load();
    api('/settings/public').then((s) => setPlans(s.plans)).catch(() => {});
  }, []);

  async function subscribe(b) {
    try {
      const r = await api(`/vendor/businesses/${b.id}/subscribe`, { method: 'POST', body: { plan_code: plan } });
      if (r.redirect) { window.location.href = r.redirect; return; }
      toast(r.status === 'trial' ? 'Marketplace is on for your free period' : 'Subscribed');
      load();
    } catch (e) { toast(e.message, true); }
  }
  async function cancel(b) {
    if (!window.confirm('Cancel this subscription? Listings stay online until the end of the period.')) return;
    try { const r = await api(`/vendor/businesses/${b.id}/cancel`, { method: 'POST' }); toast('Cancelled. Listings go offline on ' + fmtDate(r.listings_offline_on)); load(); }
    catch (e) { toast(e.message, true); }
  }

  if (!businesses) return <p className="muted">Loading...</p>;
  return (
    <div className="zk dsx">
      <Hello kicker="Marketplace" title="Sell online" sub="Each business subscribes separately. Your directory listing does not need a subscription.">
        <Link className="btn btn-ink btn-sm" href="/vendor/products">Products</Link>
      </Hello>
      {businesses.length === 0 && <Card><p className="muted" style={{ margin: 0 }}>Add a business first, under <Link href="/vendor/businesses">My businesses</Link>.</p></Card>}
      <div className="dsx-grid3">
        {businesses.map((b) => {
          const s = b.subscription;
          return (
            <section key={b.id} className={'dsx-card' + (s.active ? ' dsx-cream' : '')} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="spread"><h3 style={{ margin: 0, font: '800 20px/1.1 var(--font-display)' }}>{b.name}</h3><Pill tone={s.active ? 'palm' : s.status === 'lapsed' ? 'pepper' : 'ink'}>{s.active ? (s.status === 'trial' ? 'Free period' : 'Active') : s.status === 'lapsed' ? 'Lapsed' : s.status === 'cancelled' ? 'Cancelled' : 'Not subscribed'}</Pill></div>
              {s.active ? (
                <p className="small">{s.status === 'trial' ? 'Free period ends ' : 'Renews '}{fmtDate(s.renews_at)}{s.cancel_at_period_end ? ' · Cancelled: listings go offline then' : ''}</p>
              ) : <p className="small muted">Subscribe to sell on Marketplace. Your directory listing does not need a subscription.</p>}
              {s.active ? (
                !s.cancel_at_period_end && <button className="btn ghost small-btn" onClick={() => cancel(b)}>Cancel subscription</button>
              ) : (
                <div className="row">
                  <Select value={plan} onChange={(e) => setPlan(e.target.value)}>
                    {plans.map((p) => <option key={p.code} value={p.code}>{p.name}: {money(p.price_cents)} ({p.free_days} days free to start)</option>)}
                  </Select>
                  <button className="btn primary small-btn" onClick={() => subscribe(b)}>{s.status === 'lapsed' || s.status === 'cancelled' ? 'Renew' : 'Subscribe'}</button>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
