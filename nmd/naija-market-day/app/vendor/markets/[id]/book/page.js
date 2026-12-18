import VendorBook from '@/components/vendor/VendorBook';
export const metadata = { title: 'Book a booth · Vendor portal' };
export default async function Page({ params }) {
  const { id } = await params;
  return <VendorBook marketId={id} />;
}
