import { FiImage } from 'react-icons/fi';

const SuitPhotoCard = ({ suit }) => (
  <div className="bg-white rounded border border-gray-200 p-2.5 sm:p-3 shadow-2xs space-y-2">
    <div className="flex justify-between items-center text-xs">
      <span className="text-[10px] font-black text-gray-700 uppercase tracking-wider flex items-center gap-1">
        <FiImage className="text-gold" /> Suit & Fabric Photo
      </span>
      {suit.fabricImage?.url && (
        <a 
          href={suit.fabricImage.url} 
          target="_blank" 
          rel="noreferrer" 
          className="text-[10px] text-blue-600 font-bold hover:underline"
        >
          Open Full Photo
        </a>
      )}
    </div>
    
    <div className="w-full h-36 sm:h-40 bg-gray-100 rounded overflow-hidden border border-gray-200 flex items-center justify-center relative group">
      {suit.fabricImage?.url ? (
        <img 
          src={suit.fabricImage.url} 
          alt="Suit Fabric" 
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
      ) : (
        <div className="text-center p-3 text-gray-400 space-y-1">
          <FiImage className="text-3xl mx-auto text-gray-300" />
          <p className="text-[11px] font-bold text-gray-600">No Fabric Photo Attached</p>
          <p className="text-[10px] text-gray-400">{suit.fabricDetails || 'Standard Fabric'}</p>
        </div>
      )}
    </div>
  </div>
);

export default SuitPhotoCard;
