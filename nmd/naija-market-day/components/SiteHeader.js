'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

// Public header (WEB-01, WEB-04): the navigation from the Navigation Map, and two sign-in buttons.
// Styled from the V1 SiteHeader design: awning stripe, wordmark, underline bar on the current page.
export const NAV = [
  ['/', 'Home'],
  ['/markets', 'Upcoming Markets'],
  ['/past-markets', 'Past Markets'],
  ['/directory', 'Directory'],
  ['/market-square', 'Online Stores'],
  ['/news', 'Blog'],
  ['/events', 'Events'],
  ['/resources', 'Vendor Resources'],
  ['/contact', 'Contact'],
];

export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    api('/auth/me').then((r) => setUser(r.user)).catch(() => setUser(null));
  }, []);

  useEffect(() => { setOpen(false); }, [path]);

  const roles = (user && user.roles) || [];
  const dashboard = roles.includes('vendor') ? '/vendor' : roles.includes('admin') || roles.includes('staff') ? '/admin' : '/buyer';

  return (
    <header className={'site-header' + (open ? ' open' : '')}>
      <div className="wrap bar">
        <Link className="logo" href="/" aria-label="Naija Market Day home">Naija Market Day</Link>
        <nav className="nav" aria-label="Main">
          {NAV.map(([href, label]) => (
            <Link key={href} className={'link' + (path === href ? ' on' : '')} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>
          ))}
          {user ? (
            <Link className="cta" href={dashboard}>My dashboard</Link>
          ) : (
            <>
              <Link className="cta ghost" href="/login?as=vendor">Vendor sign in</Link>
              <Link className="cta" href="/login?as=buyer">User sign in</Link>
            </>
          )}
        </nav>
        <button className="menu-btn" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}><span /></button>
      </div>
    </header>
  );
}
