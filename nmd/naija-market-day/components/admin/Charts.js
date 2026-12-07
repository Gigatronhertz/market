'use client';
// Chart pieces drawn as SVG, so no chart library is loaded. Colours come from the theme tokens.

function points(values, w, h, pad = 4) {
  const max = Math.max(1, ...values);
  const step = values.length > 1 ? (w - pad * 2) / (values.length - 1) : 0;
  return values.map((v, i) => [pad + i * step, h - pad - (v / max) * (h - pad * 2)]);
}

function smooth(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return d;
}

// Small trend line for a KPI card.
export function Sparkline({ values = [], width = 120, height = 40 }) {
  const v = values.length ? values : [0, 0];
  const pts = points(v, width, height, 2);
  const line = smooth(pts);
  const area = `${line} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z`;
  const id = 'spark-' + Math.abs(v.reduce((a, b) => a + b, 0) * 7 + v.length);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--hi, #7BE0B4)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--hi, #7BE0B4)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="var(--hi, #7BE0B4)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// Large area chart with a series per line and labels along the bottom.
export function AreaChart({ series, labels = [], height = 240 }) {
  const width = 800;
  const all = series.flatMap((s) => s.values);
  const max = Math.max(1, ...all);
  const n = labels.length;
  const pad = 36;
  const plotW = width - pad * 2;
  const plotH = height - 36;
  const x = (i) => pad + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2);
  const y = (v) => 20 + plotH - (v / max) * plotH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Attendance across the season">
      <defs>
        {series.map((s) => (
          <linearGradient key={s.key} id={'area-' + s.key} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={s.color} stopOpacity="0.45" />
            <stop offset="100%" stopColor={s.color} stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad} x2={width - pad} y1={y(t)} y2={y(t)} stroke="var(--line, #25523F)" strokeDasharray="4 6" />
          <text x={pad - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--muted, #A3C2B2)">{t}</text>
        </g>
      ))}
      {series.map((s) => {
        const pts = s.values.map((v, i) => [x(i), y(v)]);
        const line = smooth(pts);
        const area = n ? `${line} L${x(n - 1)},${20 + plotH} L${x(0)},${20 + plotH} Z` : '';
        return (
          <g key={s.key}>
            <path d={area} fill={`url(#area-${s.key})`} />
            <path d={line} fill="none" stroke={s.color} strokeWidth="3" strokeLinecap="round" />
            {pts.map(([px, py], i) => (
              <circle key={i} cx={px} cy={py} r="4" fill="var(--page, #0E2A1F)" stroke={s.color} strokeWidth="2">
                <title>{`${labels[i] || ''} · ${s.label}: ${s.values[i]}`}</title>
              </circle>
            ))}
          </g>
        );
      })}
      {labels.map((l, i) => (i % Math.ceil(n / 8) === 0 || i === n - 1) && (
        <text key={i} x={x(i)} y={height - 6} textAnchor="middle" fontSize="12" fill="var(--muted, #A3C2B2)">{l}</text>
      ))}
    </svg>
  );
}

// Donut with a centre figure and a legend.
export function Donut({ parts, centre, sub }) {
  const total = parts.reduce((n, p) => n + p.value, 0);
  const r = 58;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
      <svg viewBox="0 0 160 160" width="160" height="160" role="img" aria-label={sub}>
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--track, #23493A)" strokeWidth="18" />
        {total > 0 && parts.map((p) => {
          const len = (p.value / total) * c;
          const el = (
            <circle key={p.label} cx="80" cy="80" r={r} fill="none" stroke={p.color} strokeWidth="18"
              strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 80 80)">
              <title>{`${p.label}: ${p.value}`}</title>
            </circle>
          );
          offset += len;
          return el;
        })}
        <text x="80" y="82" textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--ink, #E8F3EC)">{centre}</text>
        <text x="80" y="102" textAnchor="middle" fontSize="11" fill="var(--muted, #A3C2B2)">{sub}</text>
      </svg>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10, minWidth: 160 }}>
        {parts.map((p) => (
          <li key={p.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
            <i style={{ width: 10, height: 10, borderRadius: 3, background: p.color, display: 'inline-block' }} />
            <span style={{ flex: 1 }}>{p.label}</span>
            <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{p.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Horizontal bars with a gradient fill, for money per market.
export function HBars({ items, label, value, format = (v) => v }) {
  const max = Math.max(1, ...items.map((i) => Number(i[value]) || 0));
  if (!items.length) return <p className="muted" style={{ margin: 0 }}>No data for these filters.</p>;
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {items.map((i, idx) => {
        const v = Number(i[value]) || 0;
        return (
          <div key={idx}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
              <span>{i[label]}</span>
              <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{format(v)}</strong>
            </div>
            <div style={{ background: 'var(--track, #23493A)', borderRadius: 999, height: 10, overflow: 'hidden' }}>
              <div style={{ width: (v / max) * 100 + '%', height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, var(--green), var(--hi))' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
