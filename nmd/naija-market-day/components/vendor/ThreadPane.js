'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDateTime } from '../../lib/format';
import { useToast } from '../Toast';
import { Card, Trouble } from '../dash/Dash';

// One conversation with its reply box, shown inside Chats and orders.
export default function ThreadPane({ id, onSent }) {
  const toast = useToast();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const logRef = useRef(null);
  const load = () => api('/vendor/chats/' + id).then((x) => { setD(x); setError(''); }).catch((e) => setError(e.message));
  useEffect(() => {
    setD(null); load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 8000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [d?.messages?.length]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await api('/vendor/chats/' + id + '/messages', { method: 'POST', body: { body: text, payment_link: link || null } });
      setText(''); setLink(''); await load(); onSent && onSent();
    } catch (err) { toast(err.message, true); }
    setBusy(false);
  }

  if (error && !d) return <Trouble message={error} onRetry={load} />;
  if (!d) return <Card><p className="muted" style={{ margin: 0 }}>Loading chat...</p></Card>;
  return (
    <Card title={`Chat with ${d.buyer_name || 'buyer'}`} action={<span className="muted small">{d.business_name}</span>}>
      <p className="dsx-show-sm" style={{ marginTop: 0 }}><Link href="/vendor/messages">← All chats</Link></p>
      {!d.subscription_active && <div className="alert warn">This business has no active Marketplace subscription, so you cannot reply. <Link href="/vendor/marketplace">Subscribe</Link> to reply. Earlier messages stay here.</div>}
      <div ref={logRef} className="dsx-chat" role="log" aria-live="polite">
        {d.messages.length ? d.messages.map((m) => (
          <div key={m.id} className={'dsx-msg' + (m.sender_role === 'vendor' ? ' me' : '')}>
            <span className="meta">{m.sender_role === 'vendor' ? 'YOU' : 'BUYER'} · {fmtDateTime(m.created_at)}</span>
            {m.body}
            {m.payment_link && <a href={m.payment_link} target="_blank" rel="noopener noreferrer" style={{ display: 'block', marginTop: 8, fontWeight: 700 }}>Payment link</a>}
          </div>
        )) : <p className="muted" style={{ margin: 0 }}>No messages yet.</p>}
      </div>
      {d.subscription_active && (
        <form className="dsx-compose" style={{ marginTop: 14 }} onSubmit={send}>
          <label className="sr-only" htmlFor="reply">Reply</label>
          <textarea id="reply" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your reply…"
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e); }} />
          <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Payment link (optional, https://)" aria-label="Payment link (optional)" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="muted small">Payment happens outside the platform, through the link you send.</span>
            <button className="btn btn-ink" type="submit" disabled={busy || !text.trim()}>{busy ? 'Sending...' : 'Send reply'}</button>
          </div>
        </form>
      )}
      {d.disclaimer && <p className="disclaimer" style={{ marginBottom: 0 }}>{d.disclaimer}</p>}
    </Card>
  );
}
