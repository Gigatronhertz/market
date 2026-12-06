import SetPasswordForm from '@/components/SetPasswordForm';

export const metadata = { title: 'Set your password · Naija Market Day' };

// Reached from the welcome and password-reset emails (VEN-01, ADM-64, ADM-66). The link carries a one-time token.
export default async function SetPassword({ searchParams }) {
  const sp = await searchParams;
  return <SetPasswordForm token={typeof sp?.t === 'string' ? sp.t : ''} />;
}
