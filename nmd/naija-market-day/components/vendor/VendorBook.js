'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { fmtDate, money } from '../../lib/format';
import { useToast } from '../Toast';
import FloorPlan from '../FloorPlan';
import PhotoConsent from '../PhotoConsent';
import Select from '@/components/Select';
import { Hello, Card, Trouble, Ico, StatusPill } from '../dash/Dash';

// Booking a booth from inside the vendor portal: business and booth category, documents (food only),
// booth on the map with the terms, payment, done. Same API as the public Sell flow, but the vendor
// stays in /vendor the whole time, and Stripe sends them back here after paying.
const STEPS = ['Business and category', 'Documents', 'Booth and payment', 'Done'];
const OPEN_STATUSES = ['draft', 'waitlisted', 'offered'];
const BIZ_CATEGORIES = [['food', 'Food'], ['fashion', 'Fashion'], ['clothing', 'Clothing'], ['music', 'Music'], ['beauty', 'Beauty'], ['jewellery', 'Jewellery'], ['crafts', 'Crafts'], ['art', 'Art'], ['services', 'Services'], ['other', 'Other']];
const FIX_LABEL = { contact_person: 'Contact person', phone: 'Phone', city: 'City' };
const TYPE_LABEL = { standard: 'Standard', premium: 'Premium', corporate: 'Corporate', food_truck: 'Food truck' };

