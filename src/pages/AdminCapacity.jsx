import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiAlertTriangle, FiCalendar, FiSettings } from 'react-icons/fi';
import CapacityCalendar from '../components/CapacityCalendar';
import CapacityDayDetails from '../components/CapacityDayDetails';
import { useCapacityCalendar } from '../hooks/useCapacity';
import { monthRange, showDate, thisMonth } from '../utils/capacity';

const AdminCapacity = () => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(null);
  const { from, to } = monthRange(thisMonth());
  const { data: summary } = useCapacityCalendar(from, to);

  // On small screens the details are below the calendar, so bring them into view
  const detailsRef = useRef(null);
  const handleSelect = (date) => {
    setSelected(date);
    if (!window.matchMedia('(min-width: 1280px)').matches) {
      detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded shadow-sm border border-gray-200 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-2xl font-black text-gray-900 flex items-center gap-2">
            <FiCalendar className="text-[#DFAC43]" /> {t('capacity.title')}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">{t('capacity.subtitle')}</p>
        </div>
        <Link
          to="/admin/settings?tab=capacity"
          className="self-start shrink-0 whitespace-nowrap px-4 py-2.5 bg-[#0F172A] hover:bg-[#DFAC43] text-[#DFAC43] hover:text-[#0F172A] font-black rounded text-xs flex items-center gap-2"
        >
          <FiSettings /> {t('capacity.setCapacity')}
        </Link>
      </div>

      {summary?.overbooked && (
        <p className="bg-red-50 border border-red-200 rounded p-3 text-xs sm:text-sm font-bold text-red-900 flex items-start gap-2">
          <FiAlertTriangle className="shrink-0 mt-0.5" />
          Too much is booked: up to {showDate(summary.overbooked.date)} there are {summary.overbooked.units} suit(s) more than the shop can stitch.
          Add extra work days / karigars, or agree on a later date with some customers.
        </p>
      )}
      {summary?.late > 0 && (
        <p className="bg-amber-50 border border-amber-200 rounded p-3 text-xs sm:text-sm font-bold text-amber-950">
          {summary.late} suit(s) are past their delivery date and not stitched yet. They are counted as work for today.
        </p>
      )}
      {summary?.undated > 0 && (
        <p className="bg-gray-50 border border-gray-200 rounded p-3 text-xs font-semibold text-gray-700">
          {summary.undated} suit(s) have no delivery date, so they are not part of this calendar.
        </p>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">
        <div className="xl:col-span-2 bg-white rounded shadow-sm border border-gray-200 p-3 sm:p-5">
          <CapacityCalendar selected={selected} onSelect={handleSelect} allowPast />
        </div>
        <div ref={detailsRef} className="scroll-mt-24 min-h-[75vh] xl:min-h-0 bg-white rounded shadow-sm border border-gray-200 p-4">
          <CapacityDayDetails date={selected} />
        </div>
      </div>
    </div>
  );
};

export default AdminCapacity;
