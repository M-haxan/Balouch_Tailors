import { useState } from 'react';
import { useGetTemplates, useDeleteTemplates } from '../hooks/useTemplates';
import { useGetTailoringServices, useDeleteTailoringService } from '../hooks/useTailoringServices';
import {
  FiCalendar,
  FiEdit,
  FiTrash2,
  FiPlus,
  FiSettings,
  FiSliders,
  FiScissors,
  FiSearch,
  FiLayers,
  FiTag,
  FiInfo
} from 'react-icons/fi';
import { FaMoneyBillWave } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useUrlState } from '../hooks/useNavigationState';
import StickyBar from '../components/StickyBar';
import CapacitySettings from '../components/CapacitySettings';
import Preloader from '../components/Preloader';
import PricingModal from '../components/settings/PricingModal';
import TemplateModal from '../components/settings/TemplateModal';
import ShopGeneralSettings from '../components/settings/ShopGeneralSettings';

const AdminSettings = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useUrlState('tab', ['rates', 'templates', 'general', 'capacity'], 'rates');
  const [rateSection, setRateSection] = useUrlState('section', ['services', 'customizations'], 'services'); // 'services' (Garment Categories) | 'customizations' (Add-ons)
  
  // --- TEMPLATES DATA ---
  const { data: templates = [], isLoading: loadingTemplates } = useGetTemplates();
  const { mutate: deleteTemplate, isPending: isDeletingTemplate } = useDeleteTemplates();
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);

  // --- TAILORING SERVICES & CUSTOMIZATIONS DATA ---
  const { data: tailoringList = [], isLoading: loadingTailoring } = useGetTailoringServices();
  const { mutate: deleteTailoring, isPending: isDeletingTailoring } = useDeleteTailoringService();
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState(null);
  const [defaultModalType, setDefaultModalType] = useState('service');
  const [pricingSearch, setPricingSearch] = useState('');

  // Handlers for Templates
  const openTemplateModal = (item = null) => {
    setEditingTemplate(item);
    setIsTemplateModalOpen(true);
  };

  const handleDeleteTemplate = (id) => {
    deleteTemplate(id);
  };

  // Handlers for Tailoring Services
  const openPricingModal = (item = null, forceType = null) => {
    setEditingPricing(item);
    if (forceType) {
      setDefaultModalType(forceType);
    } else if (item) {
      setDefaultModalType(item.itemType || 'service');
    } else {
      setDefaultModalType(rateSection === 'customizations' ? 'customization' : 'service');
    }
    setIsPricingModalOpen(true);
  };

  const handleDeletePricing = (id) => {
    deleteTailoring(id);
  };

  // Filter lists by itemType:
  const garmentServices = tailoringList.filter(item => {
    const isService = item.itemType === 'service';
    const matchesSearch = (item.serviceName || '').toLowerCase().includes(pricingSearch.toLowerCase());
    return isService && matchesSearch;
  });

  const customizations = tailoringList.filter(item => {
    const isCustom = item.itemType === 'customization';
    const matchesSearch = (item.serviceName || '').toLowerCase().includes(pricingSearch.toLowerCase());
    return isCustom && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* TOP HEADER */}
      <div className="bg-white rounded shadow-sm border border-gray-200/90 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-2xl md:text-3xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <FiSettings className="text-gold shrink-0 text-lg sm:text-2xl" /> {t('settings.title')}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium leading-relaxed">
              {t('settings.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs (one line, stay on the screen while scrolling) */}
      <StickyBar active={activeTab} className="bg-white rounded shadow-sm border border-gray-200/90 p-2">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button 
            aria-current={activeTab === 'rates'}
            onClick={() => setActiveTab('rates')}
            className={`flex-1 flex items-center justify-between gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded text-xs sm:text-sm font-black transition-all cursor-pointer ${
              activeTab === 'rates' 
                ? 'bg-[#0F172A] text-gold shadow-md' 
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-black border border-gray-200'
            }`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <FaMoneyBillWave className="text-sm sm:text-base shrink-0" />
              <span className="whitespace-nowrap tracking-tight">{t('pricing.title')}</span>
            </div>
            <span className={`text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 rounded font-bold shrink-0 ml-1 ${
              activeTab === 'rates' ? 'bg-gold/20 text-gold' : 'bg-gray-200 text-gray-700'
            }`}>
              {tailoringList.length}
            </span>
          </button>
          
          <button 
            aria-current={activeTab === 'templates'}
            onClick={() => setActiveTab('templates')}
            className={`flex-1 flex items-center justify-between gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded text-xs sm:text-sm font-black transition-all cursor-pointer ${
              activeTab === 'templates' 
                ? 'bg-[#0F172A] text-gold shadow-md' 
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-black border border-gray-200'
            }`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <FiSliders className="text-sm sm:text-base shrink-0" />
              <span className="whitespace-nowrap tracking-tight">{t('measurements.title')}</span>
            </div>
            <span className={`text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 rounded font-bold shrink-0 ml-1 ${
              activeTab === 'templates' ? 'bg-gold/20 text-gold' : 'bg-gray-200 text-gray-700'
            }`}>
              {templates.length}
            </span>
          </button>
          
          <button 
            aria-current={activeTab === 'general'}
            onClick={() => setActiveTab('general')}
            className={`flex-1 flex items-center justify-between gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded text-xs sm:text-sm font-black transition-all cursor-pointer ${
              activeTab === 'general' 
                ? 'bg-[#0F172A] text-gold shadow-md' 
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-black border border-gray-200'
            }`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <FiSettings className="text-sm sm:text-base shrink-0" />
              <span className="whitespace-nowrap tracking-tight">{t('settings.shopDetails')}</span>
            </div>
          </button>

          <button 
            aria-current={activeTab === 'capacity'}
            onClick={() => setActiveTab('capacity')}
            className={`flex-1 flex items-center justify-between gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded text-xs sm:text-sm font-black transition-all cursor-pointer ${
              activeTab === 'capacity' 
                ? 'bg-[#0F172A] text-gold shadow-md' 
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-black border border-gray-200'
            }`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <FiCalendar className="text-sm sm:text-base shrink-0" />
              <span className="whitespace-nowrap tracking-tight">{t('capacity.tab')}</span>
            </div>
          </button>
        </div>
      </StickyBar>

      {/* FULL-WIDTH CONTENT CARD */}
      <div className="bg-white rounded shadow-sm border border-gray-200/90 p-4 sm:p-6 md:p-8 min-w-0">
        
        {/* ============================================================== */}
        {/* TAB 1: TAILORING RATES & CUSTOMIZATIONS                       */}
        {/* ============================================================== */}
        {activeTab === 'rates' && (
          <div className="space-y-6">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-gray-100 pb-4 sm:pb-5">
              <div>
                <h3 className="text-base sm:text-xl md:text-2xl font-black text-gray-900 flex items-center gap-2">
                  <FiScissors className="text-gold shrink-0 text-base sm:text-xl" /> Rates & Customization Settings
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">
                  Manage garment categories, base stitching rates, and customization add-on prices in the table below.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button 
                  onClick={() => openPricingModal(null, rateSection === 'customizations' ? 'customization' : 'service')}
                  className="w-full sm:w-auto bg-[#0F172A] text-gold hover:bg-gold hover:text-[#0F172A] px-4 py-2.5 rounded text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 shadow-sm whitespace-nowrap cursor-pointer"
                >
                  <FiPlus className="text-base shrink-0" />
                  <span>{rateSection === 'services' ? 'Add Category' : 'Add Customization'}</span>
                </button>
              </div>
            </div>

            {/* Sub-Tabs: 1. Garment Categories vs 2. Customizations */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-gray-50 p-2.5 rounded border border-gray-200">
              <div className="grid grid-cols-2 sm:flex sm:flex-nowrap gap-2 w-full lg:w-auto">
                <button
                  onClick={() => setRateSection('services')}
                  className={`px-3 sm:px-3.5 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer ${
                    rateSection === 'services'
                      ? 'bg-[#0F172A] text-gold shadow-sm'
                      : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FiLayers className="text-sm shrink-0" />
                  <span className="truncate">Categories</span>
                  <span className={`text-[11px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                    rateSection === 'services' ? 'bg-gold text-black' : 'bg-gray-200 text-gray-700'
                  }`}>
                    {garmentServices.length}
                  </span>
                </button>

                <button
                  onClick={() => setRateSection('customizations')}
                  className={`px-3 sm:px-3.5 py-2 sm:py-2.5 rounded text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer ${
                    rateSection === 'customizations'
                      ? 'bg-[#0F172A] text-gold shadow-sm'
                      : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <FiTag className="text-sm shrink-0" />
                  <span className="truncate">Customizations</span>
                  <span className={`text-[11px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                    rateSection === 'customizations' ? 'bg-gold text-black' : 'bg-gray-200 text-gray-700'
                  }`}>
                    {customizations.length}
                  </span>
                </button>
              </div>

              {/* Search input */}
              <div className="relative w-full lg:w-60 shrink-0">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                <input
                  type="text"
                  placeholder="Search rates..."
                  value={pricingSearch}
                  onChange={(e) => setPricingSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded bg-white border border-gray-200 text-xs font-medium outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* SECTION 1: GARMENT CATEGORIES TABLE */}
            {rateSection === 'services' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 bg-amber-50/70 border border-amber-200/80 p-3 rounded text-xs text-amber-900 font-medium">
                  <FiInfo className="text-base text-amber-700 shrink-0" />
                  <span>
                    <strong>Garment Categories:</strong> Order create karte waqt category choose karne par yeh <strong>Base Price</strong> bill me add hogi.
                  </span>
                </div>

                {loadingTailoring ? (
                  <Preloader size="section" label="Loading Categories..." />
                ) : garmentServices.length === 0 ? (
                  <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded p-6">
                    <FiLayers className="text-4xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600 font-bold mb-2">No garment categories found.</p>
                    <button 
                      onClick={() => openPricingModal(null, 'service')}
                      className="bg-[#0F172A] text-gold hover:bg-gold hover:text-[#0F172A] px-5 py-2.5 rounded font-black text-xs transition"
                    >
                      + Add Your First Garment Category
                    </button>
                  </div>
                ) : (
                  <div className="border border-gray-200 rounded overflow-hidden shadow-xs bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="bg-gray-100 text-gray-700 font-black uppercase text-[10px] sm:text-xs border-b border-gray-200">
                          <tr>
                            <th className="py-3.5 px-4 w-16 text-center">#</th>
                            <th className="py-3.5 px-4">Category Name</th>
                            <th className="py-3.5 px-4 text-right w-44">Base Price (Rs)</th>
                            <th className="py-3.5 px-4 text-center w-28">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 font-medium">
                          {garmentServices.map((item, idx) => (
                            <tr key={item._id} className="hover:bg-gray-50/80 transition">
                              <td className="py-3.5 px-4 text-center font-bold text-gray-400 text-xs">
                                {idx + 1}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="font-black text-gray-900 text-sm sm:text-base">
                                  {item.serviceName}
                                </span>
                                {(item.capacityUnits ?? 1) !== 1 && (
                                  <span className="block text-[11px] text-gray-500 font-semibold">Counts as {item.capacityUnits} suits of work</span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-right font-black font-sans text-sm sm:text-base text-gray-900">
                                Rs {Number(item.price || 0).toLocaleString()}
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button 
                                    onClick={() => openPricingModal(item, 'service')} 
                                    title="Edit Category"
                                    className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded transition"
                                  >
                                    <FiEdit className="text-sm" />
                                  </button>
                                  <button 
                                    onClick={() => handleDeletePricing(item._id)} 
                                    disabled={isDeletingTailoring}
                                    title="Delete Category"
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                                  >
                                    <FiTrash2 className="text-sm" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SECTION 2: CUSTOMIZATIONS & ADD-ONS TABLE */}
            {rateSection === 'customizations' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 bg-amber-50/70 border border-amber-200/80 p-3 rounded text-xs text-amber-900 font-medium">
                  <FiInfo className="text-base text-amber-700 shrink-0" />
                  <span>
                    <strong>Customizations & Add-ons:</strong> Define add-on charges for special finishes such as Jali Kanta, Double Stitching, Fancy Buttons, etc.
                  </span>
                </div>

                {loadingTailoring ? (
                  <Preloader size="section" label="Loading Customizations..." />
                ) : customizations.length === 0 ? (
                  <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded p-6">
                    <FiTag className="text-4xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600 font-bold mb-2">No customizations defined yet.</p>
                    <button 
                      onClick={() => openPricingModal(null, 'customization')}
                      className="bg-[#0F172A] text-gold hover:bg-gold hover:text-[#0F172A] px-5 py-2.5 rounded font-black text-xs transition"
                    >
                      + Add New Customization
                    </button>
                  </div>
                ) : (
                  <div className="border border-gray-200 rounded overflow-hidden shadow-xs bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="bg-gray-100 text-gray-700 font-black uppercase text-[10px] sm:text-xs border-b border-gray-200">
                          <tr>
                            <th className="py-3.5 px-4 w-16 text-center">#</th>
                            <th className="py-3.5 px-4">Customization Name</th>
                            <th className="py-3.5 px-4 text-right w-44">Add-on Price (Rs)</th>
                            <th className="py-3.5 px-4 text-center w-28">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 font-medium">
                          {customizations.map((item, idx) => (
                            <tr key={item._id} className="hover:bg-gray-50/80 transition">
                              <td className="py-3.5 px-4 text-center font-bold text-gray-400 text-xs">
                                {idx + 1}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="font-black text-gray-900 text-sm sm:text-base">
                                  {item.serviceName}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right font-black font-sans text-sm sm:text-base text-gray-900">
                                + Rs {Number(item.price || 0).toLocaleString()}
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button 
                                    onClick={() => openPricingModal(item, 'customization')} 
                                    title="Edit Customization"
                                    className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded transition"
                                  >
                                    <FiEdit className="text-sm" />
                                  </button>
                                  <button 
                                    onClick={() => handleDeletePricing(item._id)} 
                                    disabled={isDeletingTailoring}
                                    title="Delete Customization"
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                                  >
                                    <FiTrash2 className="text-sm" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: MEASUREMENT TEMPLATES                                   */}
        {/* ============================================================== */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-gray-100 pb-4 mb-5">
              <div>
                <h3 className="text-base sm:text-xl md:text-2xl font-black text-gray-900 flex items-center gap-2">
                  <FiSliders className="text-gold shrink-0 text-base sm:text-xl" /> Measurement Templates
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">Manage dynamic input fields for tailoring categories.</p>
              </div>
              <button 
                onClick={() => openTemplateModal()}
                className="w-full sm:w-auto bg-[#0F172A] text-gold hover:bg-gold hover:text-[#0F172A] px-4 py-2.5 rounded text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 shadow-sm whitespace-nowrap cursor-pointer shrink-0"
              >
                <FiPlus className="text-base" /> Add New Template
              </button>
            </div>

            {loadingTemplates ? (
              <Preloader size="section" label="Loading templates..." />
            ) : templates.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded">
                <p className="text-gray-500 mb-4">No measurement templates found.</p>
                <button onClick={() => openTemplateModal()} className="text-black font-bold underline decoration-gold decoration-2 underline-offset-4">
                  Create your first template
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((template) => (
                  <div key={template._id} className="border border-gray-200 rounded p-5 hover:shadow-md transition bg-white">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-black text-lg text-black uppercase tracking-wide">
                        {template.categoryname}
                      </h4>
                      <div className="flex gap-2">
                        <button onClick={() => openTemplateModal(template)} className="p-2 text-gray-500 hover:text-black hover:bg-gray-100 rounded transition">
                          <FiEdit />
                        </button>
                        <button onClick={() => handleDeleteTemplate(template._id)} disabled={isDeletingTemplate} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition">
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {template.fields.map((field, idx) => (
                        <span key={idx} className="bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1.5 rounded border border-gray-200">
                          {field}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: GENERAL SETTINGS (SHOP BRANDING & CONTACT INFO)         */}
        {/* ============================================================== */}
        {activeTab === 'general' && (
          <ShopGeneralSettings />
        )}

        {/* TAB 4: CAPACITY (HOW MANY SUITS PER DAY) */}
        {activeTab === 'capacity' && <CapacitySettings />}
      </div>

      {/* --- STREAMLINED 2-FIELD PRICING MODAL --- */}
      {isPricingModalOpen && (
        <PricingModal 
          item={editingPricing}
          initialType={defaultModalType}
          closeModal={() => setIsPricingModalOpen(false)}
        />
      )}

      {/* --- TEMPLATE ADD/EDIT MODAL --- */}
      {isTemplateModalOpen && (
        <TemplateModal 
          item={editingTemplate} 
          closeModal={() => setIsTemplateModalOpen(false)} 
        />
      )}
    </div>
  );
};

export default AdminSettings;
