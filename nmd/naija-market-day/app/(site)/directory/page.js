import Link from 'next/link';
import { serverGet } from '@/lib/server-api';
import { fmtDate } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Vendor directory · Naija Market Day', description: 'Find the vendors at every Naija Market Day, by city and market.' };

// Directory by city, then market (WEB-18). Each market has its own vendor list, so the same vendor can appear in several markets.
export default async function Directory() {
  const markets = (await serverGet('/directory/markets')) || [];
  const cities = [...new Set(markets.map((m) => m.city))].sort();
  return (
    <section className="section-tight">
      <div className="section-head">
        <h1>Vendor directory</h1>
        <p>Pick a city, then a market, to see the vendors who traded there. Browse only: the directory cannot be downloaded.</p>
      </div>
      {cities.length === 0 && <p className="muted">No markets have vendors listed yet.</p>}
      {cities.map((city) => (
        <div key={city} style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 22, margin: '0 0 14px' }}>{city}</h2>
          <div className="works-app">
            {markets.filter((m) => m.city === city).map((m) => (
              <Link key={m.id} className="work-app" href={'/directory/' + m.id}>
                <div className="caption">
                  <div>
                    <b>{m.name}</b>
                    <span>{fmtDate(m.date)} · {m.venue || ''}</span>
                  </div>
                  <span className="by">{m.vendors} {m.vendors === 1 ? 'vendor' : 'vendors'}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
