'use client';

// Booth photo permission (ADM-23). The vendor must choose yes or no; the choice is stored with the application.
export default function PhotoConsent({ value, onChange }) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: '12px 0' }}>
      <legend style={{ fontWeight: 600, marginBottom: 6 }}>May we use photos of your booth on our website and social media?</legend>
      <label className="inline" style={{ marginRight: 18 }}>
        <input type="radio" name="photo" value="yes" checked={value === 'yes'} onChange={() => onChange('yes')} required /> Yes
      </label>
      <label className="inline">
        <input type="radio" name="photo" value="no" checked={value === 'no'} onChange={() => onChange('no')} /> No
      </label>
    </fieldset>
  );
}
