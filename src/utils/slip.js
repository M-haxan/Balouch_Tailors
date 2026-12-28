import defaultLogo from '../assets/BT_Logo.png';
import { useGetShopSettings } from '../hooks/useShopSettings';

// The space cannot break, so "Rs" and the number stay on one line
export const rs = (amount) => `Rs\u00A0${Number(amount || 0).toLocaleString()}`;

// "05 Jan 2027": day and month cannot be mixed up
export const slipDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

export const slipTime = (value) =>
  new Date(value).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

// "Standard" is only the default of the order form
export const volumeOf = (suit) => (suit?.volumeNo && suit.volumeNo !== 'Standard' ? suit.volumeNo : '');

export const useShopInfo = () => {
  const { data: shop, isLoading } = useGetShopSettings();
  return {
    isLoading,
    logo: shop?.logoUrl || defaultLogo,
    name: shop?.shopName || 'Balouch Tailors',
    tagline: shop?.tagline || 'Gents Shalwar Qameez Specialist',
    proprietor: shop?.proprietor || 'Zubair Balouch',
    phones: [shop?.primaryPhone || '0313-4389192', shop?.secondaryPhone || '0306-7379919'].join(' | '),
    address: shop?.address || 'Hazori Bagh Road, Street 1, Muhallah Muhammadi, Near Peer Muhammad Murad Masjid, Multan'
  };
};
