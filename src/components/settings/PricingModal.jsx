import { useState } from 'react';
import { useAddTailoringService, useUpdateTailoringService } from '../../hooks/useTailoringServices';
import { FiX, FiCheck, FiLayers, FiTag } from 'react-icons/fi';
import { toast } from 'react-toastify';

// -------------------------------------------------------------
// STREAMLINED 2-FIELD MODAL (Category Name & Price Only)
// -------------------------------------------------------------
const PricingModal = ({ item, initialType = 'service', closeModal }) => {
  const { mutate: addTailoring, isPending: isAdding } = useAddTailoringService();
  const { mutate: updateTailoring, isPending: isUpdating } = useUpdateTailoringService();

  const isEditMode = Boolean(item);
  const isPending = isAdding || isUpdating;
  const isService = (item?.itemType || initialType) === 'service';

  const [serviceName, setServiceName] = useState(item?.serviceName || '');
  const [price, setPrice] = useState(item?.price !== undefined ? item.price : '');
  const [capacityUnits, setCapacityUnits] = useState(item?.capacityUnits ?? 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!serviceName.trim()) {
      toast.error(isService ? 'Category name is required' : 'Customization name is required');
      return;
    }
    if (price === '' || isNaN(price)) {
      toast.error('Valid price is required');
      return;
    }

    const payload = {
      itemType: isService ? 'service' : 'customization',
      serviceName: serviceName.trim(),
      price: Number(price),
      ...(isService ? { capacityUnits: capacityUnits === '' ? 1 : Number(capacityUnits) } : {})
    };

    if (isEditMode) {
      updateTailoring(
        { id: item._id, updatedData: payload },
        { onSuccess: () => closeModal() }
      );
    } else {
      addTailoring(payload, { onSuccess: () => closeModal() });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded shadow-2xl w-full max-w-md relative flex flex-col overflow-hidden border border-gray-100">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/70">
          <div className="flex items-center gap-2">
            {isService ? <FiLayers className="text-xl text-gold" /> : <FiTag className="text-xl text-gold" />}
            <h2 className="text-lg font-black text-gray-900">
              {isEditMode 
                ? `Edit ${isService ? 'Garment Category' : 'Customization'}`
                : `Add New ${isService ? 'Garment Category' : 'Customization'}`
              }
            </h2>
          </div>
          <button 
            onClick={closeModal} 
            className="text-gray-400 hover:text-black p-1.5 rounded hover:bg-gray-200 transition"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          
          <div>
            <label className="block text-xs font-black text-gray-700 uppercase tracking-wider mb-1.5">
              {isService ? 'Category Name *' : 'Customization Name *'}
            </label>
            <input 
              required
              type="text" 
              placeholder={isService ? 'e.g. Shalwar Qameez, Kurta, Waistcoat' : 'e.g. Jali Kanta, Double Silai, Fancy Button'} 
              value={serviceName} 
              onChange={(e) => setServiceName(e.target.value)} 
              className="w-full border-2 border-gray-200 focus:border-gold rounded p-3 outline-none text-sm font-bold text-gray-800 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-700 uppercase tracking-wider mb-1.5">
              {isService ? 'Base Price (Rs) *' : 'Add-on Price (Rs) *'}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-gray-400">PKR</span>
              <input 
                required
                type="number"
                min="0"
                placeholder={isService ? '1500' : '400'} 
                value={price} 
                onChange={(e) => setPrice(e.target.value)} 
                className="w-full border-2 border-gray-200 focus:border-gold rounded pl-14 pr-3 py-3 outline-none text-base font-black text-black transition"
              />
            </div>
          </div>

          {isService && (
            <label className="block">
              <span className="block text-xs font-black text-gray-700 uppercase tracking-wider mb-1.5">Counts as how many suits?</span>
              <input
                type="number"
                min="0"
                max="100"
                step="any"
                value={capacityUnits}
                onChange={(e) => setCapacityUnits(e.target.value)}
                className="w-full border-2 border-gray-200 focus:border-gold rounded p-3 outline-none text-base font-black text-black transition"
              />
              <span className="block text-[11px] text-gray-500 font-medium mt-1">For the booking calendar. Normal suit = 1. If a Sherwani takes the time of 4 suits, write 4.</span>
            </label>
          )}

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
            <button 
              type="button" 
              onClick={closeModal} 
              className="px-5 py-2.5 rounded border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-100 transition"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isPending} 
              className="bg-[#0F172A] text-gold hover:bg-gold hover:text-[#0F172A] px-6 py-2.5 rounded font-black text-xs transition shadow-md disabled:opacity-50 flex items-center gap-1.5"
            >
              <FiCheck />
              {isPending ? 'Saving...' : isEditMode ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PricingModal;
