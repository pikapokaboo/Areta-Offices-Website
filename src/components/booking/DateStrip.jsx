import { useEffect, useRef } from 'react';
import { addDays, format, isSameDay, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { startOfDay } from '../../lib/booking';

/** Horizontally scrolling day picker between `fromOffset` and `toOffset` days from today. */
export default function DateStrip({ value, onChange, fromOffset = 0, toOffset = 14, isOpenDay = () => true }) {
  const ref = useRef(null);
  const today = startOfDay(new Date());
  const days = [];
  for (let i = fromOffset; i <= toOffset; i++) days.push(addDays(today, i));

  useEffect(() => {
    ref.current?.querySelector('.date-chip--active')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [value]);

  const step = (d) => {
    const next = addDays(value, d);
    if (next >= days[0] && next <= days[days.length - 1]) onChange(next);
  };

  return (
    <div className="date-strip">
      <button className="icon-btn icon-btn--round" onClick={() => step(-1)} aria-label="Previous day">
        <ChevronLeft size={18} />
      </button>
      <div className="date-strip__scroll" ref={ref}>
        {days.map((d) => (
          <button
            key={d.toISOString()}
            className={`date-chip ${isSameDay(d, value) ? 'date-chip--active' : ''} ${isOpenDay(d) ? '' : 'date-chip--closed'}`}
            onClick={() => onChange(d)}
          >
            <span>{isToday(d) ? 'Today' : format(d, 'EEE')}</span>
            <strong>{format(d, 'd')}</strong>
            <span>{format(d, 'MMM')}</span>
          </button>
        ))}
      </div>
      <button className="icon-btn icon-btn--round" onClick={() => step(1)} aria-label="Next day">
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
