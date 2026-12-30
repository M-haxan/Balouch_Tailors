import React from 'react';
import { useTranslation } from 'react-i18next';
import { FiGlobe } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { loadUrdu } from '../i18n/translate';

const LanguageToggle = ({ className = '', isCompact = false }) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'en';

  const handleSelect = async (lang) => {
    if (currentLang === lang) return;
    try {
      if (lang === 'ur') await loadUrdu();
      i18n.changeLanguage(lang);
    } catch {
      toast.error('Urdu could not be loaded. Please check the internet and try again.');
    }
  };

  return (
    <div className={`inline-flex items-center gap-1 bg-gray-100 p-1 rounded border border-gray-200 shadow-2xs ${className}`} dir="ltr">
      <button
        type="button"
        onClick={() => handleSelect('en')}
        className={`px-2.5 py-1 rounded text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
          currentLang === 'en'
            ? 'bg-[#0F172A] text-gold shadow-xs scale-102'
            : 'text-gray-600 hover:text-black hover:bg-gray-200/60'
        }`}
        title="Switch to English"
      >
        <FiGlobe className="text-[11px] shrink-0" />
        <span>EN</span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect('ur')}
        className={`px-2.5 py-1 rounded text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
          currentLang === 'ur'
            ? 'bg-[#0F172A] text-gold shadow-xs scale-102'
            : 'text-gray-600 hover:text-black hover:bg-gray-200/60'
        }`}
        title="اردو میں تبدیل کریں"
      >
        <span>اردو</span>
      </button>
    </div>
  );
};

export default LanguageToggle;
