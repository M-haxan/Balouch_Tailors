import React, { useState } from 'react';
import { useGetShopSettings, useUpdateShopSettings } from '../../hooks/useShopSettings';
import { FiSettings, FiInfo, FiPhone, FiSave, FiPrinter } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Preloader from '../Preloader';

// -------------------------------------------------------------
// SHOP GENERAL BRANDING & CONTACT SETTINGS COMPONENT
// -------------------------------------------------------------
const ShopGeneralSettings = () => {
  const { data: shopSettings, isLoading } = useGetShopSettings();
  const { mutate: updateSettings, isPending } = useUpdateShopSettings();

  const [form, setForm] = useState({
    shopName: '',
    tagline: '',
    proprietor: '',
    primaryPhone: '',
    secondaryPhone: '',
    address: ''
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  // Hydrate form when shopSettings loads
  React.useEffect(() => {
    if (shopSettings) {
      setForm({
        shopName: shopSettings.shopName || 'Balouch Tailors',
        tagline: shopSettings.tagline || 'Gents Shalwar Qameez Specialist',
        proprietor: shopSettings.proprietor || 'Zubair Balouch',
        primaryPhone: shopSettings.primaryPhone || '0313-4389192',
        secondaryPhone: shopSettings.secondaryPhone || '0306-7379919',
        address: shopSettings.address || 'Hazori Bagh Road, Street 1, Muhallah Muhammadi, Near Peer Muhammad Murad Masjid, Multan'
      });
      setLogoPreview(shopSettings.logoUrl || '');
    }
  }, [shopSettings]);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.shopName.trim()) return toast.error('Shop Name is required');

    const formData = new FormData();
    formData.append('shopName', form.shopName.trim());
    formData.append('tagline', form.tagline.trim());
    formData.append('proprietor', form.proprietor.trim());
    formData.append('primaryPhone', form.primaryPhone.trim());
    formData.append('secondaryPhone', form.secondaryPhone.trim());
    formData.append('address', form.address.trim());

    if (logoFile) {
      formData.append('logo', logoFile);
    }

    updateSettings(formData);
  };

  if (isLoading) {
    return <Preloader size="section" label="Loading shop branding settings..." />;
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="border-b border-gray-100 pb-4">
        <h3 className="text-base sm:text-xl md:text-2xl font-black text-gray-900 flex items-center gap-2">
          <FiSettings className="text-gold shrink-0 text-base sm:text-xl" /> Shop Branding & Contact Info
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium leading-relaxed">
          These details dynamically appear across your Website Header, Navbar, Preloader, and all printable Invoices, Delivery Slips, and Ledger Statements.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* MAIN FORM */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5 bg-white p-5 sm:p-6 rounded border border-gray-200/90 shadow-sm">
          
          {/* 1. SHOP NAME & SPECIALITY */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Shop Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Balouch Tailors"
                value={form.shopName}
                onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                className="w-full border border-gray-300 rounded px-3.5 py-2.5 text-xs sm:text-sm font-bold text-gray-900 focus:border-gold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Tagline / Speciality
              </label>
              <input
                type="text"
                placeholder="e.g. Gents Shalwar Qameez Specialist"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full border border-gray-300 rounded px-3.5 py-2.5 text-xs sm:text-sm font-bold text-gold focus:border-gold outline-none"
              />
            </div>
          </div>

          {/* 2. PROPRIETOR & PHONES */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Proprietor Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Zubair Balouch"
                value={form.proprietor}
                onChange={(e) => setForm({ ...form, proprietor: e.target.value })}
                className="w-full border border-gray-300 rounded px-3.5 py-2.5 text-xs sm:text-sm font-bold text-gray-900 focus:border-gold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Primary Phone *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 0313-4389192"
                value={form.primaryPhone}
                onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })}
                className="w-full border border-gray-300 rounded px-3.5 py-2.5 text-xs sm:text-sm font-medium focus:border-gold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Secondary Phone
              </label>
              <input
                type="text"
                placeholder="e.g. 0306-7379919"
                value={form.secondaryPhone}
                onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
                className="w-full border border-gray-300 rounded px-3.5 py-2.5 text-xs sm:text-sm font-medium focus:border-gold outline-none"
              />
            </div>
          </div>

          {/* 3. ADDRESS */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
              Shop Address (Appears on Bills & Slips) *
            </label>
            <textarea
              required
              rows="2"
              placeholder="e.g. Hazori Bagh Road, Street 1, Muhallah Muhammadi, Near Peer Muhammad Murad Masjid, Multan"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full border border-gray-300 rounded px-3.5 py-2 text-xs sm:text-sm font-medium focus:border-gold outline-none resize-y"
            ></textarea>
          </div>

          {/* 4. LOGO UPLOAD */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
              Shop Logo (Web, Navbar, Preloader & Invoices)
            </label>
            <div className="flex flex-col sm:flex-row items-start gap-4 p-3 bg-gray-50 rounded border border-dashed border-gray-300">
              <div className="flex-1 w-full">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="w-full border border-gray-300 rounded p-2 text-xs bg-white file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#0F172A] file:text-white hover:file:bg-gold hover:file:text-black cursor-pointer"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  PNG with transparent background or high-res JPG/WEBP logo recommended.
                </p>
              </div>

              {logoPreview && (
                <div className="w-24 h-20 rounded bg-white border border-gray-200 flex items-center justify-center p-2 shrink-0 shadow-sm">
                  <img src={logoPreview} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                </div>
              )}
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <div className="flex justify-end pt-3 border-t border-gray-100">
            <button
              type="submit"
              disabled={isPending}
              className="bg-[#0F172A] hover:bg-gold text-white hover:text-[#0F172A] px-6 py-2.5 rounded text-xs sm:text-sm font-black transition flex items-center gap-2 shadow-md disabled:opacity-50"
            >
              <FiSave className="text-base" />
              {isPending ? 'Saving Shop Settings...' : 'Save Branding Settings'}
            </button>
          </div>
        </form>

        {/* REAL-TIME LIVE BILL HEADER PREVIEW */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded p-5 border border-gray-200/90 shadow-sm text-center space-y-2">
            <div className="flex items-center justify-between border-b pb-2 text-xs text-gray-500 font-bold">
              <span className="flex items-center gap-1">
                <FiPrinter className="text-sm text-gold" /> Live Bill / Slip Preview
              </span>
              <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded font-black">
                Real-time
              </span>
            </div>

            {/* Simulated Bill Header */}
            <div className="pt-2 pb-3 border-b-2 border-dashed border-gray-300 space-y-1">
              <div className="flex justify-center mb-1">
                <img 
                  src={logoPreview || '/assets/BT_Logo.png'} 
                  alt="Shop Logo" 
                  className="h-11 w-auto object-contain"
                />
              </div>
              <h4 className="font-black text-base sm:text-lg uppercase tracking-wider text-black leading-tight">
                {form.shopName || 'Balouch Tailors'}
              </h4>
              <p className="text-[8px] font-bold tracking-widest text-gray-500 uppercase -mt-0.5">
                {form.tagline || 'Gents Shalwar Qameez Specialist'}
              </p>
              <div className="pt-1.5">
                <span className="inline-block bg-[#0F172A] text-white px-3 py-0.5 rounded text-[9px] font-black tracking-widest uppercase">
                  INVOICE #BT-22
                </span>
              </div>
            </div>

            {/* Simulated Bill Body Snippet */}
            <div className="py-2 border-b border-dashed border-gray-200 text-left text-[9px] space-y-1 text-gray-600">
              <div className="flex justify-between font-bold text-gray-800">
                <span>Customer: Walk-in Customer</span>
                <span>Due: {new Date().toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-1 font-black text-black">
                <span>Shalwar Qameez (1 Suit)</span>
                <span>Rs 1,500</span>
              </div>
            </div>

            {/* Simulated Footer Stamp with Proprietor, Phone & Address */}
            <div className="pt-2 text-center space-y-1 border-t-2 border-black text-black">
              <p className="font-black text-[10px] uppercase tracking-wider">
                Proprietor: {form.proprietor || 'Zubair Balouch'}
              </p>
              <p className="font-black text-[9px] font-sans">
                <FiPhone className="inline align-[-0.125em]" /> {form.primaryPhone || '0313-4389192'}{form.secondaryPhone ? ` | ${form.secondaryPhone}` : ''}
              </p>
              <p className="text-[8px] text-gray-600 leading-tight px-2">
                {form.address || 'Hazori Bagh Road, Street 1, Muhallah Muhammadi, Multan'}
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-3.5 rounded text-xs text-blue-900 space-y-1">
            <h5 className="font-bold flex items-center gap-1 text-blue-950">
              <FiInfo className="text-sm" /> Instant Sync:
            </h5>
            <p className="text-[11px] leading-relaxed text-blue-800">
              Saving these settings will instantly update all new invoice prints, preloader, website top header, and admin bar.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ShopGeneralSettings;
