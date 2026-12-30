import { useState } from 'react';
import { useAddTemplates, useUpdateTemplates } from '../../hooks/useTemplates';
import { FiTrash2, FiPlus, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

// -------------------------------------------------------------
// TEMPLATE MODAL COMPONENT (Dynamic Fields Logic)
// -------------------------------------------------------------
const TemplateModal = ({ item, closeModal }) => {
  const { mutate: addTemplate, isPending: isAdding } = useAddTemplates();
  const { mutate: updateTemplate, isPending: isUpdating } = useUpdateTemplates();
  
  const isEditMode = Boolean(item);
  const isPending = isAdding || isUpdating;

  const [categoryname, setCategoryname] = useState(item?.categoryname || '');
  const [fields, setFields] = useState(item?.fields || ['Length', 'Chest']);

  const handleAddField = () => {
    setFields([...fields, '']);
  };

  const handleFieldChange = (index, value) => {
    const newFields = [...fields];
    newFields[index] = value;
    setFields(newFields);
  };

  const handleRemoveField = (index) => {
    const newFields = fields.filter((_, i) => i !== index);
    setFields(newFields);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanFields = fields.filter(f => f.trim() !== '');
    
    if (!categoryname.trim() || cleanFields.length === 0) {
      toast.error("Please enter category name and at least one field.");
      return;
    }

    const payload = { categoryname, fields: cleanFields };

    if (isEditMode) {
      updateTemplate({ id: item._id, data: payload }, { onSuccess: () => closeModal() });
    } else {
      addTemplate(payload, { onSuccess: () => closeModal() });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded shadow w-full max-w-lg relative flex flex-col max-h-[90vh] overflow-hidden border border-gray-100">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center p-5 sm:p-6 border-b border-gray-100 bg-gray-50/70">
          <h2 className="text-lg sm:text-xl font-black text-black">
            {isEditMode ? `Edit Template: ${item.categoryname}` : 'Create New Template'}
          </h2>
          <button onClick={closeModal} className="text-gray-400 hover:text-black p-1.5 rounded hover:bg-gray-200 transition">
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6 overflow-y-auto">
          <div>
            <label className="block text-xs font-black text-gray-700 uppercase tracking-wider mb-2">
              Category Name *
            </label>
            <input 
              type="text" 
              required
              placeholder="e.g. Shalwar Kameez, Waistcoat, Safari Suit" 
              value={categoryname} 
              onChange={(e) => setCategoryname(e.target.value)} 
              className="w-full border border-gray-300 focus:border-gold rounded p-3 outline-none text-sm font-semibold"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-xs font-black text-gray-700 uppercase tracking-wider">
                Measurement Fields *
              </label>
              <button 
                type="button" 
                onClick={handleAddField}
                className="text-xs font-black text-[#0F172A] hover:text-gold flex items-center gap-1 transition"
              >
                <FiPlus /> Add Field
              </button>
            </div>

            <div className="space-y-3">
              {fields.map((field, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input 
                    type="text" 
                    placeholder={`Field #${idx + 1} (e.g. Length, Collar)`} 
                    value={field} 
                    onChange={(e) => handleFieldChange(idx, e.target.value)} 
                    className="flex-1 border border-gray-300 focus:border-gold rounded p-2.5 outline-none text-sm font-medium"
                  />
                  {fields.length > 1 && (
                    <button 
                      type="button" 
                      onClick={() => handleRemoveField(idx)}
                      className="text-gray-400 hover:text-red-600 p-2 transition"
                    >
                      <FiTrash2 />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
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
              className="bg-[#0F172A] text-gold hover:bg-gold hover:text-[#0F172A] px-6 py-2.5 rounded font-black text-xs transition shadow-md disabled:opacity-50"
            >
              {isPending ? 'Saving...' : isEditMode ? 'Update Template' : 'Create Template'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TemplateModal;
