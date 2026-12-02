'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section } from '@/components/admin/ui';
import MarketForm from '@/components/admin/MarketForm';
import { useToast } from '@/components/Toast';

export default function NewMarket() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const save = async (values) => {
    setBusy(true);
    try {
      const m = await api('/admin/markets', { method: 'POST', body: values });
      toast('Market created as a draft. Add booths and publish when ready.');
      router.push('/admin/markets/' + m.id);
    } catch (e) { toast(e.message, true); }
    setBusy(false);
  };
  return (
    <>
      <PageHead title="New market" text="Created as a draft. It stays hidden from the public until you publish it." />
      <Section><MarketForm onSave={save} saveLabel="Create draft" busy={busy} /></Section>
    </>
  );
}
