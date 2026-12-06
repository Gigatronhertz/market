'use client';
import { useState } from 'react';

// The numbered floor plan uploaded by admin (VEN-17). Vendors open it full size while they choose a booth.
export default function FloorPlan({ url }) {
  const [open, setOpen] = useState(false);
  if (!url) return <p className="muted small">The organiser has not uploaded a floor plan for this market yet.</p>;
  return (
    <div style={{ margin: '12px 0' }}>
      <button className="btn ghost" type="button" onClick={() => setOpen(true)}>View floor plan</button>
      {open && (
        <div role="dialog" aria-label="Floor plan" onClick={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.8)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflow: 'auto' }}>
          <img src={url} alt="Market floor plan" style={{ maxWidth: '100%', maxHeight: '90vh', background: '#fff', borderRadius: 12 }} />
        </div>
      )}
    </div>
  );
}
