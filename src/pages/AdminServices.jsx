import { useState } from 'react';
import { useGetOffers, useDeleteOffer } from '../hooks/useOffers';
import Preloader from '../components/Preloader';
import { FiPlus, FiEdit, FiTrash2, FiLayers, FiList, FiEye } from 'react-icons/fi';
import OfferFormModal from '../components/offers/OfferFormModal';
import OfferPreviewModal from '../components/offers/OfferPreviewModal';

const AdminServices = () => {
  const { data: offersList = [], isLoading, isError } = useGetOffers();
  const { mutate: deleteOffer, isPending: isDeleting } = useDeleteOffer();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewOffer, setPreviewOffer] = useState(null);

  const openModal = (offer = null) => {
    setEditingOffer(offer);
    setIsModalOpen(true);
  };

  const handleDelete = (id, title) => {
    deleteOffer(id);
  };

  const filteredOffers = offersList.filter(offer => 
    offer.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    offer.desc?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) return <Preloader size="page" />;
  if (isError) return <div className="text-red-500 text-center py-10 font-bold">Failed to load services & offers data.</div>;

  return (
    <div className="bg-white rounded shadow-sm p-4 sm:p-6 space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-gray-100 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded bg-[#0F172A] text-gold flex items-center justify-center font-bold shrink-0 shadow-xs">
              <FiLayers className="text-lg" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
              Manage Services & Offers
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium max-w-2xl leading-relaxed">
            Control the "What we offer our Clients" cards and service details shown on the website landing page.
          </p>
        </div>

        <button
          onClick={() => openModal()}
          className="w-full sm:w-auto bg-[#0F172A] text-gold hover:bg-gold hover:text-[#0F172A] px-4 py-2.5 rounded text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 shadow-sm shrink-0 whitespace-nowrap cursor-pointer"
        >
          <FiPlus className="text-base shrink-0" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* FILTER & STATS BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-gray-50 p-3 sm:p-3.5 rounded border border-gray-200">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
            Total Services: <strong className="text-black text-sm">{offersList.length}</strong>
          </span>
        </div>
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Search service title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 rounded bg-white border border-gray-300 text-xs font-medium outline-none focus:border-gold transition shadow-2xs"
          />
        </div>
      </div>

      {/* OFFERS GRID */}
      {filteredOffers.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded border border-dashed border-gray-300">
          <FiLayers className="mx-auto text-4xl text-gray-400 mb-2" />
          <p className="text-gray-500 font-bold text-sm">No services or offers found.</p>
          <p className="text-gray-400 text-xs mt-1">Click the "Add New Service" button above to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[540px]:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {filteredOffers.map((offer) => (
            <div 
              key={offer._id} 
              className="group bg-white rounded border border-gray-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col h-full"
            >
              {/* IMAGE HEADER */}
              <div className="relative h-48 bg-gray-100 overflow-hidden">
                <img
                  src={offer.imageUrl}
                  alt={offer.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-sm text-gold text-[10px] font-black px-2.5 py-0.5 rounded shadow-xs">
                  Order #{offer.order || 0}
                </div>
              </div>

              {/* CARD BODY */}
              <div className="p-4 sm:p-5 flex flex-col flex-grow">
                <h3 className="font-bold text-base sm:text-lg text-gray-900 group-hover:text-gold transition-colors leading-snug">
                  {offer.title}
                </h3>
                
                <p className="text-xs text-gray-600 mt-2 line-clamp-3 leading-relaxed font-medium">
                  {offer.desc}
                </p>

                {/* INCLUDED DETAILS PREVIEW */}
                {offer.details && offer.details.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1">
                      <FiList className="text-xs" /> Included Features ({offer.details.length}):
                    </p>
                    <ul className="space-y-1">
                      {offer.details.slice(0, 3).map((item, idx) => (
                        <li key={idx} className="text-[11px] text-gray-700 flex items-start gap-1.5 line-clamp-1">
                          <span className="text-gold font-bold">•</span>
                          <span className="truncate">{item}</span>
                        </li>
                      ))}
                      {offer.details.length > 3 && (
                        <li className="text-[10px] text-gray-400 italic font-medium">
                          +{offer.details.length - 3} more points
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                {/* ACTIONS */}
                <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between gap-1.5">
                  <button
                    onClick={() => setPreviewOffer(offer)}
                    className="text-xs font-bold text-gray-600 hover:text-black flex items-center gap-1 px-2.5 py-1.5 rounded hover:bg-gray-100 transition cursor-pointer shrink-0"
                  >
                    <FiEye className="text-xs sm:text-sm" /> <span>Preview</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openModal(offer)}
                      className="text-[11px] sm:text-xs font-bold text-gray-800 hover:text-black bg-gray-100 hover:bg-gray-200 px-2.5 sm:px-3 py-1.5 rounded transition flex items-center gap-1 border border-gray-200 cursor-pointer"
                    >
                      <FiEdit className="text-xs" /> <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(offer._id, offer.title)}
                      disabled={isDeleting}
                      className="text-[11px] sm:text-xs font-bold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-2.5 sm:px-3 py-1.5 rounded transition flex items-center gap-1 border border-red-100 cursor-pointer"
                    >
                      <FiTrash2 className="text-xs" /> <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <OfferFormModal
          offer={editingOffer}
          closeModal={() => setIsModalOpen(false)}
        />
      )}

      {/* PREVIEW MODAL */}
      {previewOffer && (
        <OfferPreviewModal
          offer={previewOffer}
          closeModal={() => setPreviewOffer(null)}
        />
      )}
    </div>
  );
};

export default AdminServices;
