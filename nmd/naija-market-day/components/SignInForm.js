'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../lib/api';
import { useToast } from './Toast';

// Sign in or create an account (WEB-04, BUY-01, VEN-06), in the V1 design: a patterned welcome panel
// beside the form card. Buyers and vendors use the same page. "Try the demo" signs straight into the
// seeded demo vendor or demo buyer (POST /auth/demo), so a visitor can look around without an account.
const ICON = {
  store: 'M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6',
  bag: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
  check: 'M20 6 9 17l-5-5',
};
const Ico = ({ d, size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d={d} /></svg>;

const PERKS = {
  vendor: ['Apply to markets and pick your booth', 'Track applications, payments and your QR code', 'Run an online store and chat with buyers'],
  buyer: ['Shop Online Stores between market days', 'Chat with vendors and send order requests', 'Hear first when market day lands in your city'],
};

export default function SignInForm({ initialRole = 'buyer', next = '' }) {
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useState('in');
  const [role, setRole] = useState(initialRole);
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState('');
  const up = mode === 'up';
  const safeNext = /^\/[a-z0-9/_-]*(\?[^\s]*)?$/i.test(next) ? next : '';

  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget;
    setBusy(true);
    try {
      if (up && role === 'vendor') {
        // Vendor accounts are created after the first paid booth (requirements VEN-01).
        router.push('/sell?email=' + encodeURIComponent(f.email.value));
        return;
      }
      if (up) {
        await api('/auth/buyer/signup', { method: 'POST', body: { name: f.elements.name.value, email: f.email.value, password: f.password.value, marketing_consent: true } });
        router.push(safeNext || '/market-square');
        router.refresh();
        return;
      }
      const r = await api('/auth/login', { method: 'POST', body: { email: f.email.value, password: f.password.value, portal: role } });
      const roles = r.user?.roles || [];
      router.push(safeNext || (role === 'vendor' && roles.includes('vendor') ? '/vendor' : '/market-square'));
      router.refresh();
    } catch (err) {
      toast(err.message, true);
    }
    setBusy(false);
  }

  async function demo(as) {
    setDemoBusy(as);
    try {
      await api('/auth/demo', { method: 'POST', body: { as } });
      router.push(as === 'vendor' ? '/vendor' : '/buyer');
      router.refresh();
    } catch (err) {
      toast(err.message, true);
      setDemoBusy('');
    }
  }

  async function forgot() {
    const email = document.querySelector('.ds-auth-form input[name=email]')?.value;
    if (!email) { toast('Type your email first, then tap Forgot password.', true); return; }
    try {
      await api('/auth/password/forgot', { method: 'POST', body: { email } });
      toast('If that email has an account, a reset link is on its way.');
    } catch (err) { toast(err.message, true); }
  }

  const title = up ? (role === 'vendor' ? 'Start your application' : 'Create your account') : 'Welcome back';
  const sub = up && role === 'vendor' ? 'Enter your email to start. Your vendor account is created after your first paid booth.'
    : up ? 'Free for buyers. An account lets you chat with sellers and send order requests.'
    : role === 'vendor' ? 'Sign in to your vendor portal.' : 'Sign in to shop and chat with vendors.';

  return (
    <div className="ds-auth bleed">
      <div className="ds-auth-in">
        <aside className="ds-auth-side">
          <span className="ds-kicker">{role === 'vendor' ? 'For vendors' : 'For shoppers'}</span>
          <h2>{role === 'vendor' ? 'Bring your stall to Naija Market Day' : 'A taste of home, any day of the week'}</h2>
          <ul>{PERKS[role].map((p) => <li key={p}><span><Ico d={ICON.check} size={14} /></span>{p}</li>)}</ul>
          <div className="ds-auth-demo">
            <b>Just looking around?</b>
            <p>Sign in to a demo account with sample markets, applications, products and chats. Nothing you do there is real.</p>
            <div className="row">
              <button type="button" className="btn btn-gold" onClick={() => demo('vendor')} disabled={!!demoBusy}>
                <Ico d={ICON.store} />{demoBusy === 'vendor' ? 'Opening...' : 'Demo vendor'}
              </button>
              <button type="button" className="btn" onClick={() => demo('buyer')} disabled={!!demoBusy}>
                <Ico d={ICON.bag} />{demoBusy === 'buyer' ? 'Opening...' : 'Demo buyer'}
              </button>
            </div>
          </div>
        </aside>

        <section className="ds-auth-card" aria-label={title}>
          <div className="ds-auth-tabs" role="group" aria-label="Sign in or create account">
            <button type="button" aria-pressed={!up} onClick={() => setMode('in')}>Sign in</button>
            <button type="button" aria-pressed={up} onClick={() => setMode('up')}>Create account</button>
          </div>
          <h1>{title}</h1>
          <p className="sub">{sub}</p>

          <div className="ds-auth-roles" role="group" aria-label="I am a">
            <button type="button" aria-pressed={role === 'buyer'} onClick={() => setRole('buyer')}><Ico d={ICON.bag} size={20} /><span><b>I want to buy</b><small>Shopper account</small></span></button>
            <button type="button" aria-pressed={role === 'vendor'} onClick={() => setRole('vendor')}><Ico d={ICON.store} size={20} /><span><b>I want to sell</b><small>Vendor portal</small></span></button>
          </div>

          <form className="ds-auth-form" onSubmit={submit}>
            {up && role !== 'vendor' && <label><span>Full name</span><input name="name" placeholder="Your name" autoComplete="name" required /></label>}
            <label><span>Email</span><input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
            {!(up && role === 'vendor') && (
              <label>
                <span style={{ display: 'flex', justifyContent: 'space-between' }}>Password{!up && <button type="button" className="ds-auth-link" onClick={forgot}>Forgot password?</button>}</span>
                <input name="password" type="password" placeholder="At least 8 characters" autoComplete={up ? 'new-password' : 'current-password'} required />
              </label>
            )}
            <button className="btn btn-ink btn-lg" type="submit" disabled={busy} style={{ width: '100%', marginTop: 6 }}>
              {busy ? 'One moment...' : up ? (role === 'vendor' ? 'Start my application' : 'Create account') : 'Sign in'}
            </button>
          </form>

          <p className="ds-auth-foot">
            {up ? <>Already have an account? <button type="button" className="ds-auth-link" onClick={() => setMode('in')}>Sign in</button></>
              : role === 'vendor' ? <>New vendor? <Link href="/markets">Apply to a market</Link> or <Link href="/open-store">open an online store</Link>.</>
              : <>New here? <button type="button" className="ds-auth-link" onClick={() => setMode('up')}>Create a free account</button></>}
          </p>
        </section>
      </div>
    </div>
  );
}
