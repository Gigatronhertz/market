import Link from 'next/link';
import NewsletterForm from './NewsletterForm';

// Footer (WEB-02, WEB-34), laid out as the V1 SiteFooter design: newsletter signup on top,
// then the brand, social links, page links and contact details, and the terms and liability disclaimer.
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="ds-wrap">
        <div className="ds-foot-top">
          <div style={{ maxWidth: 460 }}>
            <span className="t">Hear when market day lands in your city</span>
            <span style={{ fontSize: 15, lineHeight: 1.5 }}>One email per market. Unsubscribe any time.</span>
          </div>
          <NewsletterForm />
        </div>
        <div className="ds-foot-grid">
          <div>
            <span className="brand">Naija Market Day</span>
            <span style={{ lineHeight: 1.55, maxWidth: 280 }}>Africa&apos;s largest bustling market in North America. Free and open to everyone.</span>
            <div className="ds-social">
              <a href="https://www.instagram.com/naijamarketday/" target="_blank" rel="noopener" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><path d="M17.5 6.5h.01" /></svg>
              </a>
              <a href="https://www.youtube.com/watch?v=hlmbH9VEc8Y" target="_blank" rel="noopener" aria-label="YouTube">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" /><path d="m10 15 5-3-5-3z" /></svg>
              </a>
            </div>
          </div>
          <div>
            <h4>Explore</h4>
            <Link href="/about">About us</Link>
            <Link href="/markets">Upcoming markets</Link>
            <Link href="/past-markets">Past markets</Link>
            <Link href="/directory">Directory</Link>
            <Link href="/market-square">Online Stores</Link>
            <Link href="/news">Blog</Link>
            <Link href="/events">Events</Link>
          </div>
          <div>
            <h4>Vendors</h4>
            <Link href="/login?as=vendor">Vendor sign in</Link>
            <Link href="/markets">Apply to a market</Link>
            <Link href="/open-store">Open an online store</Link>
            <Link href="/resources">Vendor resources</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <a href="mailto:hello@naijamarketday.com">hello@naijamarketday.com</a>
            <span>Canada, touring nationwide</span>
            <Link href="/contact">Contact form and FAQ</Link>
            <Link href="/login?as=buyer">User sign in</Link>
          </div>
        </div>
        <div className="ds-foot-note">
          <span style={{ maxWidth: 720 }}>Naija Market Day is not liable for transactions between buyers and vendors. Payment and delivery are arranged with the vendor.</span>
          <span style={{ display: 'flex', gap: 16 }}><Link href="/terms">Terms</Link><Link href="/terms#disclaimer">Liability disclaimer</Link></span>
        </div>
      </div>
    </footer>
  );
}
