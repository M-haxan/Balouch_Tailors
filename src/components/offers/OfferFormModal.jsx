import { tr } from '../../i18n/translate';
import { useState } from 'react';
import { useAddOffer, useUpdateOffer } from '../../hooks/useOffers';
import { FiPlus, FiX, FiLayers } from 'react-icons/fi';

// -------------------------------------------------------------
// OFFER FORM MODAL (ADD & EDIT)
// -------------------------------------------------------------
const OfferFormModal = ({ offer, closeModal }) => {
  const { mutate: addOffer, isPending: isAdding } = useAddOffer();
  const { mutate: updateOffer, isPending: isUpdating } = useUpdateOffer();
  const isEditing = Boolean(offer);

  const [title, setTitle] = useState(offer?.title || '');
  const [desc, setDesc] = useState(offer?.desc || '');
  const [order, setOrder] = useState(offer?.order || 0);
  const [detailInputs, setDetailInputs] = useState(
    offer?.details && offer.details.length > 0 ? offer.details : ['']
  );
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(offer?.imageUrl || '');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleDetailChange = (index, value) => {
    const updated = [...detailInputs];
    updated[index] = value;
    setDetailInputs(updated);
  };

  const addDetailField = () => {
    setDetailInputs([...detailInputs, '']);
  };

  const removeDetailField = (index) => {
    if (detailInputs.length > 1) {
      setDetailInputs(detailInputs.filter((_, i) => i !== index));
    } else {
      setDetailInputs(['']);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim() || !desc.trim()) {
      return alert(tr('Title and Description are required!'));
    }

    if (!isEditing && !imageFile && !imagePreview) {
      return alert(tr('Please select a service image!'));
    }

    const filteredDetails = detailInputs.map(d => d.trim()).filter(Boolean);

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('desc', desc.trim());
    formData.append('order', order);
    formData.append('details', JSON.stringify(filteredDetails));

    if (imageFile) {
      formData.append('image', imageFile);
    } else if (imagePreview && isEditing) {
      formData.append('imageUrl', imagePreview);
    }

    if (isEditing) {
      updateOffer({ id: offer._id, formData }, {
        onSuccess: () => closeModal()
      });
    } else {
      addOffer(formData, {
        onSuccess: () => closeModal()
      });
    }
  };

  const isPending = isAdding || isUpdating;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded shadow-2xl w-full max-w-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* HEADER */}
        <div className="bg-[#0F172A] text-white px-5 sm:px-6 py-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <FiLayers className="text-gold text-lg" />
            <h2 className="text-base sm:text-lg font-bold">
              {isEditing ? 'Edit Service / Offer' : 'Add New Service / Offer'}
            </h2>
          </div>
          <button 
            onClick={closeModal}
            className="text-gray-400 hover:text-white p-1 transition cursor-pointer"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          {/* TITLE & ORDER */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Service Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Bespoke Shalwar Kameez"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-gold outline-none font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                Display Order
              </label>
              <input
                type="number"
                placeholder="1, 2, 3..."
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-gold outline-none font-medium"
              />
            </div>
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
              Short Description *
            </label>
            <textarea
              required
              rows="3"
              placeholder="Provide a compelling overview for this service..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-gold outline-none font-medium resize-y"
            ></textarea>
          </div>

          {/* INCLUDED DETAILS (BULLET POINTS) */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold uppercase text-gray-700">
                What's Included / Service Features (Bullet Points)
              </label>
              <button
                type="button"
                onClick={addDetailField}
                className="text-xs text-[#0F172A] font-bold hover:text-gold flex items-center gap-1 cursor-pointer"
              >
                <FiPlus className="text-sm" /> Add Feature Point
              </button>
            </div>
            
            <div className="space-y-2">
              {detailInputs.map((detail, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-gray-400 text-xs font-bold w-4 text-center">{index + 1}.</span>
                  <input
                    type="text"
                    placeholder={`e.g. Premium fabrics including Egyptian cotton...`}
                    value={detail}
                    onChange={(e) => handleDetailChange(index, e.target.value)}
                    className="flex-1 border border-gray-300 rounded px-3 py-1.5 text-xs sm:text-sm focus:border-gold outline-none font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => removeDetailField(index)}
                    className="text-gray-400 hover:text-red-600 p-1.5 rounded transition cursor-pointer"
                    title="Remove point"
                  >
                    <FiX className="text-sm" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* IMAGE UPLOAD & PREVIEW */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
              Service Banner Image {isEditing ? '(Optional to replace)' : '*'}
            </label>
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="flex-1 w-full">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full border border-gray-300 rounded p-2 text-xs sm:text-sm bg-gray-50 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#0F172A] file:text-white hover:file:bg-gold hover:file:text-black cursor-pointer"
                />
                <p className="text-[11px] text-gray-500 mt-1 font-medium">
                  Recommended: <strong className="text-gray-800">4:3 Aspect Ratio</strong> (e.g. <span className="text-gold font-bold">800 × 600 px</span> or <span className="text-gold font-bold">600 × 480 px</span>) for perfect card framing.
                </p>
              </div>

              {imagePreview && (
                <div className="w-24 h-20 rounded border border-gray-200 overflow-hidden shrink-0 bg-gray-100 relative">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          {/* SUBMIT BUTTONS */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={closeModal}
              disabled={isPending}
              className="px-4 py-2 text-xs sm:text-sm font-bold text-gray-600 hover:bg-gray-100 rounded transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2 bg-[#0F172A] hover:bg-gold text-white hover:text-[#0F172A] text-xs sm:text-sm font-black rounded transition shadow flex items-center gap-2 cursor-pointer"
            >
              {isPending ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfferFormModal;
