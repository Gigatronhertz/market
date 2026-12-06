import { serverGet } from '@/lib/server-api';
import { fmtDate } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Past markets · Naija Market Day', description: 'Photos, flyers and videos from past Naija Market Day markets.' };

// Past markets with their gallery (WEB-14). Markets are past once their date has passed or an admin has closed them.
export default async function PastMarkets() {
  const today = new Date().toISOString().slice(0, 10);
  const markets = (await serverGet('/directory/markets')) || [];
  const past = markets.filter((m) => m.status === 'closed' || m.date < today).sort((a, b) => (a.date < b.date ? 1 : -1));
  const gallery = (await serverGet('/gallery')) || [];
  return (
    <section className="section-tight">
      <div className="section-head">
        <h1>Past markets</h1>
        <p>Every market we have run, with the photos, flyers and videos from the day.</p>
      </div>
      {past.length === 0 && <p className="muted">No past markets yet.</p>}
      {past.map((m) => {
        const items = gallery.filter((g) => g.market_id === m.id);
        return (
          <div key={m.id} style={{ marginBottom: 44 }}>
            <h2 style={{ fontSize: 22, margin: '0 0 6px' }}>{m.name}</h2>
            <p className="muted" style={{ margin: '0 0 14px' }}>{m.city} · {fmtDate(m.date)}</p>
            {items.length === 0 && <p className="muted">No photos yet.</p>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
              {items.map((g) => (
                g.kind === 'video' ? (
                  <a key={g.id} className="card" href={g.url} target="_blank" rel="noopener" style={{ padding: 16 }}>Video: {g.title}</a>
                ) : (
                  <figure key={g.id} style={{ margin: 0 }}>
                    <img src={g.url} alt={g.title || m.name} style={{ width: '100%', borderRadius: 12, display: 'block' }} loading="lazy" />
                    {g.title && <figcaption className="muted" style={{ fontSize: 13, marginTop: 6 }}>{g.title}</figcaption>}
                  </figure>
                )
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
