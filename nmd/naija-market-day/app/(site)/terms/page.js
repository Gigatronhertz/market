import { serverGet } from '@/lib/server-api';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Terms and disclaimer · Naija Market Day' };

// Liability disclaimer (WEB-02, WEB-27). The text is edited in Admin > Settings.
export default async function Terms() {
  const s = (await serverGet('/settings/public')) || {};
  return (
    <section className="section-tight">
      <div className="section-head"><h1>Terms and disclaimer</h1></div>
      <p id="disclaimer" style={{ lineHeight: 1.7, maxWidth: 720 }}>{s.disclaimer || 'Naija Market Day is not liable for transactions between buyers and vendors.'}</p>
      <p className="muted" style={{ maxWidth: 720 }}>Booth fees are non-refundable after payment unless we decline your application. Each market publishes its own event terms before you pay.</p>
    </section>
  );
}
