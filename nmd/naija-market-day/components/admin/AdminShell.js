'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { isDemoActive, onDemoChange } from '../../lib/demo-mode';

// Admin side menu, in the order of the Navigation Map. Check-in staff see only the check-in screen (ADM-64).
const MENU = [
  ['Overview', [['/admin', 'Dashboard'], ['/admin/reports', 'Reports']]],
  ['Events', [['/admin/markets', 'Markets'], ['/admin/applications', 'Applications'], ['/admin/applications/unfinished', 'Unfinished applications'], ['/admin/booths', 'Booths and waitlist'], ['/admin/guests', 'Guests'], ['/admin/checkin', 'Check-in'], ['/admin/payments', 'Payments'], ['/admin/directory', 'Directory']]],
  ['Business', [['/admin/marketplace', 'Marketplace'], ['/admin/messaging', 'Messaging'], ['/admin/banners', 'Banner ads'], ['/admin/content', 'Site content']]],
  ['System', [['/admin/users', 'Users'], ['/admin/activity', 'Activity'], ['/admin/settings', 'Settings']]],
];

export default function AdminShell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(undefined);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    setDemo(isDemoActive());
    return onDemoChange(setDemo);
  }, []);

  useEffect(() => {
    if (path === '/admin/login') { setUser(null); return; }
    api('/auth/me').then((r) => {
      if (!r.user) { router.replace('/admin/login?next=' + encodeURIComponent(path || '/admin')); return; }
      const roles = r.user.roles || [];
      if (!roles.includes('admin') && !roles.includes('staff')) {
        router.replace('/admin/login?next=' + encodeURIComponent(path || '/admin'));
        return;
      }
      if (!roles.includes('admin') && !(path === '/admin/checkin' || path === '/admin/login')) {
        router.replace('/admin/checkin');
        return;
      }
      setUser(r.user);
    }).catch(() => router.replace('/admin/login'));
  }, [path, router]);

  // The login screen has no menu.
  if (path === '/admin/login') return <main id="main" className="wrap" style={{ padding: '56px 16px' }}>{children}</main>;
  if (!user) return <div className="shell dk ref"><main className="main"><p className="muted">Loading the admin panel...</p></main></div>;

  const isAdmin = (user?.roles || []).includes('admin');
  const groups = isAdmin ? MENU : [['Check-in', [['/admin/checkin', 'Check-in']]]];
  const isOn = (href) => (href === '/admin' ? path === '/admin' : path === href || path?.startsWith(href + '/'));

  return (
    <div className="shell dk ref">
      <nav className="side" aria-label="Admin sections">
        <Link className="brand" href="/"><span className="logo-mark">N</span>NMD Admin</Link>
        {groups.map(([label, items]) => (
          <div key={label}>
            <div className="sect">{label}</div>
            {items.map(([href, text]) => (
              <Link key={href} href={href} className={isOn(href) ? 'on' : ''}><span>{text}</span></Link>
            ))}
          </div>
        ))}
        <div className="who">
          <div>{user.name || user.email}<div className="muted" style={{ fontSize: 12 }}>{isAdmin ? 'Admin' : 'Check-in staff'}</div></div>
          <button className="btn ghost small-btn" type="button" onClick={async () => {
            await api('/auth/logout', { method: 'POST' }).catch(() => {});
            router.push('/admin/login');
          }}>Sign out</button>
        </div>
      </nav>
      <main className="main" id="main" style={{ padding: '28px 32px', maxWidth: 1200 }}>{children}</main>
      {demo && (
        <div role="status" style={{ position: 'fixed', left: 12, right: 12, bottom: 12, zIndex: 50, background: '#1d2939', color: '#fff', borderRadius: 12, padding: '12px 16px', fontSize: 14, boxShadow: '0 6px 24px rgba(0,0,0,.2)' }}>
          <strong>Demo view.</strong> The live API is not reachable, so this screen shows sample data. Changes are not saved.
        </div>
      )}
    </div>
  );
}
