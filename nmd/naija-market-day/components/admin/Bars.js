'use client';
// Simple bar chart drawn with CSS, so there's no chart library to load.
export default function Bars({ items, label, value, format = (v) => v }) {
  const max = Math.max(1, ...items.map((i) => Number(i[value]) || 0));
  if (!items.length) return <p className="muted" style={{ margin: 0 }}>No data for these filters.</p>;
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {items.map((i, idx) => {
        const v = Number(i[value]) || 0;
        return (
          <div key={idx} style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 200px) 1fr 70px', gap: 12, alignItems: 'center', fontSize: 14 }}>
            <span>{i[label]}</span>
            <div style={{ background: 'var(--track, #EEF3F0)', borderRadius: 999, height: 12, overflow: 'hidden' }}>
              <div style={{ width: (v / max) * 100 + '%', background: 'var(--green, #0F6B4A)', height: '100%', borderRadius: 999 }} />
            </div>
            <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{format(v)}</span>
          </div>
        );
      })}
    </div>
  );
}