export default function VendorBook({ marketId }) {
  const toast = useToast();
  const [market, setMarket] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [app, setApp] = useState(null);
  const [step, setStep] = useState(0); // 0 while loading
  const [booths, setBooths] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const createdBiz = useRef(null); // a new business made on this screen, so a retry does not add it twice

  const category = categories.find((c) => c.key === app?.category) || null;

  async function loadBooths(a) {
    setBooths(await api('/apply/' + a.id + '/booths'));
  }

  async function load() {
    setLoadError(''); setStep(0);
    try {
      const [m, biz, settings, mine] = await Promise.all([
        api('/markets/' + marketId),
        api('/vendor/businesses').catch(() => []),
        api('/settings/public').catch(() => ({})),
        api('/vendor/applications').catch(() => []),
      ]);
      setMarket(m); setBusinesses(biz || []); setCategories(settings.categories || []);
      const p = new URLSearchParams(window.location.search);
      const backId = Number(p.get('application')) || 0;
      const sessionId = p.get('session_id');
      if (p.get('cancelled')) toast('Payment was cancelled. Your booth is still held for a few minutes.', true);
      if (backId || p.get('cancelled')) window.history.replaceState(null, '', `/vendor/markets/${marketId}/book`);
      if (backId && sessionId) {
        await api('/apply/' + backId + '/payment/confirm', { method: 'POST', body: { session_id: sessionId } }).catch((e) => toast(e.message, true));
      }
      const existing = backId
        ? { id: backId }
        : (mine || []).find((a) => String(a.market_id) === String(marketId) && OPEN_STATUSES.includes(a.status) && a.payment_status !== 'paid')
          || (mine || []).find((a) => String(a.market_id) === String(marketId) && a.payment_status === 'paid');
      if (existing) {
        const a = await api('/apply/' + existing.id);
        setApp(a);
        if (a.payment_status === 'paid') { setStep(4); return; }
        if (a.step === 'details' || a.step === 'category' || !a.business || !a.category) { setStep(1); return; }
        await loadBooths(a);
        setStep(3);
        return;
      }
      setStep(1);
    } catch (e) {
      setLoadError(e.message);
    }
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [marketId]);

  async function run(fn) {
    setBusy(true); setError('');
    try { await fn(); } catch (e) { setError(e.message); toast(e.message, true); }
    setBusy(false);
  }

  function saveBusiness(f) {
    return run(async () => {
      let a = app;
      if (!a) a = (await api('/apply/start', { method: 'POST', body: { market_id: Number(marketId) } })).application;
      // A new business is saved to My businesses first, so it never overwrites one already on this booking.
      let bizId = f.business_id ? Number(f.business_id) : null;
      if (bizId && f.fix) {
        // Fill in the details this saved business was missing, so the booking can go through.
        const b = businesses.find((x) => x.id === bizId) || {};
        const { id, subscription, ...rest } = b;
        const saved = await api('/vendor/businesses/' + bizId, { method: 'PUT', body: { ...rest, ...f.fix } });
        setBusinesses((list) => list.map((x) => (x.id === bizId ? { ...x, ...saved } : x)));
      }
      if (!bizId) bizId = createdBiz.current || (createdBiz.current = (await api('/vendor/businesses', { method: 'POST', body: f.business })).id);
      const who = { business_id: bizId };
      await api('/apply/' + a.id, { method: 'PUT', body: { ...who, complete_step: 'details' } });
      a = await api('/apply/' + a.id, { method: 'PUT', body: { category: f.category, answers: f.answers, complete_step: 'category' } });
      setApp(a);
      const cat = categories.find((c) => c.key === a.category);
      if (cat?.food) { setStep(2); return; }
      await loadBooths(a);
      setStep(3);
    });
  }

  function saveDocument(file, expires) {
    return run(async () => {
      if (file) {
        if (file.size > 8 * 1024 * 1024) throw new Error('That file is over 8 MB.');
        const data_url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
        await api('/apply/' + app.id + '/documents', { method: 'POST', body: { kind: 'food_certificate', filename: file.name, data_url, expires_on: expires || null } });
      }
      await loadBooths(app);
      setStep(3);
    });
  }

  function payBooth(boothId, accepted, photo) {
    return run(async () => {
      if (!boothId) throw new Error('Choose a booth on the map.');
      if (!accepted) throw new Error('Tick to accept the event terms.');
      if (photo !== 'yes' && photo !== 'no') throw new Error('Choose yes or no for booth photos.');
      let a = await api('/apply/' + app.id + '/booth', { method: 'POST', body: { booth_id: Number(boothId) } });
      a = await api('/apply/' + a.id + '/terms', { method: 'POST', body: { accepted: true, photo_consent: photo === 'yes' } });
      setApp(a);
      const r = await api('/apply/' + a.id + '/pay', { method: 'POST', body: { from: 'vendor' } });
      if (r.redirect) { window.location.href = r.redirect; return; }
      setApp(await api('/apply/' + a.id));
      setStep(4);
      toast('Booth fee paid. Your application is under review.');
    });
  }

  if (loadError) {
    return (
      <div className="zk dsx">
        <p style={{ margin: 0 }}><Link href={`/vendor/markets/${marketId}`}>← Back to the market</Link></p>
        <Trouble message={loadError} onRetry={load} />
      </div>
    );
  }
  if (!step || !market) return <p className="muted">Loading booking...</p>;

  return (
    <div className="zk dsx">
      <p style={{ margin: 0 }}><Link href={`/vendor/markets/${marketId}`}>← Back to {market.name}</Link></p>
      <Hello kicker="Book a booth" title={market.name} sub={`${market.city} · ${fmtDate(market.date)}${market.venue ? ' · ' + market.venue : ''}`} />
      <div className="dsx-wizard">
        <Card>
          <ol className="dsx-wsteps">
            {STEPS.map((label, i) => (
              <li key={label} className={step === i + 1 ? 'cur' : step > i + 1 ? 'done' : ''}>
                <span className="n">{step > i + 1 ? <Ico name="check" size={14} /> : i + 1}</span>{label}
              </li>
            ))}
          </ol>
        </Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          {error && <div className="alert bad" role="alert">{error}</div>}
          {step === 1 && !market.applications_open && !app && <Card><p style={{ margin: 0 }}>Booking is not open for this market right now. <Link href="/vendor/markets">See other markets</Link>.</p></Card>}
          {step === 1 && (market.applications_open || app) && <StepBusiness businesses={businesses} categories={categories} app={app} busy={busy} onSubmit={saveBusiness} />}
          {step === 2 && <StepDocuments busy={busy} onBack={() => setStep(1)} onSubmit={saveDocument} />}
          {step === 3 && <StepBooth booths={booths} category={category} market={app?.market || market} busy={busy} onBack={() => setStep(category?.food ? 2 : 1)} onSubmit={payBooth} />}
          {step === 4 && app && <StepDone app={app} />}
        </div>
      </div>
    </div>
  );
}

