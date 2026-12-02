'use client';
import { PageHead, Section, Table, useData, fmtDateTime } from '@/components/admin/ui';

// Activity record: who did what and when for key actions (ADM-66).
export default function ActivityPage() {
  const rows = useData('/admin/activity');
  return (
    <>
      <PageHead title="Activity" text="Approvals, declines, refunds, messages and account changes, with the admin and the time." />
      <Section>
        <Table
          cols={[
            { key: 'created_at', label: 'When', render: (r) => fmtDateTime(r.created_at) },
            { key: 'actor', label: 'Who', render: (r) => r.actor_name || r.actor_email || 'System' },
            { key: 'action', label: 'Action', render: (r) => r.action.replace(/[._]/g, ' ') },
            { key: 'detail', label: 'Detail' },
          ]}
          rows={rows.data || []}
          empty="Nothing has been recorded yet."
        />
      </Section>
    </>
  );
}
