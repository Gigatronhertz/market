import UnsubscribeButton from '@/components/UnsubscribeButton';

export const metadata = { title: 'Unsubscribe · Naija Market Day' };

// Every newsletter email links here (GEN-12, WEB-34). No sign-in needed.
export default async function Unsubscribe({ searchParams }) {
  const sp = await searchParams;
  return <UnsubscribeButton token={typeof sp?.t === 'string' ? sp.t : ''} />;
}
