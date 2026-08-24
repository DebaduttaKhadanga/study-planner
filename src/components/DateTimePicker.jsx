import { useEffect, useRef, useState } from 'react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function pad(n) {
  return String(n).padStart(2, '0');
}

function parseValue(value) {
  if (!value) return null;
  const [datePart, timePart] = value.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = (timePart || '09:00').split(':').map(Number);
  return { year, month, day, hour, minute };
}

function toValue({ year, month, day, hour, minute }) {
  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`;
}

function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

function startWeekday(year, month) {
  return new Date(year, month - 1, 1).getDay();
}

function Stepper({ label, onIncrement, onDecrement }) {
  return (
    <div className="flex flex-col items-center select-none">
      <button
        type="button"
        onClick={onIncrement}
        className="w-9 h-6 flex items-center justify-center rounded-t-md border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-stone-700 transition"
      >
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
          <path d="M1 5 5 1l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="w-9 h-9 flex items-center justify-center border-x border-stone-300 dark:border-stone-700 text-base font-semibold text-stone-800 dark:text-stone-100 tabular-nums bg-white dark:bg-stone-900">
        {label}
      </div>
      <button
        type="button"
        onClick={onDecrement}
        className="w-9 h-6 flex items-center justify-center rounded-b-md border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-stone-700 transition"
      >
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
          <path d="M1 1 5 5l4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

export default function DateTimePicker({ value, onChange, placeholder = 'Select date & time' }) {
  const parsed = parseValue(value);
  const today = new Date();
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed ? parsed.year : today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed ? parsed.month : today.getMonth() + 1);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const hour24 = parsed ? parsed.hour : null;
  const isPM = hour24 !== null && hour24 >= 12;
  const hour12 = hour24 === null ? 9 : hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minute = parsed ? parsed.minute : 0;

  const emit = (updates) => {
    const base = parsed || {
      year: viewYear,
      month: viewMonth,
      day: today.getDate(),
      hour: 9,
      minute: 0
    };
    onChange(toValue({ ...base, ...updates }));
  };

  const selectDay = (day) => {
    emit({ year: viewYear, month: viewMonth, day });
  };

  const changeHour = (delta) => {
    let next = hour12 + delta;
    if (next < 1) next = 12;
    if (next > 12) next = 1;
    let next24 = next % 12;
    if (isPM) next24 += 12;
    emit({ hour: next24 });
  };

  const changeMinute = (delta) => {
    let next = minute + delta;
    if (next < 0) next = 55;
    if (next > 55) next = 0;
    emit({ minute: next });
  };

  const setPeriod = (pm) => {
    const base = hour24 === null ? 9 : hour24 % 12;
    emit({ hour: pm ? base + 12 : base });
  };

  const totalDays = daysInMonth(viewYear, viewMonth);
  const offset = startWeekday(viewYear, viewMonth);
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  const changeMonth = (delta) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    if (m > 12) {
      m = 1;
      y += 1;
    }
    setViewMonth(m);
    setViewYear(y);
  };

  const displayLabel = parsed
    ? `${MONTH_NAMES[parsed.month - 1].slice(0, 3)} ${parsed.day}, ${parsed.year} · ${pad(hour12)}:${pad(minute)} ${isPM ? 'PM' : 'AM'}`
    : '';

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-2 text-left text-sm text-stone-700 dark:text-stone-200 hover:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition"
      >
        <span className={parsed ? '' : 'text-stone-400 dark:text-stone-500'}>{displayLabel || placeholder}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-stone-400">
          <path
            d="M8 2v3M16 2v3M3.5 9h17M5 5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute z-20 mt-2 w-72 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 shadow-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500"
            >
              ‹
            </button>
            <span className="text-sm font-semibold text-stone-700 dark:text-stone-200 font-display">
              {MONTH_NAMES[viewMonth - 1]} {viewYear}
            </span>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-stone-400 mb-1">
            {WEEKDAY_LABELS.map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 mb-4">
            {cells.map((day, i) => {
              if (!day) return <span key={i} />;
              const isSelected = parsed && parsed.year === viewYear && parsed.month === viewMonth && parsed.day === day;
              const isToday = today.getFullYear() === viewYear && today.getMonth() + 1 === viewMonth && today.getDate() === day;
              return (
                <button
                  type="button"
                  key={i}
                  onClick={() => selectDay(day)}
                  className={`h-7 rounded-md text-sm transition ${
                    isSelected
                      ? 'bg-amber-600 text-white font-semibold'
                      : isToday
                        ? 'text-amber-700 dark:text-amber-400 font-semibold hover:bg-stone-100 dark:hover:bg-stone-800'
                        : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3 border-t border-stone-100 dark:border-stone-800 pt-4">
            <Stepper label={pad(hour12)} onIncrement={() => changeHour(1)} onDecrement={() => changeHour(-1)} />
            <span className="text-lg font-semibold text-stone-400 pb-4">:</span>
            <Stepper label={pad(minute)} onIncrement={() => changeMinute(5)} onDecrement={() => changeMinute(-5)} />
            <div className="flex flex-col rounded-md border border-stone-300 dark:border-stone-700 overflow-hidden text-xs font-semibold ml-1">
              <button
                type="button"
                onClick={() => setPeriod(false)}
                className={`px-2.5 py-1.5 transition ${
                  !isPM ? 'bg-amber-600 text-white' : 'bg-white dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                }`}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => setPeriod(true)}
                className={`px-2.5 py-1.5 transition ${
                  isPM ? 'bg-amber-600 text-white' : 'bg-white dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                }`}
              >
                PM
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
