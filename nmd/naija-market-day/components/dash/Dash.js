import Link from 'next/link';

// Dashboard building blocks in the V1 design (palm, turmeric, garri; display font; lifted cards).
// Shared by the admin home, the vendor overview and the buyer home, so all three feel like the public site.

const PATHS = {
  money: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  store: 'M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  clipboard: 'M9 4h6v3H9zM8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 13l2 2 4-4',
  bag: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
  chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  plus: 'M12 5v14M5 12h14',
  scan: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
  image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M21 15l-5-5L5 21',
  pen: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z',
  check: 'M20 6 9 17l-5-5',
  ticket: 'M3 9a3 3 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z',
  cart: 'M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2M20 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
  arrow: 'M5 12h14M12 5l7 7-7 7',
  spark: 'M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z',
};
export function Ico({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d={PATHS[name] || PATHS.spark} /></svg>;
}

// Greeting band with the woven pattern from the homepage hero.
export function Hello({ kicker, title, sub, children }) {
  return (
    <section className="dsx-hello">
      <div>
        {kicker && <span className="ds-kicker" style={{ fontSize: 14 }}>{kicker}</span>}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="dsx-hello-act">{children}</div>}
    </section>
  );
}

// Progress ring (setup checklist, booths sold, application mix).
export function Ring({ value = 0, total = 1, size = 76, stroke = 9, color = 'var(--palm-600)', label }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <div className="dsx-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ink-100)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray .8s var(--bounce)' }} />
      </svg>
      <span>{label ?? Math.round(pct * 100) + '%'}</span>
    </div>
  );
}

// Headline number card. tone: palm | turmeric | kola | adire | pepper
export function Kpi({ icon, tone = 'palm', label, value, sub, href, ring, alert }) {
  const body = (
    <>
      <div className="dsx-kpi-top">
        <span className={'dsx-chip ' + tone}><Ico name={icon} /></span>
        {ring}
        {alert && <span className="dsx-flag">{alert}</span>}
      </div>
      <div className="dsx-kpi-val">{value}</div>
      <div className="dsx-kpi-lbl">{label}</div>
      {sub && <div className="dsx-kpi-sub">{sub}</div>}
    </>
  );
  return href ? <Link className="dsx-kpi" href={href}>{body}</Link> : <div className="dsx-kpi">{body}</div>;
}

