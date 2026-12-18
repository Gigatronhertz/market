'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { timeAgo } from '../../lib/format';
import { Hello, Card, Trouble, Ico } from '../dash/Dash';

export default function Notifications() {
  const [n, setN] = useState(null);
  const [error, setError] = useState('');
  const load = () => {
    setError(''); setN(null);
    api('/vendor/notifications').then(async (r) => {
      setN(r);
      await api('/vendor/notifications/read', { method: 'POST' }).catch(() => {});
    }).catch((e) => { setError(e.message); setN({ items: [] }); });
  };
  useEffect(() => { load(); }, []);
  const unread = (n?.items || []).filter((i) => !i.read).length;
  return (
    <div className="zk dsx">
      <Hello kicker="Notifications" title={unread ? `${unread} new update${unread === 1 ? '' : 's'}` : 'Updates'} sub="About your applications, booths and subscriptions. Each one is also sent by email." />
      {error && <Trouble message={error} onRetry={load} />}
      <Card>
        {!n ? <p className="muted" style={{ margin: 0 }}>Loading...</p> : n.items.length ? (
          <div className="dsx-rows">
            {n.items.map((i) => {
              const inner = (
                <>
                  <span className={'dsx-chip ' + (i.read ? 'adire' : 'turmeric')}><Ico name="bell" size={18} /></span>
                  <div className="t"><b>{i.title}</b>{i.body && <span>{i.body}</span>}</div>
                  <div className="r">{!i.read && <span className="dsx-flag">NEW</span>}<span className="when">{timeAgo(i.created_at)}</span></div>
                </>
              );
              return i.link?.startsWith('/vendor')
                ? <Link key={i.id} className="dsx-row" href={i.link}>{inner}</Link>
                : <div key={i.id} className="dsx-row">{inner}</div>;
            })}
          </div>
        ) : <p className="muted" style={{ margin: 0 }}>No notifications yet.</p>}
      </Card>
    </div>
  );
}
