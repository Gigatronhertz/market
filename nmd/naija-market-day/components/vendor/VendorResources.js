'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Hello, Card, Trouble } from '../dash/Dash';

const TITLES = { faq: 'FAQ', insurance: 'Insurance guidance', training: 'Training videos', health: 'Health forms by city' };

// Vendor resources inside the portal (this link used to open the public resources page).
export default function VendorResources() {
  const [groups, setGroups] = useState(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); setGroups(null); api('/resources').then((g) => setGroups(g || {})).catch((e) => { setError(e.message); setGroups({}); }); };
  useEffect(() => { load(); }, []);
  return (
    <div className="zk dsx">
      <Hello kicker="Resources" title="Guides for trading at NMD" sub="FAQs, insurance guidance, training videos and health forms by city." />
      {error && <Trouble message={error} onRetry={load} />}
      {!groups ? <p className="muted">Loading...</p> : Object.keys(groups).length ? (
        <div className="dsx-grid3">
          {Object.entries(groups).map(([section, items]) => (
            <Card key={section} title={TITLES[section] || section}>
              <div className="dsx-rows">
                {items.map((r) => (
                  <div key={r.id} className="dsx-row" style={{ alignItems: 'flex-start' }}>
                    <div className="t">
                      <b>{r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a> : r.title}</b>
                      {r.city && <span>{r.city}</span>}
                      {r.body && <span style={{ whiteSpace: 'pre-wrap', overflow: 'visible' }}>{r.body}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      ) : !error && <Card><p className="muted" style={{ margin: 0 }}>Resources are coming soon.</p></Card>}
    </div>
  );
}
