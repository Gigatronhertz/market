import OpenStoreForm from '@/components/OpenStoreForm';
import { serverGet } from '@/lib/server-api';

export const metadata = { title: 'Open an online store · Naija Market Day' };

// Business without a market application: email, business details, plan and card payment (WEB-26, VEN-33).
export default async function OpenStore({ searchParams }) {
  const sp = await searchParams;
  const settings = (await serverGet('/settings/public')) || {};
  return <OpenStoreForm plans={settings.plans || []} disclaimer={settings.disclaimer || ''} cancelled={!!sp?.cancelled} />;
}
