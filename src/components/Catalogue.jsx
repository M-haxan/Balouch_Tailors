import React, { useState, useEffect, useCallback } from 'react';
import { 
  AiOutlineWhatsApp, 
  AiOutlineClose, 
  AiOutlineLeft, 
  AiOutlineRight 
} from 'react-icons/ai';
import { FiMaximize2, FiLayers } from 'react-icons/fi';
import { useGetCatalogue } from '../hooks/useCatalogue';
import { useGetShopSettings } from '../hooks/useShopSettings';

const FIRST_DESIGNS = 3; // shown before "View More"

const Catalogue = () => {
  const [showAll, setShowAll] = useState(false);
  const [activeTab, setActiveTab] = useState('Shalwar Qameez');
  const [sliderIndex, setSliderIndex] = useState(null); // null means slider is closed, number means open at that index

  const { data: catalogueItems = [], isLoading, isError } = useGetCatalogue();
  const { data: shopSettings } = useGetShopSettings();
  const shopName = shopSettings?.shopName || 'Balouch Tailors';
  const whatsappNum = (shopSettings?.secondaryPhone || shopSettings?.primaryPhone || '03067379919').replace(/[^0-9]/g, '');
  const finalWaPhone = whatsappNum.startsWith('0') ? '92' + whatsappNum.slice(1) : whatsappNum.startsWith('92') ? whatsappNum : '92' + whatsappNum;
  
  const categories = ['Shalwar Qameez', 'Kurta', 'Shirts'];

  // Filter items for active tab strictly from database
  const activeData = catalogueItems.filter(item => item.category === activeTab);

  // Keyboard navigation for slider
  const handleKeyDown = useCallback((e) => {
    if (sliderIndex === null) return;
    if (e.key === 'ArrowRight') {
      setSliderIndex((prev) => (prev + 1) % activeData.length);
    } else if (e.key === 'ArrowLeft') {
      setSliderIndex((prev) => (prev - 1 + activeData.length) % activeData.length);
    } else if (e.key === 'Escape') {
      setSliderIndex(null);
    }
  }, [sliderIndex, activeData.length]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    if (sliderIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [sliderIndex, handleKeyDown]);

  const handleWhatsAppInquiry = (item, index) => {
    const volTitle = item.title || `Vol. ${String(index + 1).padStart(2, '0')}`;
    const message = `Assalam-o-Alaikum ${shopName}! I am interested in ${item.category} (${volTitle}). Please share fabric and stitching details.`;
    window.open(`https://wa.me/${finalWaPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const currentSliderItem = sliderIndex !== null ? activeData[sliderIndex] : null;

  return (
    <section className="py-24 bg-[#F9F9F9] relative overflow-hidden" id="catalogue">
      <div className="container mx-auto px-4 max-w-7xl relative z-10">
        
        {/* SECTION HEADER (same as "What we offer") */}
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-sm font-semibold tracking-[0.2em] uppercase mb-4 block">
            Exclusive Stitched Collections
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 font-serif">
            Design Catalogue
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#D4AF37] to-[#f4d160] mx-auto mt-8 mb-12 rounded"></div>

          {/* 3 CATEGORY SWITCHER TABS (EACH TAB IN A SEPARATE ROW ON SMALL SCREENS / SIDE-BY-SIDE ON DESKTOP) */}
          <div className="w-full max-w-sm md:max-w-2xl mx-auto p-2 md:p-1.5 bg-gray-200/80 backdrop-blur-sm rounded border border-gray-300 shadow-inner">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {categories.map((category) => {
                const count = catalogueItems.filter(item => item.category === category).length;
                const isActive = activeTab === category;
                return (
                  <button
                    key={category}
                    onClick={() => {
                      setActiveTab(category);
                      setShowAll(false);
                      setSliderIndex(null);
                    }}
                    className={`w-full py-2.5 px-4 rounded text-xs md:text-sm font-black uppercase tracking-wider transition-all duration-200 flex items-center justify-between md:justify-center gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-[#0F172A] text-[#DFAC43] shadow-md ring-1 ring-[#DFAC43]/40'
                        : 'bg-white/60 md:bg-transparent text-gray-700 hover:text-black hover:bg-white'
                    }`}
                  >
                    <span>{category}</span>
                    {count > 0 && (
                      <span className={`text-[10px] md:text-[11px] px-2 py-0.5 rounded font-bold shrink-0 ${
                        isActive ? 'bg-[#DFAC43] text-black' : 'bg-gray-300 text-gray-700'
                      }`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* QUICK ACTION BAR */}
        {activeData.length > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6 pb-3 border-b border-gray-200 text-xs text-gray-500 font-bold">
            <span className="uppercase tracking-wider">
              {activeTab} • <strong className="text-black">{activeData.length} Designs</strong> Available
            </span>
            <button
              onClick={() => setSliderIndex(0)}
              className="w-full sm:w-auto bg-[#0F172A] hover:bg-[#DFAC43] text-white hover:text-black px-3.5 py-1.5 rounded transition font-black flex items-center justify-center gap-1.5 shadow-sm text-xs cursor-pointer"
            >
              <FiMaximize2 className="text-sm" />
              <span>Open Slider View</span>
            </button>
          </div>
        )}

        {/* LOADING & ERROR STATES */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded overflow-hidden shadow-sm animate-pulse h-96 flex flex-col">
                <div className="h-60 bg-gray-200"></div>
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="text-center py-16 text-red-500 font-bold">
            Failed to load catalogue. Please refresh or try again later.
          </div>
        )}

        {/* CLEAN GRID DISPLAY */}
        {!isLoading && !isError && (
          <>
            {activeData.length === 0 ? (
              <div className="text-center py-16 bg-white rounded border border-dashed border-gray-300">
                <FiLayers className="mx-auto text-4xl text-gray-400 mb-2" />
                <p className="text-gray-600 font-bold text-sm">No designs added in {activeTab} yet.</p>
                <p className="text-gray-400 text-xs mt-1">Admin can add designs from the admin catalogue panel.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {(showAll ? activeData : activeData.slice(0, FIRST_DESIGNS)).map((item, index) => {
                  const volTitle = item.title?.includes('Vol') 
                    ? item.title 
                    : (item.title ? `${item.title}` : `Vol. ${String(index + 1).padStart(2, '0')}`);

                  return (
                    <div
                      key={item._id || index}
                      onClick={() => setSliderIndex(index)}
                      className="group cursor-pointer bg-white rounded overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_40px_rgba(212,175,55,0.15)] transition-all duration-500 flex flex-col h-full border border-gray-100 hover:border-[#D4AF37]/30 hover:-translate-y-2"
                    >
                      <div className="relative h-80 overflow-hidden bg-gray-100">
                        <img
                          src={item.imageUrl}
                          alt={volTitle}
                          className="w-full h-full object-cover object-top transform group-hover:scale-110 transition-transform duration-700 ease-in-out"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      </div>

                      <div className="p-8 md:p-10 flex flex-col flex-grow relative bg-white">
                        <h3 className="text-2xl font-bold mb-4 text-gray-900 group-hover:text-[#D4AF37] transition-colors duration-300 font-serif break-words">
                          {volTitle}
                        </h3>
                        {item.detail && (
                          <p className="text-gray-600 mb-8 leading-relaxed font-light line-clamp-3">{item.detail}</p>
                        )}

                        <div className="mt-auto flex items-center justify-between gap-3">
                          {/* The click goes up to the card, which opens the slider */}
                          <button
                            type="button"
                            className="inline-flex items-center text-gray-900 font-semibold uppercase text-sm tracking-widest hover:text-[#D4AF37] transition-colors group/link cursor-pointer"
                          >
                            View Design
                            <span className="ml-2 transform group-hover/link:translate-x-2 transition-transform duration-300 text-[#D4AF37]">
                              &rarr;
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleWhatsAppInquiry(item, index);
                            }}
                            className="text-green-600 hover:text-green-700 p-2 rounded hover:bg-green-50 transition cursor-pointer"
                            title="Inquire on WhatsApp"
                            aria-label={`Ask about ${volTitle} on WhatsApp`}
                          >
                            <AiOutlineWhatsApp className="text-2xl" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeData.length > FIRST_DESIGNS && (
              <div className="text-center mt-14">
                <button
                  type="button"
                  onClick={() => {
                    // Closing the long list: go back up to the section, not to a random place on the page
                    if (showAll) document.getElementById('catalogue')?.scrollIntoView();
                    setShowAll(!showAll);
                  }}
                  className="bg-[#0F172A] hover:bg-[#DFAC43] text-[#DFAC43] hover:text-[#0F172A] font-bold uppercase text-sm tracking-widest px-10 py-4 rounded shadow-md transition-colors duration-300 cursor-pointer"
                >
                  {showAll ? 'View Less' : `View More (${activeData.length - FIRST_DESIGNS})`}
                </button>
              </div>
            )}
          </>
        )}

      </div>

      {/* FULLSCREEN LIGHTBOX SLIDER MODAL */}
      {sliderIndex !== null && currentSliderItem && (
        <div 
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-black/95 backdrop-blur-md p-2 sm:p-4 select-none animate-[fadeIn_0.2s_ease-out]"
          onClick={() => setSliderIndex(null)}
        >
          {/* SLIDER TOP HEADER */}
          <div 
            className="w-full max-w-5xl mx-auto flex items-center justify-between text-white z-20 pt-1 pb-2 px-2 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="bg-[#DFAC43] text-black text-xs font-black px-2.5 py-0.5 rounded uppercase">
                {activeTab}
              </span>
              <span className="text-sm sm:text-base font-black tracking-wide text-white">
                {currentSliderItem.title || `Vol. ${String(sliderIndex + 1).padStart(2, '0')}`}
              </span>
              <span className="text-xs text-gray-400 font-bold hidden sm:inline">
                ({sliderIndex + 1} of {activeData.length})
              </span>
            </div>

            <button
              onClick={() => setSliderIndex(null)}
              className="text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded transition shadow"
              aria-label="Close slider"
            >
              <AiOutlineClose className="text-xl" />
            </button>
          </div>

          {/* MAIN SLIDER STAGE (FULL HEIGHT ADAPTIVE CONTAINER) */}
          <div 
            className="relative w-full max-w-5xl mx-auto flex-1 min-h-0 flex items-center justify-center my-auto px-2 sm:px-14 py-1"
            onClick={(e) => e.stopPropagation()}
          >
            {/* PREVIOUS BUTTON */}
            {activeData.length > 1 && (
              <button
                onClick={() => setSliderIndex((prev) => (prev - 1 + activeData.length) % activeData.length)}
                className="absolute left-1 sm:left-2 z-30 bg-black/70 hover:bg-[#DFAC43] text-white hover:text-black p-2.5 sm:p-3.5 rounded backdrop-blur-sm transition-all shadow-xl"
                aria-label="Previous Design"
              >
                <AiOutlineLeft className="text-lg sm:text-2xl" />
              </button>
            )}

            {/* CURRENT IMAGE (100% VISIBLE WITH ZERO CROPPING) */}
            <div className="w-full h-full flex items-center justify-center overflow-hidden">
              <img
                key={currentSliderItem._id || sliderIndex}
                src={currentSliderItem.imageUrl}
                alt={currentSliderItem.title || 'Design Volume'}
                className="max-h-full max-w-full w-auto h-auto object-contain rounded drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] transition-all duration-300 mx-auto"
              />
            </div>

            {/* NEXT BUTTON */}
            {activeData.length > 1 && (
              <button
                onClick={() => setSliderIndex((prev) => (prev + 1) % activeData.length)}
                className="absolute right-1 sm:right-2 z-30 bg-black/70 hover:bg-[#DFAC43] text-white hover:text-black p-2.5 sm:p-3.5 rounded backdrop-blur-sm transition-all shadow-xl"
                aria-label="Next Design"
              >
                <AiOutlineRight className="text-lg sm:text-2xl" />
              </button>
            )}
          </div>

          {/* SLIDER BOTTOM BAR (WHATSAPP INQUIRY & THUMBNAILS) */}
          <div 
            className="w-full max-w-4xl mx-auto flex flex-col items-center gap-2.5 z-20 pt-2 pb-1 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* ACTION BUTTON */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleWhatsAppInquiry(currentSliderItem, sliderIndex)}
                className="bg-green-600 hover:bg-green-500 text-white font-black text-xs sm:text-sm px-6 py-2 rounded shadow-lg flex items-center gap-2 transition hover:scale-105"
              >
                <AiOutlineWhatsApp className="text-lg" />
                Inquire on WhatsApp
              </button>
            </div>

            {/* THUMBNAIL STRIP */}
            {activeData.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto max-w-full px-2 py-1 no-scrollbar">
                {activeData.map((thumb, idx) => (
                  <button
                    key={thumb._id || idx}
                    onClick={() => setSliderIndex(idx)}
                    className={`relative w-10 h-12 sm:w-12 sm:h-14 rounded overflow-hidden shrink-0 border-2 transition-all ${
                      sliderIndex === idx 
                        ? 'border-[#DFAC43] scale-110 shadow-md' 
                        : 'border-transparent opacity-40 hover:opacity-100'
                    }`}
                  >
                    <img src={thumb.imageUrl} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </section>
  );
};

export default Catalogue;