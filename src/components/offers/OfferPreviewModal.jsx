import { FiX, FiCheckCircle } from 'react-icons/fi';

// -------------------------------------------------------------
// PREVIEW MODAL (Match Public Modal Feel)
// -------------------------------------------------------------
const OfferPreviewModal = ({ offer, closeModal }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative bg-white rounded shadow-2xl max-w-3xl w-full flex flex-col md:flex-row overflow-hidden max-h-[90vh] my-auto">
        <button 
          onClick={closeModal}
          className="absolute top-3 right-3 z-20 bg-white/90 hover:bg-white rounded p-2 text-gray-800 transition shadow cursor-pointer"
        >
          <FiX className="text-base" />
        </button>
        
        <div className="md:w-1/2 h-48 md:h-auto relative bg-gray-100 shrink-0">
          <img src={offer.imageUrl} alt={offer.title} className="w-full h-full object-cover" />
        </div>
        
        <div className="md:w-1/2 p-5 sm:p-7 flex flex-col overflow-y-auto">
          <span className="text-gold text-xs font-black tracking-widest uppercase mb-1">
            Service Details Preview
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 mb-3">
            {offer.title}
          </h3>
          <p className="text-gray-600 mb-5 text-xs sm:text-sm leading-relaxed font-medium">
            {offer.desc}
          </p>
          
          <h4 className="font-bold text-gray-900 mb-2 text-xs uppercase tracking-wider">What's Included:</h4>
          <ul className="space-y-2 mb-6 flex-grow">
            {(offer.details || []).map((detail, idx) => (
              <li key={idx} className="flex items-start text-xs text-gray-600">
                <FiCheckCircle className="text-gold text-sm mr-2 mt-0.5 shrink-0" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
          
          <div className="mt-auto pt-4 border-t border-gray-100">
            <button 
              onClick={closeModal}
              className="w-full bg-[#0F172A] hover:bg-gold text-white hover:text-[#0F172A] font-black py-2.5 rounded text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfferPreviewModal;
