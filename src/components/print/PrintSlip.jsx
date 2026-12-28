import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiArrowLeft, FiPrinter } from 'react-icons/fi';
import { useShopInfo } from '../../utils/slip';
import './slip.css';

const PAPERS = [
  { id: '58mm', label: '58mm Thermal', fontPx: 10.5 },
  { id: '80mm', label: '80mm Thermal', fontPx: 12 },
  { id: 'a4', label: 'A4 Sheet', fontPx: 13 }
];
const TEXT_SIZES = [
  { id: 'small', label: 'A-', title: 'Small text', scale: 0.9 },
  { id: 'normal', label: 'A', title: 'Normal text', scale: 1 },
  { id: 'large', label: 'A+', title: 'Large text', scale: 1.15 }
];

// The choice is remembered on this computer, because its printer stays the same
const useSavedChoice = (key, options, fallback) => {
  const [id, setId] = useState(() => localStorage.getItem(key) || fallback);
  const choice = options.find((o) => o.id === id) || options.find((o) => o.id === fallback);
  return [choice, (next) => { localStorage.setItem(key, next); setId(next); }];
};

const imagesLoaded = (root) => Promise.race([
  Promise.all([...root.querySelectorAll('img')].map((img) => img.complete || new Promise((resolve) => {
    img.addEventListener('load', resolve, { once: true });
    img.addEventListener('error', resolve, { once: true });
  }))),
  new Promise((resolve) => setTimeout(resolve, 4000))
]);

const Choices = ({ options, selected, onSelect }) => (
  <div className="flex gap-1 bg-gray-100 p-1 rounded border border-gray-200 text-xs font-bold">
    {options.map((option) => (
      <button
        key={option.id}
        type="button"
        title={option.title}
        aria-pressed={selected === option.id}
        onClick={() => onSelect(option.id)}
        className={`px-2.5 sm:px-3 py-1.5 rounded whitespace-nowrap transition cursor-pointer ${
          selected === option.id ? 'bg-[#0F172A] text-[#DFAC43] font-black' : 'text-gray-600 hover:bg-gray-200'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

// Preview and printing for every slip. children(paper) returns the slip; paper is '58mm' | '80mm' | 'a4'.
// asPage: part of a normal page instead of a popup. actions: more buttons next to Print.
const PrintSlip = ({ fileName, backLabel = 'Back', onClose, asPage = false, actions, children }) => {
  const [paper, setPaper] = useSavedChoice('bt_print_paper', PAPERS, '80mm');
  const [textSize, setTextSize] = useSavedChoice('bt_print_text', TEXT_SIZES, 'normal');
  const { isLoading } = useShopInfo();
  const printRef = useRef(null);
  const [heightMm, setHeightMm] = useState(200);

  // Paper from a roll is as long as the slip, so the printer cuts right after it
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      setHeightMm(Math.ceil((printRef.current.offsetHeight * 25.4) / 96) + 2);
    });
    observer.observe(printRef.current);
    return () => observer.disconnect();
  }, []);

  const handlePrint = async () => {
    await imagesLoaded(printRef.current);
    await new Promise((resolve) => setTimeout(resolve, 100)); // lets the page height follow the images
    const title = document.title;
    document.title = fileName; // suggested name for "Save as PDF"
    window.addEventListener('afterprint', () => { document.title = title; }, { once: true });
    window.print();
  };

  // @page does not accept "80mm auto": the browser drops it and prints on its default paper
  const pageRule = paper.id === 'a4' ? 'size: A4 portrait; margin: 10mm;' : `size: ${paper.id} ${heightMm}mm; margin: 0;`;
  const slipProps = { className: `slip slip-${paper.id}`, style: { fontSize: `${paper.fontPx * textSize.scale}px` } };

  return (
    <div className={asPage ? 'font-sans' : 'fixed inset-0 z-[90] flex flex-col bg-black/80 backdrop-blur-sm font-sans'}>
      <div className="no-print bg-white border border-gray-200 p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 shrink-0 shadow">
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <FiArrowLeft /> {backLabel}
        </button>
        <div className="flex flex-wrap gap-2 order-last sm:order-none">
          <Choices options={PAPERS} selected={paper.id} onSelect={setPaper} />
          <Choices options={TEXT_SIZES} selected={textSize.id} onSelect={setTextSize} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={handlePrint}
            disabled={isLoading}
            className="px-5 py-2 rounded bg-[#0F172A] hover:bg-[#DFAC43] text-[#DFAC43] hover:text-[#0F172A] text-xs sm:text-sm font-black flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            <FiPrinter /> Print Slip
          </button>
        </div>
      </div>

      <div className={`no-print overflow-auto p-3 sm:p-6 ${asPage ? 'bg-gray-100' : 'flex-1'}`}>
        <div className={`w-fit mx-auto bg-white shadow-xl ${paper.id === 'a4' ? 'p-[10mm]' : ''}`}>
          <div {...slipProps}>{children(paper.id)}</div>
        </div>
      </div>

      {createPortal(
        <div className="print-root" aria-hidden="true">
          <style>{`@page { ${pageRule} }`}</style>
          <div ref={printRef} {...slipProps}>{children(paper.id)}</div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default PrintSlip;
