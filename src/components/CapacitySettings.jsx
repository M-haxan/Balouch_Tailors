import { useState } from 'react';
import { FiAlertTriangle, FiCalendar, FiPlus, FiSave, FiTrash2 } from 'react-icons/fi';
import { useCapacitySettings, useSaveCapacitySettings } from '../hooks/useCapacity';
import { showDate } from '../utils/capacity';
import Preloader from './Preloader';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const inputClass = 'w-full border-2 border-gray-200 focus:border-[#DFAC43] rounded p-2.5 outline-none text-sm font-bold text-gray-900 bg-white';
const labelClass = 'block text-xs font-black text-gray-700 mb-1.5';

const CapacityForm = ({ settings }) => {
  const { mutate: save, isPending, data: saved } = useSaveCapacitySettings();
  const [form, setForm] = useState({
    dailySuits: settings.dailySuits || '',
    readyDaysBefore: settings.readyDaysBefore || 0,
    weeklyOff: settings.weeklyOff,
    specialDates: settings.specialDates
  });

  const set = (field, value) => setForm({ ...form, [field]: value });
  const toggleDay = (day) =>
    set('weeklyOff', form.weeklyOff.includes(day) ? form.weeklyOff.filter((d) => d !== day) : [...form.weeklyOff, day]);
  const setSpecial = (index, field, value) =>
    set('specialDates', form.specialDates.map((s, i) => (i === index ? { ...s, [field]: value } : s)));

  const handleSubmit = (e) => {
    e.preventDefault();
    save({ ...form, dailySuits: Number(form.dailySuits) || 0, readyDaysBefore: Number(form.readyDaysBefore) || 0 });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h3 className="text-base sm:text-xl font-black text-gray-900 flex items-center gap-2">
          <FiCalendar className="text-[#DFAC43]" /> Stitching Capacity
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">
          The booking calendar uses these numbers to show how many suits can still be taken for each date. Leave "Suits per day" empty to switch it off.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className={labelClass}>Suits per day (whole shop)</span>
          <input type="number" min="0" max="1000" step="any" value={form.dailySuits} onChange={(e) => set('dailySuits', e.target.value)} placeholder="e.g. 10" className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Suits must be ready how many days before delivery?</span>
          <input type="number" min="0" max="7" step="1" value={form.readyDaysBefore} onChange={(e) => set('readyDaysBefore', e.target.value)} className={inputClass} />
        </label>
      </div>

      <fieldset>
        <legend className={labelClass}>Weekly holiday</legend>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((name, day) => (
            <label key={day} className={`flex items-center gap-2 border rounded px-3 py-2 text-xs font-bold cursor-pointer ${form.weeklyOff.includes(day) ? 'bg-[#0F172A] text-[#DFAC43] border-[#0F172A]' : 'bg-white text-gray-700 border-gray-200'}`}>
              <input type="checkbox" checked={form.weeklyOff.includes(day)} onChange={() => toggleDay(day)} className="accent-[#DFAC43]" />
              {name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-black text-gray-900">Special dates (Ramzan, Eid ...)</h4>
            <p className="text-xs text-gray-500 font-medium">These numbers replace the daily number and the weekly holiday. Use 0 when the shop is closed.</p>
          </div>
          <button
            type="button"
            onClick={() => set('specialDates', [...form.specialDates, { label: '', from: '', to: '', suitsPerDay: '' }])}
            className="px-3 py-2 bg-amber-50 hover:bg-[#DFAC43] border border-amber-300 rounded text-xs font-black text-[#0F172A] flex items-center gap-1.5 cursor-pointer"
          >
            <FiPlus /> Add Dates
          </button>
        </div>
        {form.specialDates.map((s, i) => (
          <div key={i} className="grid grid-cols-2 lg:grid-cols-[2fr_1.5fr_1.5fr_1fr_auto] gap-2 items-end border border-gray-200 rounded p-3 bg-gray-50">
            <label className="block col-span-2 lg:col-span-1">
              <span className={labelClass}>Name</span>
              <input maxLength={60} value={s.label} onChange={(e) => setSpecial(i, 'label', e.target.value)} placeholder="e.g. Ramzan" className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>From</span>
              <input type="date" required value={s.from} onChange={(e) => setSpecial(i, 'from', e.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>To</span>
              <input type="date" required min={s.from} value={s.to} onChange={(e) => setSpecial(i, 'to', e.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Suits per day</span>
              <input type="number" required min="0" max="1000" step="any" value={s.suitsPerDay} onChange={(e) => setSpecial(i, 'suitsPerDay', e.target.value)} className={inputClass} />
            </label>
            <button
              type="button"
              onClick={() => set('specialDates', form.specialDates.filter((_, x) => x !== i))}
              className="p-3 text-red-600 hover:bg-red-50 rounded border border-red-200 justify-self-end cursor-pointer"
              aria-label="Remove these dates"
            >
              <FiTrash2 />
            </button>
          </div>
        ))}
      </div>

      <p className="text-xs font-medium text-gray-600 bg-gray-50 border border-gray-200 rounded p-3">
        Every suit counts as 1. For garments that take longer (Sherwani, Coat), edit the category in the Rates tab and set "Counts as how many suits".
      </p>

      {saved?.overbooked && (
        <p className="bg-red-50 border border-red-200 rounded p-3 text-xs sm:text-sm font-bold text-red-900 flex items-start gap-2">
          <FiAlertTriangle className="shrink-0 mt-0.5" />
          Saved, but with this capacity too much is already booked: {saved.overbooked.units} suit(s) too many up to {showDate(saved.overbooked.date)}. No order was changed.
        </p>
      )}

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className="px-6 py-3 bg-[#0F172A] hover:bg-[#DFAC43] text-[#DFAC43] hover:text-[#0F172A] font-black rounded text-sm flex items-center gap-2 disabled:opacity-50 cursor-pointer">
          <FiSave /> {isPending ? 'Saving...' : 'Save Capacity'}
        </button>
      </div>
    </form>
  );
};

const CapacitySettings = () => {
  const { data, isError, isFetchedAfterMount } = useCapacitySettings();
  if (isError) return <p className="text-center py-12 text-sm font-bold text-red-600">Could not load the capacity settings. Please refresh the page.</p>;
  // Never start the form from an old cached copy
  if (!data || !isFetchedAfterMount) return <Preloader size="section" label="Loading..." />;
  return <CapacityForm settings={data} />;
};

export default CapacitySettings;
