'use client';
import Link from 'next/link';
import { useRef } from 'react';

// Upcoming market cards (WEB-09) in the V1 design: picture, tilted date tag, city, venue, "See the day",
// with arrow buttons to scroll when there are more cards than fit.
const ARROW = (d) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

export default function StopCarousel({ stops }) {
  const ref = useRef(null);
  const scroll = (dir) => {
    const el = ref.current;
    if (!el) return;
    const card = el.firstElementChild;
    el.scrollBy({ left: dir * ((card ? card.getBoundingClientRect().width : 260) + 24), behavior: 'smooth' });
  };
  return (
    <div className="ds-stops-wrap">
      <div className={'ds-stops' + (stops.length <= 4 ? ' fit' : '')} ref={ref}>
        {stops.map((s) => (
          <Link key={s.id} className="ds-stop" href={'/markets/' + s.id}>
            <div className="img">
              <div><div role="img" aria-label={'Market day in ' + s.city} style={{ backgroundImage: `url(${s.img})` }} /></div>
              <span className="ds-date">{s.shortDate}</span>
            </div>
            <div className="b">
              <span className="city">{s.city}</span>
              <span className="venue">{s.venue || s.name}</span>
              <span className="go">See the day {ARROW('M5 12h14 M12 5l7 7-7 7')}</span>
            </div>
          </Link>
        ))}
      </div>
      {stops.length > 1 && (
        <div className="ds-arrows">
          <button type="button" aria-label="Previous markets" onClick={() => scroll(-1)}>{ARROW('M19 12H5 M12 19l-7-7 7-7')}</button>
          <button type="button" aria-label="More markets" onClick={() => scroll(1)}>{ARROW('M5 12h14 M12 5l7 7-7 7')}</button>
        </div>
      )}
    </div>
  );
}
