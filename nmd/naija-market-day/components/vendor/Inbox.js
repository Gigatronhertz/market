'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { timeAgo } from '../../lib/format';
import { useBusiness, BusinessSwitcher } from '../useBusiness';
import { Hello, Card, Trouble, Ico } from '../dash/Dash';
import ThreadPane from './ThreadPane';

// Chats and orders as one screen: the chat list on the left, the open conversation and reply box on the right.
// /vendor/messages shows the list; /vendor/messages/[id] opens that chat beside it.
export default function Inbox({ selectedId = null }) {
  const [bizId, setBizId] = useBusiness();
  const [businesses, setBusinesses] = useState([]);
  const [chats, setChats] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/vendor/chats' + (bizId ? '?business_id=' + bizId : '')).then((c) => { setChats(c); setError(''); }).catch((e) => { setError(e.message); setChats((old) => old || []); });
  useEffect(() => { api('/vendor/businesses').then(setBusinesses).catch(() => {}); }, []);
  useEffect(() => {
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bizId, selectedId]);
  const subscribed = businesses.some((b) => b.subscription?.active);
  const unread = (chats || []).reduce((s, c) => s + (c.unread || 0), 0);
  return (
    <div className="zk dsx">
      <Hello kicker="Chats and orders" title={unread ? `${unread} unread message${unread === 1 ? '' : 's'}` : 'Your buyer chats'} sub="Reply to buyers and send payment links without leaving your dashboard.">
        <BusinessSwitcher businesses={businesses} value={bizId} onChange={setBizId} />
      </Hello>
      {businesses.length > 0 && !subscribed && <div className="alert warn">Buyers can message a business once it has a Marketplace subscription. <Link href="/vendor/marketplace">Subscribe a business</Link>.</div>}
      {error && !chats?.length && <Trouble message={error} onRetry={load} />}
      <div className="dsx-msgs" style={{ display: 'grid', gridTemplateColumns: 'minmax(260px,340px) minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
        <Card title="Chats" className={selectedId ? 'dsx-hide-sm' : ''}>
          {!chats ? <p className="muted" style={{ margin: 0 }}>Loading...</p> : chats.length ? (
            <div className="dsx-rows">
              {chats.map((c, i) => (
                <Link key={c.id} href={`/vendor/messages/${c.id}`} className="dsx-row" aria-current={String(c.id) === String(selectedId) ? 'true' : undefined}
                  style={String(c.id) === String(selectedId) ? { background: 'var(--palm-100)' } : undefined}>
                  <span className={'dsx-bub t' + (i % 4)}>{(c.buyer_name || 'B').slice(0, 1).toUpperCase()}</span>
                  <div className="t"><b>{c.buyer_name || 'Buyer'}</b><span>{c.business_name} · {c.last_message || 'No messages yet'}</span></div>
                  <div className="r" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <span className="when">{c.last_at ? timeAgo(c.last_at) : ''}</span>
                    {c.unread ? <span className="dsx-unread">{c.unread}</span> : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : <p className="muted" style={{ margin: 0 }}>No buyer chats yet. They show here when a buyer messages one of your businesses.</p>}
        </Card>
        {selectedId ? <ThreadPane id={selectedId} onSent={load} /> : (
          <Card className="dsx-hide-sm">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '40px 10px', textAlign: 'center' }}>
              <span className="dsx-chip kola"><Ico name="chat" /></span>
              <b>Pick a chat to read and reply</b>
              <span className="muted">Replies go to the buyer by email too.</span>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
