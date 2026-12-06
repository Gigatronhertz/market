import SellWizard from '@/components/SellWizard';
import { serverGet } from '@/lib/server-api';

export const metadata = { title: 'Sell on NMD · Naija Market Day' };

// Four steps: business, documents, booth and payment, review. Same as the mockup's onboarding page.
export default async function Sell({ searchParams }) {
  const sp = await searchParams;
  const str = (k) => (typeof sp?.[k] === 'string' ? sp[k] : '');
  const resume = { id: Number(str('application')) || 0, token: str('t'), sessionId: str('session_id'), cancelled: !!str('cancelled') };
  const markets = (await serverGet('/markets')) || [];
  const open = markets.filter((m) => m.effective_status === 'published');
  const settings = (await serverGet('/settings/public')) || {};
  return (
    <SellWizard
      markets={open}
      categories={settings.categories || []}
      presetMarket={typeof sp?.market === 'string' ? sp.market : ''}
      presetEmail={typeof sp?.email === 'string' ? sp.email : ''}
      resume={resume.id || resume.cancelled ? resume : null}
    />
  );
}
