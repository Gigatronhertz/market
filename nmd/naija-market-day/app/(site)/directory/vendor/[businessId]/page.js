import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serverGet } from '@/lib/server-api';
import { fmtDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function VendorProfile({ params }) {
  const { businessId } = await params;
  const v = await serverGet('/directory/vendors/' + Number(businessId));
  if (!v) notFound();
  const socials = Object.entries(v.socials || {}).filter(([, h]) => h);
  return (
    <section className="section-tight">
      <div className="section-head">
        <p><Link href="/directory">Directory</Link> / {v.name}</p>
        <h1>{v.name}</h1>
        <p>{v.category}</p>
      </div>
      <div className="card" style={{ padding: 24, maxWidth: 680 }}>
        {v.description && <p style={{ lineHeight: 1.6 }}>{v.description}</p>}
        <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0', display: 'grid', gap: 8 }}>
          {v.phone && <li>Phone: <a href={'tel:' + v.phone}>{v.phone}</a></li>}
          {v.email && <li>Email: <a href={'mailto:' + v.email}>{v.email}</a></li>}
          {v.website && <li>Website: <a href={v.website} rel="noopener">{v.website}</a></li>}
          {socials.map(([k, h]) => <li key={k}>{k}: {h}</li>)}
        </ul>
        {v.markets && v.markets.length > 0 && (
          <>
            <h3 style={{ marginTop: 20 }}>Markets</h3>
            <ul>{v.markets.map((m) => <li key={m.id}><Link href={'/directory/' + m.id}>{m.name}</Link> · {fmtDate(m.date)}</li>)}</ul>
          </>
        )}
      </div>
    </section>
  );
}
