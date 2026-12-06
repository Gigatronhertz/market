'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Field, useData, useRun, inputStyle } from '@/components/admin/ui';

// Platform settings (ADM-67) and the timing rules the site uses.
const NUMBERS = [
  ['booth_hold_minutes', 'Booth hold while paying (minutes)'],
  ['waitlist_pay_hours', 'Hours a waitlisted vendor has to pay'],
  ['buyer_reply_hours', 'Hours a vendor has to reply in a buyer chat'],
  ['unfinished_reminder_days', 'Days before a reminder for an unfinished application'],
  ['max_unfinished_reminders', 'Most reminders for one unfinished application'],
  ['pre_market_reminder_days', 'Days before a market to send reminders'],
  ['banner_slots_per_city', 'Banner slots per city'],
  ['otp_ttl_minutes', 'Sign-in code lifetime (minutes)'],
  ['otp_max_attempts', 'Most wrong sign-in code attempts'],
];
const SWITCHES = [
  ['food_certificate_required', 'Food vendors must upload a certificate'],
  ['hide_no_shows_from_directory', 'Hide no-show vendors from the directory'],
  ['user_event_submissions', 'Let the public submit community events'],
  ['sms_enabled', 'Bulk SMS is on'],
];

export default function SettingsPage() {
  const current = useData('/admin/settings');
  const run = useRun(current.reload);
  const [v, setV] = useState(null);
  useEffect(() => { if (current.data && !v) setV(current.data); }, [current.data, v]);
  if (!v) return <p className="muted">Loading settings...</p>;
  const set = (k, value) => setV({ ...v, [k]: value });

  return (
    <>
      <PageHead title="Settings" text="Sender address, disclaimer, reminders and rules. Changes take effect straight away." />
      <form onSubmit={(e) => { e.preventDefault(); run(() => api('/admin/settings', { method: 'PUT', body: v }), 'Settings saved.'); }} style={{ display: 'grid', gap: 20 }}>
        <Section title="Email and disclaimer">
          <div style={{ display: 'grid', gap: 14 }}>
            <Field label="Sender email address"><input type="email" style={inputStyle} value={v.sender_email || ''} onChange={(e) => set('sender_email', e.target.value)} /></Field>
            <Field label="Disclaimer text" hint="Shown everywhere a buyer and a vendor arrange payment together."><textarea rows={3} style={inputStyle} value={v.disclaimer_text || ''} onChange={(e) => set('disclaimer_text', e.target.value)} /></Field>
          </div>
        </Section>
        <Section title="Timing and limits">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            {NUMBERS.map(([k, label]) => (
              <Field key={k} label={label}><input type="number" min="0" style={inputStyle} value={v[k] ?? ''} onChange={(e) => set(k, e.target.value)} /></Field>
            ))}
          </div>
        </Section>
        <Section title="Switches">
          <div style={{ display: 'grid', gap: 12 }}>
            {SWITCHES.map(([k, label]) => (
              <label key={k} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input type="checkbox" checked={!!v[k]} onChange={(e) => set(k, e.target.checked)} /> {label}
              </label>
            ))}
          </div>
        </Section>
        <Section title="Payments">
          <dl style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 16px', margin: 0 }}>
            <dt className="muted">Connection</dt><dd style={{ margin: 0 }}><strong>{v.stripe_connected ? 'Connected' : 'Not connected'}</strong></dd>
            <dt className="muted">Mode</dt><dd style={{ margin: 0 }}>{v.stripe_mode === 'live' ? 'Live' : v.stripe_mode === 'test' ? 'Test' : 'Simulated'}</dd>
            <dt className="muted">Key</dt><dd style={{ margin: 0 }}>{v.stripe_key_hint ? 'Ends in ' + v.stripe_key_hint : 'None set'}</dd>
            <dt className="muted">Currency</dt><dd style={{ margin: 0 }}>{v.stripe_currency}</dd>
          </dl>
          <p className="muted small" style={{ margin: '12px 0 0' }}>{v.stripe_connected ? 'The secret key is set on the server. To change it, update STRIPE_SECRET_KEY and restart the server.' : 'Payments are simulated. Set STRIPE_SECRET_KEY on the server (a test key first) to take real card payments.'}</p>
        </Section>
        <div><button className="btn btn-ink" type="submit">Save settings</button></div>
      </form>
    </>
  );
}