export function Card({ title, action, children, tone, style, className = '' }) {
  return (
    <section className={'dsx-card ' + (tone ? 'dsx-' + tone + ' ' : '') + className} style={style}>
      {(title || action) && (
        <div className="dsx-card-head">
          <h2>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

// Setup checklist as tiles with a ring, instead of rows.
export function Setup({ title, steps }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <section className="dsx-card dsx-setup">
      <div className="dsx-setup-head">
        <Ring value={done} total={steps.length} label={`${done}/${steps.length}`} color="var(--turmeric-500)" />
        <div>
          <h2>{title}</h2>
          <p>{done === steps.length ? 'All done. Nice work.' : `${steps.length - done} step${steps.length - done === 1 ? '' : 's'} left before the season is fully set up.`}</p>
        </div>
      </div>
      <div className="dsx-steps">
        {steps.map((s, i) => {
          const inner = (
            <>
              <span className="n">{s.done ? <Ico name="check" size={16} /> : String(i + 1).padStart(2, '0')}</span>
              <span className="t">{s.label}</span>
              <span className="s">{s.done ? 'Done' : 'Open'}{!s.done && <Ico name="arrow" size={14} />}</span>
            </>
          );
          return s.done
            ? <div key={s.label} className="dsx-step done">{inner}</div>
            : <Link key={s.label} href={s.href} className="dsx-step">{inner}</Link>;
        })}
      </div>
    </section>
  );
}

export function QuickActions({ items }) {
  return (
    <div className="dsx-quick">
      {items.map((q) => (
        <Link key={q.label} href={q.href} className={'dsx-q ' + (q.tone || 'palm')}>
          <span className="dsx-chip"><Ico name={q.icon} size={18} /></span>
          <span>{q.label}</span>
        </Link>
      ))}
    </div>
  );
}

// Activity as a timeline with initials bubbles.
export function Feed({ items, empty = 'Nothing has happened yet.' }) {
  if (!items) return <p className="muted" style={{ margin: 0 }}>Loading...</p>;
  if (!items.length) return <p className="muted" style={{ margin: 0 }}>{empty}</p>;
  return (
    <ol className="dsx-feed">
      {items.map((a, i) => (
        <li key={a.key ?? i}>
          <span className={'dsx-bub t' + (i % 4)}>{a.initial}</span>
          <div><b>{a.title}</b><span>{a.sub}</span></div>
        </li>
      ))}
    </ol>
  );
}

// Grouped bars for a few figures per item (guests per market), with a legend.
export function GroupBars({ rows, keys }) {
  const max = Math.max(1, ...rows.flatMap((r) => keys.map((k) => Number(r[k.key]) || 0)));
  return (
    <div>
      <div className="dsx-legend">{keys.map((k) => <span key={k.key}><i style={{ background: k.color }} />{k.label}</span>)}</div>
      <div className="dsx-gbars">
        {rows.map((r, i) => (
          <div key={r.id ?? i} className="dsx-gbar">
            <div className="bars">
              {keys.map((k) => {
                const v = Number(r[k.key]) || 0;
                return <div key={k.key} title={`${k.label}: ${v}`} style={{ height: Math.max(3, (v / max) * 100) + '%', background: k.color }}><em>{v}</em></div>;
              })}
            </div>
            <span className="l">{r.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Pill({ tone = 'palm', children }) {
  return <span className={'dsx-pill ' + tone}>{children}</span>;
}

// Status as a coloured pill (applications, payments, attendance).
const STATUS_PILLS = {
  approved: ['Approved', 'palm'], paid: ['Paid', 'palm'], checked_in: ['Checked in', 'palm'], published: ['Open', 'palm'], offered: ['Booth offered', 'palm'],
  under_review: ['Under review', 'turmeric'], more_info: ['Needs your reply', 'turmeric'], submitted: ['Submitted', 'turmeric'], waitlisted: ['Waitlisted', 'turmeric'], pending: ['Pending', 'turmeric'],
  draft: ['Not finished', 'ink'], unpaid: ['Unpaid', 'ink'], not_arrived: ['Not arrived', 'ink'], closed: ['Closed', 'ink'], past: ['Past', 'ink'],
  declined: ['Declined', 'pepper'], failed: ['Payment failed', 'pepper'], refunded: ['Refunded', 'pepper'],
};
export function StatusPill({ status, label }) {
  const [text, tone] = STATUS_PILLS[status] || [String(status || '').replace(/_/g, ' '), 'ink'];
  return <Pill tone={tone}>{label || text}</Pill>;
}

// Shown in place of a screen's data when the server cannot be reached, with a way to try again.
export function Trouble({ message, onRetry }) {
  return (
    <section className="dsx-card dsx-trouble" role="alert">
      <span className="dsx-chip pepper"><Ico name="bell" /></span>
      <div>
        <b>We could not load this right now.</b>
        <span>{message && !/^Something went wrong/.test(message) ? message : 'The server did not answer. Your information is safe. Try again in a moment.'}</span>
      </div>
      {onRetry && <button type="button" className="btn btn-ink btn-sm" onClick={onRetry}>Try again</button>}
    </section>
  );
}

// Date stamp used on market cards: month over day.
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export function DateStamp({ date }) {
  const d = new Date(String(date || '') + 'T12:00:00');
  if (Number.isNaN(d.getTime())) return null;
  return <span className="dsx-stamp"><i>{MONTHS[d.getMonth()]}</i><b>{d.getDate()}</b></span>;
}
