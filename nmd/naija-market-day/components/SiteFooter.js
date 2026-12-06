import Link from 'next/link';
import NewsletterForm from './NewsletterForm';

// Footer (WEB-02): newsletter signup, social links, contact details, and the terms and disclaimer link.
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Link className="logo" href="/" style={{ color: '#fff' }}>
              <span className="logo-mark" style={{ background: 'var(--mint)', color: 'var(--ink)' }}>N</span>Naija Market Day
            </Link>
            <p style={{ lineHeight: 1.6, margin: '16px 0 18px', maxWidth: 320 }}>The travelling African market in North America. Free and open to the public.</p>
            <a href="https://www.instagram.com/naijamarketday" style={{ color: 'var(--mint)', fontWeight: 600 }}>@naijamarketday on Instagram</a>
          </div>
          <div><h4>Explore</h4><Link href="/markets">Upcoming markets</Link><Link href="/past-markets">Past markets</Link><Link href="/directory">Directory</Link><Link href="/market-square">Online stores</Link><Link href="/open-store">Open an online store</Link></div>
          <div><h4>Community</h4><Link href="/news">Blog</Link><Link href="/events">Events</Link><Link href="/resources">Vendor resources</Link><Link href="/contact">Contact</Link></div>
          <div>
            <h4>Newsletter</h4>
            <NewsletterForm />
          </div>
        </div>
        <div className="foot-note">
          <span>Naija Market Day does not take payment for goods. Buyers and vendors arrange payment directly. <Link href="/terms" style={{ display: 'inline', color: '#9DBBAA' }}>Terms and disclaimer</Link></span>
          <span><Link href="/login?as=vendor" style={{ display: 'inline', color: '#9DBBAA' }}>Vendor sign in</Link> · <Link href="/login?as=buyer" style={{ display: 'inline', color: '#9DBBAA' }}>User sign in</Link></span>
        </div>
      </div>
    </footer>
  );
}