function StepBusiness({ businesses, categories, app, busy, onSubmit }) {
  const [bizId, setBizId] = useState(app?.business?.id ? String(app.business.id) : businesses[0] ? String(businesses[0].id) : 'new');
  const [cat, setCat] = useState(app?.category || categories[0]?.key || 'standard');
  const chosenBiz = businesses.find((b) => String(b.id) === bizId);
  const missing = chosenBiz ? ['contact_person', 'phone', 'city'].filter((k) => !chosenBiz[k]) : [];
  const chosenCat = categories.find((c) => c.key === cat);
  return (
    <form className="dsx-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={(e) => {
      e.preventDefault();
      const f = e.currentTarget;
      const answers = {};
      for (const q of chosenCat?.questions || []) answers[q.key] = f.elements['q_' + q.key]?.value || '';
      const business = bizId === 'new' ? {
        name: f.elements.b_name.value, category: f.elements.b_category.value, contact_person: f.elements.b_contact.value,
        phone: f.elements.b_phone.value, city: f.elements.b_city.value, description: f.elements.b_about.value,
      } : null;
      const fix = missing.length ? Object.fromEntries(missing.map((k) => [k, f.elements['fix_' + k].value])) : null;
      onSubmit({ business_id: bizId === 'new' ? null : bizId, business, fix, category: cat, answers });
    }}>
      <div className="dsx-card-head" style={{ marginBottom: 0 }}><h2>Which business is trading?</h2></div>
      <div className="dsx-opts">
        {businesses.map((b) => (
          <label key={b.id} className={'dsx-opt' + (bizId === String(b.id) ? ' on' : '')}>
            <input type="radio" name="biz" checked={bizId === String(b.id)} onChange={() => setBizId(String(b.id))} />
            <span><b>{b.name}</b><span>{[b.contact_person, b.city].filter(Boolean).join(' · ') || 'Saved business'}</span></span>
          </label>
        ))}
        <label className={'dsx-opt' + (bizId === 'new' ? ' on' : '')}>
          <input type="radio" name="biz" checked={bizId === 'new'} onChange={() => setBizId('new')} />
          <span><b>A new business</b><span>Add its details here</span></span>
        </label>
      </div>
      {missing.length > 0 && (
        <div className="dsx-card dsx-cream" style={{ boxShadow: 'none', padding: 16 }}>
          <p style={{ margin: '0 0 10px' }}>Add the missing details for {chosenBiz.name}. They are saved to My businesses too.</p>
          <div className="grid grid-3">
            {missing.map((k) => (
              <div className="field" key={bizId + k}><label>{FIX_LABEL[k]}</label><input name={'fix_' + k} type={k === 'phone' ? 'tel' : 'text'} required /></div>
            ))}
          </div>
        </div>
      )}
      {bizId === 'new' && (
        <div className="grid grid-2">
          <div className="field"><label>Business name</label><input name="b_name" required /></div>
          <div className="field"><label>What it sells</label><Select name="b_category">{BIZ_CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></div>
          <div className="field"><label>Contact person</label><input name="b_contact" required /></div>
          <div className="field"><label>Phone</label><input name="b_phone" type="tel" required /></div>
          <div className="field"><label>City</label><input name="b_city" required /></div>
          <div className="field"><label>About the business</label><input name="b_about" placeholder="What do you make or sell?" /></div>
        </div>
      )}

      <div className="dsx-card-head" style={{ marginBottom: 0 }}><h2>Booth category</h2></div>
      <p className="muted" style={{ margin: 0 }}>This sets your booth type and fee.</p>
      <div className="dsx-opts">
        {categories.map((c) => (
          <label key={c.key} className={'dsx-opt' + (cat === c.key ? ' on' : '')}>
            <input type="radio" name="cat" checked={cat === c.key} onChange={() => setCat(c.key)} />
            <span><b>{c.label}{c.food ? ' (food)' : ''}</b><span>{c.note}</span></span>
          </label>
        ))}
      </div>
      {(chosenCat?.questions || []).map((q) => (
        <div className="field" key={cat + q.key}><label>{q.label}{q.required ? ' *' : ''}</label>
          <input name={'q_' + q.key} required={!!q.required} defaultValue={app?.answers?.[q.key] || ''} /></div>
      ))}
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn btn-ink" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save and continue'}</button>
      </div>
    </form>
  );
}

function StepDocuments({ busy, onBack, onSubmit }) {
  return (
    <form className="dsx-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={(e) => {
      e.preventDefault();
      onSubmit(e.currentTarget.doc.files[0], e.currentTarget.expires.value);
    }}>
      <div className="dsx-card-head" style={{ marginBottom: 0 }}><h2>Food certificate</h2></div>
      <p className="muted" style={{ margin: 0 }}>Food sellers need a valid city food certificate before paying. If you already saved one under My businesses, continue without a file.</p>
      <div className="field"><label>Certificate (PDF or image, 8 MB max)</label><input name="doc" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" /></div>
      <div className="field"><label>Expiry date</label><input name="expires" type="date" /></div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button className="btn ghost" type="button" onClick={onBack}>Back</button>
        <button className="btn btn-ink" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Continue'}</button>
      </div>
    </form>
  );
}

