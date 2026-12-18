'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { money, fmtDate, fmtDateTime } from '../../lib/format';
import Select from '@/components/Select';

export { money, fmtDate, fmtDateTime };

// Loads an API path. reload() fetches again, e.g. after a save.
export function useData(path) {
  const [data, setData] = useState(undefined);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    if (!path) return;
    api(path).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message));
  }, [path]);
  useEffect(() => { setData(undefined); load(); }, [load]);
  return { data, error, reload: load, loading: data === undefined && !error };
}

// Runs an action, shows the result as a toast, and reloads the data on success.
export function useRun(reload) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return async (fn, okMessage) => {
    setBusy(true);
    try {
      const result = await fn();
      if (okMessage) toast(okMessage);
      if (reload) reload();
      return result;
    } catch (e) {
      toast(e.message, true);
      return null;
    } finally {
      setBusy(false);
    }
  };
}

export function Status({ value, label }) {
  const map = {
    draft: ['Draft', ''], published: ['Published', 'ok'], closed: ['Closed', 'warn'], past: ['Past', ''],
    submitted: ['Submitted', 'info'], under_review: ['Under review', 'warn'], more_info: ['More info requested', 'warn'],
    approved: ['Approved', 'ok'], declined: ['Declined', 'bad'], waitlisted: ['Waitlisted', 'info'], offered: ['Offered', 'info'],
    available: ['Available', 'ok'], reserved: ['Reserved', 'warn'], held: ['Held', 'info'], paid: ['Paid', 'ok'], confirmed: ['Confirmed', 'ok'],
    unpaid: ['Unpaid', ''], pending: ['Pending', 'info'], failed: ['Failed', 'bad'], refunded: ['Refunded', 'warn'], succeeded: ['Paid', 'ok'],
    not_arrived: ['Not arrived', ''], checked_in: ['Checked in', 'ok'], checked_out: ['Checked out', 'info'], no_show: ['No show', 'bad'],
    registered: ['Registered', 'info'], active: ['Active', 'ok'], free_period: ['Free period', 'info'], lapsed: ['Lapsed', 'bad'],
    trial: ['Free period', 'info'], cancelled: ['Cancelled', 'bad'], hidden: ['Hidden', 'bad'], suspended: ['Suspended', 'bad'],
    invited: ['Invited', 'info'], removed: ['Removed', 'bad'], new: ['New', 'info'], handled: ['Handled', 'ok'],
    scheduled: ['Scheduled', 'info'], live: ['Live', 'ok'], ended: ['Ended', ''], yes: ['Yes', 'ok'], no: ['No', ''],
  };
  const [text, kind] = map[value] || [String(value ?? '').replace(/_/g, ' '), ''];
  return <span className={'badge ' + kind}>{label || text}</span>;
}

// A simple table. cols: [{ key, label, render?(row) }]
export function Table({ cols, rows, empty = 'Nothing here yet.' }) {
  if (!rows || !rows.length) return <div className="card"><p className="muted" style={{ margin: 0 }}>{empty}</p></div>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{cols.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i}>
              {cols.map((c) => <td key={c.key} data-label={c.label}>{c.render ? c.render(r) : (r[c.key] ?? '')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Section({ title, actions, children }) {
  return (
    <section className="card" style={{ marginBottom: 20 }}>
      {(title || actions) && (
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 12, flexWrap: 'wrap' }}>
          {title && <h2 style={{ fontSize: 18, margin: 0 }}>{title}</h2>}
          {actions && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

// group: for a set of tick boxes (several choices), which must not sit inside one <label>.
export function Field({ label, children, hint, group = false }) {
  const Tag = group ? 'div' : 'label';
  return (
    <Tag style={{ display: 'grid', gap: 6, fontSize: 14 }} role={group ? 'group' : undefined} aria-label={group ? label : undefined}>
      <span style={{ fontWeight: 600 }}>{label}</span>
      {children}
      {hint && <span className="muted" style={{ fontSize: 12.5 }}>{hint}</span>}
    </Tag>
  );
}

export const inputStyle = { padding: '10px 12px', border: '1.5px solid var(--line)', borderRadius: 10, fontSize: 14, fontFamily: 'inherit', width: '100%', background: 'var(--input-bg, #fff)', color: 'var(--ink)' };

export function Stat({ label, value }) {
  return (
    <div className="card" style={{ padding: 18 }}>
      <div className="l" style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</div>
      <div className="n" style={{ fontSize: 28, fontWeight: 700, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
    </div>
  );
}

// Reads a file into a data URL (for flyers, floor plans, banners and logos).
export function readFile(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Could not read that file.'));
    r.readAsDataURL(file);
  });
}

// Reads a picture for upload, shrunk so its longest side is at most maxSide pixels. Phone photos are often
// 5 to 10 MB; shrinking keeps pages fast and stays under the upload limit. SVG and GIF are kept as they are.
export async function readImage(file, maxSide = 2000) {
  if (!file || !/^image\//.test(file.type)) throw new Error('Choose a picture file (JPG, PNG, WEBP, GIF or SVG).');
  if (/svg|gif/.test(file.type)) return readFile(file);
  const url = await readFile(file);
  const img = await new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error('That picture could not be opened. Try a JPG or PNG.'));
    i.src = url;
  });
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  if (scale === 1 && file.size < 1.5 * 1024 * 1024) return url;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL('image/webp', 0.85);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85);
}

// Market picker used by most admin screens. Lists every market, newest first.
export function MarketSelect({ value, onChange, markets, allowAll = false }) {
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} style={{ ...inputStyle, width: 'auto', minWidth: 260 }}>
      {allowAll && <option value="">All markets</option>}
      {!allowAll && !value && <option value="">Choose a market</option>}
      {(Array.isArray(markets) ? markets : []).filter(Boolean).map((m) => <option key={m.id} value={m.id}>{m.name} · {fmtDate(m.date)}</option>)}
    </Select>
  );
}

export function PageHead({ title, text, actions }) {
  return (
    <div className="pagehead" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
      <div>
        <h1 style={{ fontSize: 28, margin: 0, letterSpacing: '-.02em' }}>{title}</h1>
        {text && <p className="muted" style={{ margin: '6px 0 0' }}>{text}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}
