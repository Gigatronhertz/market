'use client';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { PageHead, Section, Table, Status, Field, MarketSelect, useData, useRun, fmtDateTime, inputStyle } from '@/components/admin/ui';

// Check-in screen for staff and admins (ADM-29 to ADM-35). Staff see only their assigned markets.
export default function CheckinPage() {
  const markets = useData('/staff/markets');
  const [market, setMarket] = useState('');
  const [tab, setTab] = useState('scan');
  const [me, setMe] = useState(null);

  useEffect(() => { api('/auth/me').then((r) => setMe(r.user)).catch(() => {}); }, []);
  useEffect(() => { if (!market && markets.data?.[0]) setMarket(String(markets.data[0].id)); }, [markets.data, market]);

  const isAdmin = (me?.roles || []).includes('admin');
  const tabs = [['scan', 'Scan and check in'], ['lookup', 'Look up'], ['walkin', 'Walk-in'], ...(isAdmin ? [['attendance', 'Vendor attendance']] : [])];

  return (
    <>
      <PageHead title="Check-in" text="Scan a guest or vendor QR code, or find someone by name. Check-in is recorded once."
        actions={<MarketSelect value={market} onChange={setMarket} markets={markets.data} />} />
      {!market ? <p className="muted">No market is open for check-in. Ask an admin to assign you to a market.</p> : (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {tabs.map(([k, label]) => (
              <button key={k} type="button" className={tab === k ? 'btn btn-ink small-btn' : 'btn ghost small-btn'} onClick={() => setTab(k)}>{label}</button>
            ))}
          </div>
          {tab === 'scan' && <Scan market={market} />}
          {tab === 'lookup' && <Lookup market={market} />}
          {tab === 'walkin' && <Walkin market={market} />}
          {tab === 'attendance' && isAdmin && <Attendance market={market} />}
        </>
      )}
    </>
  );
}

function Scan({ market }) {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [live, setLive] = useState(false);
  const [note, setNote] = useState('');
  const video = useRef(null);
  const stream = useRef(null);
  const supported = typeof window !== 'undefined' && 'BarcodeDetector' in window;

  const lookup = async (value) => {
    const trimmed = String(value || '').trim();
    if (!trimmed) return;
    try {
      const r = await api('/staff/scan', { method: 'POST', body: { market_id: market, code: trimmed } });
      setResult({ ...r, code: trimmed });
      setNote('');
    } catch (e) { setNote(e.message); }
  };

  useEffect(() => {
    if (!live || !supported) return undefined;
    let timer;
    let stopped = false;
    const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then((s) => {
      stream.current = s;
      if (video.current) { video.current.srcObject = s; video.current.play(); }
      const tick = async () => {
        if (stopped || !video.current) return;
        try {
          const codes = await detector.detect(video.current);
          if (codes.length) { lookup(codes[0].rawValue); setLive(false); return; }
        } catch { /* keep scanning */ }
        timer = setTimeout(tick, 400);
      };
      tick();
    }).catch(() => { setNote('The camera is not available. Type the code instead.'); setLive(false); });
    return () => { stopped = true; clearTimeout(timer); if (stream.current) stream.current.getTracks().forEach((t) => t.stop()); };
  }, [live, supported]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
      <Section title="Scanner">
        {supported ? (
          <>
            <video ref={video} playsInline muted style={{ width: '100%', borderRadius: 12, background: '#111', minHeight: live ? 240 : 0 }} />
            <button className={live ? 'btn ghost' : 'btn btn-ink'} type="button" style={{ marginTop: 10 }} onClick={() => setLive(!live)}>{live ? 'Stop camera' : 'Start camera'}</button>
          </>
        ) : <p className="muted">This browser cannot read QR codes with the camera. Type the code on the right, or use Look up.</p>}
      </Section>
      <Section title="Type or paste a code">
        <form onSubmit={(e) => { e.preventDefault(); lookup(code); setCode(''); }} style={{ display: 'grid', gap: 10 }}>
          <Field label="QR code text" hint="For example NMD-G-... for a guest or NMD-V-... for a vendor."><input style={inputStyle} value={code} onChange={(e) => setCode(e.target.value)} /></Field>
          <button className="btn ghost" type="submit">Look up code</button>
        </form>
        {note && <p role="status" style={{ color: '#b42318' }}>{note}</p>}
        {result && <ScanResult result={result} market={market} onDone={() => setResult(null)} />}
      </Section>
    </div>
  );
}