function StepBooth({ booths, category, market, busy, onBack, onSubmit }) {
  const [sel, setSel] = useState(null);
  const [accepted, setAccepted] = useState(false);
  const [photo, setPhoto] = useState('');
  const type = category?.booth_type;
  const fits = (b) => !type || b.type === type;
  const free = booths.filter((b) => b.status === 'available' && fits(b));
  return (
    <div className="dsx-grid2">
      <Card title="Choose your booth" action={<span className="muted small">{free.length} free for {category?.label || 'your category'}</span>}>
        {booths.length ? (
          <div className="booth-grid">
            {booths.map((b) => (
              <button key={b.id} type="button" className={'booth' + (sel?.id === b.id ? ' sel' : '') + ' t-' + (b.type || 'standard')}
                disabled={b.status !== 'available' || !fits(b)} onClick={() => setSel(b)} aria-pressed={sel?.id === b.id} aria-label={`Booth ${b.number}, ${b.tier}, ${money(b.price_cents)}`}>
                <div className="num">{b.number}</div>
                <div className="tier">{b.tier} · {TYPE_LABEL[b.type] || 'Standard'}</div>
                <div className="small">{money(b.price_cents)}</div>
                <div className="small muted">{b.status !== 'available' ? 'Taken' : fits(b) ? 'Free' : 'Other category'}</div>
              </button>
            ))}
          </div>
        ) : <p className="muted" style={{ margin: 0 }}>No booths are listed for this market yet.</p>}
        {booths.length > 0 && !free.length && <p className="muted">No {category?.label || ''} booths are free right now. Go back and choose another category.</p>}
        <div style={{ marginTop: 16 }}><FloorPlan url={market?.floor_plan_url} /></div>
      </Card>
      <Card title="Your booth" className="dsx-cream">
        <div className="dsx-sum">
          <div><span>Booth</span><b>{sel ? sel.number : 'None yet'}</b></div>
          <div><span>Zone</span><b>{sel ? sel.tier : '—'}</b></div>
          <div><span>Total</span><b>{sel ? money(sel.price_cents) : '—'}</b></div>
        </div>
        <h3 style={{ margin: '16px 0 8px', font: '800 16px/1.2 var(--font-display)' }}>Event terms</h3>
        <div className="dsx-terms">{market?.terms || 'No terms have been posted for this market yet.'}</div>
        <label className="inline" style={{ alignItems: 'flex-start', margin: '12px 0' }}>
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} /> I accept the event terms. Booth fees are non-refundable after payment unless the application is declined.
        </label>
        <PhotoConsent value={photo} onChange={setPhoto} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', marginTop: 14 }}>
          <button className="btn ghost" type="button" onClick={onBack}>Back</button>
          <button className="btn btn-ink" type="button" disabled={busy || !sel} onClick={() => onSubmit(sel?.id, accepted, photo)}>{busy ? 'Working...' : 'Pay booth fee'}</button>
        </div>
      </Card>
    </div>
  );
}

function StepDone({ app }) {
  return (
    <Card title={app.booth ? `Booth ${app.booth.number} is yours to confirm` : 'Booking saved'} tone="palm">
      <div className="dsx-sum">
        <div><span>Market</span><b>{app.market?.name} · {fmtDate(app.market?.date)}</b></div>
        <div><span>Business</span><b>{app.business?.name || '—'}</b></div>
        <div><span>Booth</span><b>{app.booth ? `${app.booth.number} (${app.booth.tier})` : '—'}</b></div>
        <div><span>Fee</span><b>{app.booth ? money(app.booth.price_cents) : '—'}</b></div>
        <div><span>Status</span><StatusPill status={app.payment_status === 'paid' ? app.status : 'unpaid'} /></div>
      </div>
      <p style={{ margin: '14px 0' }}>The team reviews every application before the booth is confirmed. You get a notification and an email when there is an update, and your QR code shows here once you are approved.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link className="btn btn-gold btn-sm" href={`/vendor/applications/${app.id}`}>Open application</Link>
        <Link className="btn ghost btn-sm" href="/vendor/markets" style={{ background: 'var(--white)' }}>Find more markets</Link>
      </div>
    </Card>
  );
}
