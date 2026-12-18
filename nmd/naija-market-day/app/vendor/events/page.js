import { redirect } from 'next/navigation';
// Events now lives under Find markets, inside the vendor portal.
export default function Page() { redirect('/vendor/markets'); }
