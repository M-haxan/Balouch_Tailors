import { useState } from 'react';
import { FiAlertTriangle, FiCalendar, FiCheckCircle, FiX } from 'react-icons/fi';
import { useCapacityCheck } from '../hooks/useCapacity';
import { showDate } from '../utils/capacity';
import CapacityCalendar from './CapacityCalendar';

// Below the delivery date of the order form: is there room for these suits on that date?
// `needsRoom` is false when an edited order asks for nothing new.
const DeliveryDateStatus = ({ date, units, excludeOrderId, needsRoom, isWorker, onPick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: check, isError } = useCapacityCheck({ date, units, excludeOrderId });

  if (check?.enabled === false) return null; // the shop does not use the capacity check
  const isFull = check && !check.ok && needsRoom && units > 0;
  const free = check ? Math.floor(check.free) : 0;

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full h-9 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded text-xs font-bold text-[#DFAC43] flex items-center justify-center gap-2 cursor-pointer"
      >
        <FiCalendar /> See available dates
      </button>

      {date && isError && <p className="text-[11px] font-bold text-gray-400">Could not check if this date is free.</p>}
      {check && !isFull && (
        <p className="text-xs font-bold text-green-400 flex items-center gap-1.5">
          <FiCheckCircle className="shrink-0" />
          {check.ok ? `Date is available. ${free} suit(s) can still be taken, this order included.` : 'This order already has its place on this date.'}
        </p>
      )}
      {isFull && (
        <div className="bg-red-950 border border-red-700 rounded p-2.5 text-xs font-bold text-red-200 space-y-2">
          <p className="flex items-start gap-1.5">
            <FiAlertTriangle className="shrink-0 mt-0.5" />
            {free < 1 ? `${showDate(date)} is full.` : `Only ${free} more suit(s) can be taken for ${showDate(date)}; this order counts as ${units}.`}
          </p>
          {check.nextDate && (
            <button type="button" onClick={() => onPick(check.nextDate)} className="underline text-[#DFAC43] cursor-pointer">
              Use the next available date: {showDate(check.nextDate)}
            </button>
          )}
          {isWorker ? (
            <p>Please choose another date or ask the admin.</p>
          ) : (
            // required: the browser does not submit the form until it is ticked
            <label key={date} className="flex items-center gap-2 cursor-pointer text-white">
              <input type="checkbox" required className="w-4 h-4 accent-[#DFAC43]" /> Book on this date anyway
            </label>
          )}
        </div>
      )}
      {check?.closed && <p className="text-[11px] font-bold text-amber-300">Note: this day is marked as a holiday.</p>}
      {check?.past && <p className="text-[11px] font-bold text-amber-300">Note: this date has already passed.</p>}

      {isOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4">
          <div className="bg-white rounded shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-3 sm:p-5">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-base font-black text-gray-900">Choose the delivery date</h2>
              <button type="button" onClick={() => setIsOpen(false)} className="p-2 text-gray-500 hover:text-black cursor-pointer" aria-label="Close"><FiX /></button>
            </div>
            <CapacityCalendar selected={date} units={units} onSelect={(d) => { onPick(d); setIsOpen(false); }} />
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryDateStatus;
