import { serverGet } from '@/lib/server-api';
import VendorList from '@/components/VendorList';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { marketId } = await params;
  const m = await serverGet('/markets/' + Number(marketId));
  return { title: (m ? m.name : 'Vendor directory') + ' · Naija Market Day' };
}

export default async function MarketDirectory({ params }) {
  const { marketId } = await params;
  const market = await serverGet('/markets/' + Number(marketId));
  const vendors = (await serverGet('/directory/markets/' + Number(marketId) + '/vendors')) || [];
  return <VendorList market={market} marketId={Number(marketId)} initial={vendors} />;
}