function ScanResult({ result, market, onDone }) {
  const run = useRun(null);
  const [busy, setBusy] = useState(false);
  const act = async (path, okMessage) => {
    setBusy(true);
    await run(() => api(path, { method: 'POST', body: { market_id: market, code: result.code } }), okMessage);
    setBusy(false);
    onDone();
  };
  const ok = result.result && !['unknown', 'wrong_market', 'duplicate'].includes(result.result);
  return (
    <div className="card" style={{ marginTop: 16, padding: 16 }} role="status">
      <p style={{ margin: '0 0 6px', fontWeight: 700 }}>{result.name || result.message}</p>
      <p className="muted" style={{ margin: '0 0 12px' }}>{result.message}</p>
      {result.booth && <p style={{ margin: '0 0 12px' }}>Booth: <strong>{result.booth}</strong></p>}
      {ok && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {!result.checked_in && <button className="btn btn-ink" type="button" disabled={busy} onClick={() => act('/staff/checkin', 'Checked in.')}>Check in</button>}
          {result.kind === 'vendor' && <button className="btn ghost" type="button" disabled={busy} onClick={() => act('/staff/checkout', 'Checked out.')}>Check out</button>}
          <button className="btn ghost" type="button" onClick={onDone}>Clear</button>
        </div>
      )}
    </div>
  );
}

function Lookup({ market }) {
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const rows = useData(term ? `/staff/lookup?market_id=${market}&q=${encodeURIComponent(term)}` : null);
  const run = useRun(rows.reload);
  return (
    <Section title="Look up by name or email">
      <form onSubmit={(e) => { e.preventDefault(); setTerm(q); }} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <input style={{ ...inputStyle, flex: 1 }} placeholder="Name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn ghost" type="submit">Search</button>
      </form>
      <Table
        cols={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'kind', label: 'Type', render: (r) => (r.kind === 'vendor' ? 'Vendor' : 'Guest') },
          { key: 'checked_in', label: 'Attendance', render: (r) => <Status value={r.checked_in ? 'checked_in' : 'not_arrived'} /> },
          { key: 'act', label: '', render: (r) => (r.checked_in ? '' : <button className="btn btn-ink small-btn" type="button" onClick={() => run(() => api('/staff/checkin', { method: 'POST', body: { market_id: market, code: r.code } }), 'Checked in.')}>Check in</button>) },
        ]}
        rows={rows.data || []}
        empty={term ? 'No match. Try another spelling.' : 'Search to find someone.'}
      />
    </Section>
  );
}

function Walkin({ market }) {
  const [v, setV] = useState({ name: '', email: '', phone: '', guests_count: 1 });
  const run = useRun(null);
  return (
    <Section title="Register a walk-in">
      <p className="muted" style={{ marginTop: 0 }}>Register someone at the entrance. They are marked as checked in straight away.</p>
      <form onSubmit={(e) => { e.preventDefault(); run(() => api('/staff/walkin', { method: 'POST', body: { ...v, market_id: market } }), 'Walk-in checked in.').then(() => setV({ name: '', email: '', phone: '', guests_count: 1 })); }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'end' }}>
        <Field label="Name"><input required style={inputStyle} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <Field label="Email (optional)"><input type="email" style={inputStyle} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
        <Field label="Phone (optional)"><input style={inputStyle} value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /></Field>
        <Field label="People"><input type="number" min="1" max="10" style={inputStyle} value={v.guests_count} onChange={(e) => setV({ ...v, guests_count: e.target.value })} /></Field>
        <div><button className="btn btn-ink" type="submit">Check in walk-in</button></div>
      </form>
    </Section>
  );
}

// Admin view: every approved vendor's attendance, with a manual toggle to correct missed scans (ADM-34, ADM-35).
function Attendance({ market }) {
  const rows = useData('/admin/markets/' + market + '/attendance');
  const run = useRun(rows.reload);
  const data = rows.data || [];
  const noShows = data.filter((a) => a.attendance === 'no_show');
  const set = (id, status) => {
    const reason = status === 'checked_in' ? (window.prompt('Why are you correcting this? (for the record)', 'Missed scan') || '') : '';
    run(() => api(`/admin/applications/${id}/attendance`, { method: 'POST', body: { status, reason } }), 'Attendance updated and recorded.');
  };
  return (
    <>
      <Section title={`No-shows (${noShows.length})`}>
        <p className="muted" style={{ marginTop: 0 }}>Vendors who registered and were never checked in. Mark them as checked in if the scan was missed.</p>
        <Table cols={[{ key: 'business', label: 'Business' }, { key: 'owner_email', label: 'Vendor email' }, { key: 'booth', label: 'Booth' }]} rows={noShows} empty="No no-shows for this market." />
      </Section>
      <Section title="All approved vendors">
        <Table
          cols={[
            { key: 'business', label: 'Business' },
            { key: 'owner_email', label: 'Vendor email' },
            { key: 'booth', label: 'Booth' },
            { key: 'attendance', label: 'Attendance', render: (a) => <Status value={a.attendance} /> },
            { key: 'change', label: 'Change to', render: (a) => (
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['not_arrived', 'checked_in', 'checked_out', 'no_show'].filter((s) => s !== a.attendance).map((s) => (
                  <button key={s} className="btn ghost small-btn" type="button" onClick={() => set(a.id, s)}>{s.replace(/_/g, ' ')}</button>
                ))}
              </span>) },
          ]}
          rows={data}
          empty="No approved vendors for this market yet."
        />
      </Section>
    </>
  );
}
