import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import defaultLogo from '../../assets/BT_Logo.png';
import { useGetShopSettings } from '../../hooks/useShopSettings';
import Preloader from '../Preloader';

// Frame of the login, registration and password screens: shop logo, name and a card
const AuthLayout = ({ subtitle, badge, isPending, showBackLink, children }) => {
  const { data: shopSettings } = useGetShopSettings();
  const shopName = shopSettings?.shopName || 'Balouch Tailors';
  const [firstWord, ...otherWords] = shopName.split(' ');

  return (
    <div className="min-h-[100dvh] w-full bg-white flex items-center justify-center p-4 sm:p-6 md:p-8 overflow-y-auto">
      {isPending && <Preloader size="screen" />}
      <div className="w-full max-w-sm sm:max-w-md my-auto">
        <div className="flex flex-col items-center mb-6 sm:mb-8 text-center">
          <Link to="/">
            <img src={shopSettings?.logoUrl || defaultLogo} alt={shopName} className="h-16 sm:h-20 w-auto object-contain" />
          </Link>
          {badge}
          <h1 className={`text-xl sm:text-2xl font-black text-gray-900 tracking-tighter uppercase ${badge ? 'mt-2' : 'mt-3 sm:mt-4'}`}>
            {firstWord} <span className="text-gray-400 font-light">{otherWords.join(' ') || 'Tailors'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">{subtitle}</p>
        </div>

        <div className="border border-gray-200 shadow-sm rounded p-5 sm:p-8 bg-white">
          {children}
          {showBackLink && (
            <div className="pt-4 mt-4 text-center border-t border-gray-100">
              <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-xs text-gray-600 hover:text-black font-semibold transition">
                <FiArrowLeft className="text-xs" /> Back to Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
