import { useState } from 'react';
import { formatPhone } from '../../utils/formatters';
import { validatePassword } from '../../utils/validators';
import { useAddWorker, useUpdateWorker } from '../../hooks/useWorkers';
import { FiX, FiUser, FiPhone, FiBriefcase, FiUnlock, FiMapPin } from 'react-icons/fi';
import { toast } from 'react-toastify';

// -------------------------------------------------------------
// COMPONENT: WORKER FORM MODAL (ADD / EDIT)
// -------------------------------------------------------------
const WorkerFormModal = ({ worker, closeModal }) => {
  const { mutate: addWorker, isPending: isAdding } = useAddWorker();
  const { mutate: updateWorker, isPending: isUpdating } = useUpdateWorker();
  
  const isEditMode = Boolean(worker);
  const isPending = isAdding || isUpdating;

  const [formData, setFormData] = useState({
    name: worker?.name || '',
    phone: worker?.phone ? formatPhone(worker.phone) : '',
    password: '', // Password is required on create, optional on edit
    perSuitWage: worker?.perSuitWage || '',
    address: worker?.address || '',
    specialization: worker?.specialization || 'Complete Suit Stitcher',
    isActive: worker?.isActive !== undefined ? worker.isActive : true,
    canCreateOrder: Boolean(worker?.canCreateOrder),
    canDeliverOrder: Boolean(worker?.canDeliverOrder)
  });

  const [profileImage, setProfileImage] = useState(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setProfileImage(e.target.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isEditMode && !formData.password) {
      toast.error('Password is required for new workers');
      return;
    }

    if (formData.password) {
      const passwordStatus = validatePassword(formData.password);
      if (!passwordStatus.isValid) {
        toast.error(passwordStatus.error);
        return;
      }
    }

    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('phone', formData.phone);
    if (formData.password) {
      payload.append('password', formData.password);
    }
    payload.append('perSuitWage', formData.perSuitWage);
    payload.append('address', formData.address);
    payload.append('specialization', formData.specialization);
    payload.append('isActive', formData.isActive);
    payload.append('canCreateOrder', formData.canCreateOrder);
    payload.append('canDeliverOrder', formData.canDeliverOrder);

    if (profileImage) {
      payload.append('profileImage', profileImage);
    }

    if (isEditMode) {
      updateWorker({ id: worker._id, data: payload }, {
        onSuccess: () => closeModal()
      });
    } else {
      addWorker(payload, {
        onSuccess: () => closeModal()
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded shadow-2xl w-full max-w-xl relative flex flex-col max-h-[90vh] overflow-hidden border border-gray-150">
        
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-xl font-black text-black">
            {isEditMode ? `Edit Karigar: ${worker.name}` : 'Create Karigar Profile'}
          </h2>
          <button onClick={closeModal} className="p-2 text-gray-400 hover:text-black transition rounded hover:bg-gray-200">
            <FiX className="text-xl" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 flex-1">
          <form id="workerForm" onSubmit={handleSubmit} className="space-y-5">
            
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    required 
                    type="text" 
                    name="name" 
                    className="w-full pl-10 pr-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-semibold text-sm" 
                    value={formData.name} 
                    onChange={handleInputChange} 
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Phone Number (Login ID)</label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    required 
                    type="tel" 
                    name="phone" 
                    placeholder="e.g. 03001234567"
                    className="w-full pl-10 pr-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-semibold text-sm" 
                    value={formData.phone} 
                    onChange={handleInputChange} 
                  />
                </div>
              </div>
            </div>

            {/* Password & Photo */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">
                  {isEditMode ? 'Change Password (Optional)' : 'Set Password'}
                </label>
                <div className="relative">
                  <FiUnlock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    required={!isEditMode}
                    type="text" 
                    name="password" 
                    placeholder="Set simple login pin/pass"
                    className="w-full pl-10 pr-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-semibold text-sm" 
                    value={formData.password} 
                    onChange={handleInputChange} 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Profile Photo (Optional)</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="w-full px-2 py-1 border-2 border-gray-200 rounded outline-none text-xs file:mr-4 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-gray-100 hover:file:bg-gray-200" 
                  onChange={handleFileChange} 
                />
              </div>
            </div>
            {/* Financial Details */}
            <div className="bg-gray-55 p-4 rounded border border-gray-100 bg-gray-50">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Stitching Wage (Rs/Suit)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[10px] select-none">PKR</span>
                  <input 
                    required 
                    type="number" 
                    name="perSuitWage" 
                    min="0"
                    placeholder="e.g. 800"
                    className="w-full pl-12 pr-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-bold text-sm" 
                    value={formData.perSuitWage} 
                    onChange={handleInputChange} 
                  />
                </div>
              </div>
            </div>

            {/* Specialization & Address */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Specialization</label>
                <div className="relative">
                  <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select 
                    name="specialization" 
                    required
                    className="w-full pl-10 pr-3 py-2.5 border-2 border-gray-200 focus:border-black rounded outline-none font-bold text-xs bg-white" 
                    value={formData.specialization} 
                    onChange={handleInputChange} 
                  >
                    <option value="Complete Suit Stitcher">Complete Suit Stitcher</option>
                    <option value="Kameez Stitcher">Kameez Stitcher</option>
                    <option value="Cutter">Cutter</option>
                    <option value="Helper">Helper</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Residential Address</label>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    required
                    type="text" 
                    name="address" 
                    placeholder="Residential Address"
                    className="w-full pl-10 pr-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-semibold text-sm" 
                    value={formData.address} 
                    onChange={handleInputChange} 
                  />
                </div>
              </div>
            </div>

            {/* Portal Permissions & Status */}
            <div className="bg-gray-50 p-4 rounded border border-gray-200 space-y-3">
              <p className="text-xs font-black text-gray-900">Portal Permissions (اختیارات):</p>
              
              <div className="flex items-start gap-2">
                <input 
                  type="checkbox" 
                  name="canCreateOrder" 
                  id="formCanCreateOrder"
                  className="w-4 h-4 accent-[#0F172A] mt-0.5 cursor-pointer" 
                  checked={formData.canCreateOrder}
                  onChange={handleInputChange} 
                />
                <label htmlFor="formCanCreateOrder" className="text-xs text-gray-800 cursor-pointer">
                  <strong className="block text-gray-900">Allow Order Booking (نیا آرڈر بک کرنے کی اجازت)</strong>
                  <span className="text-[11px] text-gray-500">Allows worker to create new orders on their portal.</span>
                </label>
              </div>

              <div className="flex items-start gap-2">
                <input 
                  type="checkbox" 
                  name="canDeliverOrder" 
                  id="formCanDeliverOrder"
                  className="w-4 h-4 accent-[#0F172A] mt-0.5 cursor-pointer" 
                  checked={formData.canDeliverOrder}
                  onChange={handleInputChange} 
                />
                <label htmlFor="formCanDeliverOrder" className="text-xs text-gray-800 cursor-pointer">
                  <strong className="block text-gray-900">Allow Order Delivery & Cash Collection (آرڈر ڈیلیوری و کیش کاؤنٹر)</strong>
                  <span className="text-[11px] text-gray-500">Allows worker to settle cash and deliver ready orders.</span>
                </label>
              </div>

              {isEditMode && (
                <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                  <input 
                    type="checkbox" 
                    name="isActive" 
                    id="isActive"
                    className="w-4 h-4 accent-black cursor-pointer" 
                    checked={formData.isActive}
                    onChange={handleInputChange} 
                  />
                  <label htmlFor="isActive" className="text-xs font-bold text-gray-800 cursor-pointer">
                    Worker Active (Logins & suit assignments allowed)
                  </label>
                </div>
              )}
            </div>

          </form>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50/50 rounded-b flex justify-end gap-3">
          <button 
            type="button" 
            onClick={closeModal} 
            className="px-6 py-2 text-gray-600 font-bold hover:bg-gray-200 rounded transition text-sm"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            form="workerForm" 
            disabled={isPending} 
            className="bg-gold hover:bg-black text-black hover:text-gold px-8 py-2.5 font-black rounded transition shadow-md text-sm"
          >
            {isPending ? 'Saving...' : 'Save Karigar'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default WorkerFormModal;
