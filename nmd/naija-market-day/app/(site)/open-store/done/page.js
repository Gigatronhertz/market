import { Suspense } from 'react';
import OpenStoreDone from '@/components/OpenStoreDone';

export const metadata = { title: 'Your online store · Naija Market Day' };

export default function Page() {
  return <Suspense fallback={null}><OpenStoreDone /></Suspense>;
}
