import defaultLogo from '../assets/BT_Logo.png';
import { useGetShopSettings } from '../hooks/useShopSettings';

// screen: covers everything (login). page: a whole page inside the layout.
// section: a list, table or tab. small: a few lines inside a form or card.
const SIZES = {
  screen: { box: 'fixed inset-0 z-[100] bg-white/85', ring: 'w-24 h-24 sm:w-32 sm:h-32 border-4', label: 'text-sm' },
  page: { box: 'min-h-[60vh] py-10', ring: 'w-20 h-20 sm:w-28 sm:h-28 border-4', label: 'text-sm' },
  section: { box: 'py-10 sm:py-14', ring: 'w-14 h-14 sm:w-20 sm:h-20 border-[3px]', label: 'text-xs sm:text-sm' },
  small: { box: 'py-3', ring: 'w-9 h-9 border-2', label: 'text-xs' }
};

// Stays as long as it is rendered: show it while the data is loading.
const Preloader = ({ size = 'section', label, className = '' }) => {
  const { data: shopSettings } = useGetShopSettings();
  const { box, ring, label: labelSize } = SIZES[size];

  return (
    <div role="status" aria-label={label || 'Loading...'} className={`w-full flex flex-col items-center justify-center gap-3 ${box} ${className}`}>
      <div className={`relative flex items-center justify-center shrink-0 rounded-full bg-white ${ring} border-transparent`}>
        <span className={`absolute rounded-full border-gray-200 border-t-[#DFAC43] animate-spin ${ring}`}></span>
        <img src={shopSettings?.logoUrl || defaultLogo} alt="" className="w-[62%] h-[62%] object-contain" />
      </div>
      {label && <p className={`text-center font-bold text-gray-500 ${labelSize}`}>{label}</p>}
    </div>
  );
};

export default Preloader;
