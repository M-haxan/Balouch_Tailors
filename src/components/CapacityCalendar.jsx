import { useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useCapacityCalendar } from '../hooks/useCapacity';
import { monthRange, shiftMonth, showDate, thisMonth } from '../utils/capacity';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const COLORS = {
  past: 'bg-gray-50 border-gray-100 text-gray-400',
  available: 'bg-green-50 border-green-200 text-green-900 hover:border-green-600',
  limited: 'bg-amber-50 border-amber-300 text-amber-900 hover:border-amber-600',
  full: 'bg-red-50 border-red-200 text-red-900 hover:border-red-600'
};

const DayCell = ({ day, units, selected, isToday, onSelect, allowPast }) => {
  // The suits of the order being booked may not fit, even when a few places are free
  const status = units && day.status !== 'past' && day.free < units ? 'full' : day.status;
  const text = day.status === 'past' ? '' : day.free < 1 ? 'Full' : `${day.free} free`;
  return (
    <button
      type="button"
      disabled={day.status === 'past' && !allowPast}
      onClick={() => onSelect(day.date)}
      title={showDate(day.date)}
      className={`min-h-16 sm:min-h-20 border rounded p-1 sm:p-1.5 text-left flex flex-col justify-between transition cursor-pointer disabled:cursor-default ${COLORS[status]} ${
        selected ? 'ring-2 ring-[#0F172A]' : ''
      }`}
    >
      <span className="flex justify-between items-start gap-1">
        <span className={`text-xs font-black ${isToday ? 'bg-[#0F172A] text-[#DFAC43] px-1.5 rounded' : ''}`}>{Number(day.date.slice(8))}</span>
        {day.closed && <span className="text-[9px] font-bold bg-white/80 text-gray-600 px-1 rounded">Off</span>}
      </span>
      <span>
        {text && <span className="block text-[10px] sm:text-xs font-black leading-tight">{text}</span>}
        {day.due > 0 && <span className="block text-[9px] sm:text-[10px] font-semibold leading-tight">{day.due} due</span>}
      </span>
    </button>
  );
};

// Month view: how many more suits can be promised for each date. `units` = size of the order being booked.
const CapacityCalendar = ({ selected, onSelect, units = 0, allowPast = false }) => {
  const [month, setMonth] = useState((selected || thisMonth()).slice(0, 7));
  const { from, to } = monthRange(month);
  const { data, isLoading, isError } = useCapacityCalendar(from, to);

  if (isError) return <p className="text-center py-10 text-sm font-bold text-red-600">Could not load the calendar. Please try again.</p>;
  if (data && !data.enabled) {
    return (
      <p className="text-center py-10 text-sm font-bold text-gray-500">
        The capacity is not set yet. The admin can set it in Shop Settings → Capacity.
      </p>
    );
  }

  const days = data?.days || [];
  const blanks = new Date(`${from}T00:00:00Z`).getUTCDay();
  const arrow = 'p-2 rounded border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 cursor-pointer';

  return (
    <div className="space-y-3 text-gray-900">
      <div className="flex items-center justify-between">
        <button type="button" className={arrow} onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Previous month"><FiChevronLeft /></button>
        <h3 className="font-black text-sm sm:text-base">{showDate(from, { month: 'long', year: 'numeric' })}</h3>
        <button type="button" className={arrow} onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Next month"><FiChevronRight /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {WEEKDAYS.map((d) => <div key={d} className="text-center text-[10px] font-bold text-gray-500 uppercase">{d}</div>)}
        {isLoading ? (
          <p className="col-span-7 text-center py-10 text-sm font-bold text-gray-500">Loading calendar...</p>
        ) : days[0]?.date === from && (
          <>
            {Array.from({ length: blanks }, (_, i) => <div key={i} />)}
            {days.map((day) => (
              <DayCell
                key={day.date}
                day={day}
                units={units}
                selected={day.date === selected}
                isToday={day.date === data.today}
                onSelect={onSelect}
                allowPast={allowPast}
              />
            ))}
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-gray-600">
        <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded bg-green-200" /> Available</span>
        <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded bg-amber-300" /> Few places left</span>
        <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded bg-red-300" /> Full</span>
        <span><strong>free</strong> = suits you can still take for this date</span>
        <span><strong>due</strong> = suits still to stitch for this date</span>
      </div>
    </div>
  );
};

export default CapacityCalendar;
