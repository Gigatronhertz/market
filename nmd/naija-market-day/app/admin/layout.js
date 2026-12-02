import AdminShell from '@/components/admin/AdminShell';

export const metadata = { title: 'Admin · Naija Market Day' };
export const dynamic = 'force-dynamic';

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
