'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import { useToast } from '@/components/Toast';
import { Hello, Card } from '@/components/dash/Dash';

// Browse the marketplace from your account and add items to the cart (BUY-03).
export default function BuyerMarketplace() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  useEffect(() => {
    const t = setTimeout(() => {
      api('/marketplace/listings' + (q ? '?q=' + encodeURIComponent(q) : '')).then(setRows).catch((e) => toast(e.message, true));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  async function add(l) {
    try { await api('/buyer/cart', { method: 'POST', body: { listing_id: l.id, qty: 1 } }); toast('Added to your cart'); }
    catch (e) { toast(e.message, true); }
  }

  return (
    <div className="zk dsx">
      <Hello kicker="Online Stores" title="Find something good" sub="Add items from several vendors. You check out with one vendor at a time, then chat with them.">
        <Link className="btn btn-sm" href="/buyer/messages">Messages</Link>
        <Link className="btn btn-ink btn-sm" href="/buyer/cart">View cart</Link>
      </Hello>
      <Card title="Browse" action={<input type="search" placeholder="Search products" aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 'min(320px, 100%)', height: 42, padding: '0 14px' }} />}>
        {!rows ? <p className="muted" style={{ margin: 0 }}>Loading...</p> : rows.length ? (
          <div className="dsx-products">
            {rows.map((l) => (
              <div key={l.id} className="ds-card ds-product">
                <Link href={`/product/${l.id}`} className="img" aria-label={l.name} style={{ display: 'block', ...(l.photo ? { backgroundImage: `url(${l.photo})` } : {}) }} />
                <div className="b">
                  <Link href={`/product/${l.id}`} className="n" style={{ color: 'var(--ink-900)' }}>{l.name}</Link>
                  <span className="v">{l.vendor_name}{l.vendor_city ? ' · ' + l.vendor_city : ''}</span>
                  <div className="f">
                    <span className="ds-date" style={{ fontSize: 13 }}>{l.sale_price_cents ? <><s style={{ opacity: .6 }}>{money(l.price_cents)}</s> {money(l.sale_price_cents)}</> : money(l.price_cents)}</span>
                    <button className="btn btn-ink btn-sm" type="button" onClick={() => add(l)}>Add to cart</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="muted" style={{ margin: 0 }}>No listings match yet.</p>}
      </Card>
    </div>
  );
}
