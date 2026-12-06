import Link from 'next/link';
import MarketSquare from '@/components/MarketSquare';

export const metadata = { title: 'Market Square · Naija Market Day' };

export default async function Page({ searchParams }) {
  const sp = await searchParams;
  return (
    <>
      <div className="wrap" style={{ paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <p className="muted" style={{ margin: 0 }}>Products and services from vendors with an online store.</p>
        <Link className="btn btn-ink" href="/open-store">Open an online store</Link>
      </div>
      <MarketSquare initialQuery={typeof sp?.q === 'string' ? sp.q : ''} />
    </>
  );
}
