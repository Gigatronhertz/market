import VendorMarket from '@/components/vendor/VendorMarket';
export const metadata = { title: 'Market · Vendor portal' };
export default async function Page({ params }) {
  const { id } = await params;
  return <VendorMarket id={id} />;
}
