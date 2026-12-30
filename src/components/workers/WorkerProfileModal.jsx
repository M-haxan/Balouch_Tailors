import { useState, useEffect } from 'react';
import { formatPhone } from '../../utils/formatters';
import { validatePassword } from '../../utils/validators';
import { useUpdateWorker } from '../../hooks/useWorkers';
import {
  FiEdit,
  FiX,
  FiUser,
  FiPhone,
  FiBriefcase,
  FiUnlock,
  FiMapPin,
  FiBook,
  FiClock,
  FiFileText,
  FiTruck
} from 'react-icons/fi';
import { FaMoneyBillWave } from 'react-icons/fa';
import { toast } from 'react-toastify';

// -------------------------------------------------------------
// COMPONENT: WORKER PROFILE VIEW & EDIT MODAL
// -------------------------------------------------------------
const WorkerProfileModal = ({ worker: initialWorker, initialEdit = false, closeModal, openLedgerModal, openAdvanceModal }) => {
  const [isEditing, setIsEditing] = useState(initialEdit);
  const [worker, setWorker] = useState(initialWorker);
  const { mutate: updateWorker, isPending: isUpdating } = useUpdateWorker();

  const [formData, setFormData] = useState({
    name: initialWorker?.name || '',
    phone: initialWorker?.phone ? formatPhone(initialWorker.phone) : '',
    password: '',
    perSuitWage: initialWorker?.perSuitWage || '',
    address: initialWorker?.address || '',
    specialization: initialWorker?.specialization || 'Complete Suit Stitcher',
    isActive: initialWorker?.isActive !== undefined ? initialWorker.isActive : true,
    canCreateOrder: Boolean(initialWorker?.canCreateOrder),
    canDeliverOrder: Boolean(initialWorker?.canDeliverOrder)
  });

  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(initialWorker?.profileImage?.url || '');

  useEffect(() => {
    if (initialWorker) {
      setWorker(initialWorker);
      setFormData({
        name: initialWorker.name || '',
        phone: initialWorker.phone ? formatPhone(initialWorker.phone) : '',
        password: '',
        perSuitWage: initialWorker.perSuitWage || '',
        address: initialWorker.address || '',
        specialization: initialWorker.specialization || 'Complete Suit Stitcher',
        isActive: initialWorker.isActive !== undefined ? initialWorker.isActive : true,
        canCreateOrder: Boolean(initialWorker.canCreateOrder),
        canDeliverOrder: Boolean(initialWorker.canDeliverOrder)
      });
      setPreviewImage(initialWorker.profileImage?.url || '');
    }
  }, [initialWorker]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfileImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('phone', formData.phone);
    if (formData.password) {
      const passwordStatus = validatePassword(formData.password);
      if (!passwordStatus.isValid) {
        toast.error(passwordStatus.error);
        return;
      }
      payload.append('password', formData.password);
    }
    payload.append('perSuitWage', formData.perSuitWage);
    payload.append('address', formData.address);
    payload.append('specialization', formData.specialization);
    payload.append('isActive', formData.isActive);
    payload.append('canCreateOrder', Boolean(formData.canCreateOrder));
    payload.append('canDeliverOrder', Boolean(formData.canDeliverOrder));

    if (profileImage) {
      payload.append('profileImage', profileImage);
    }

    updateWorker({ id: worker._id, data: payload }, {
      onSuccess: (res) => {
        const updated = res?.data || res || {};
        const merged = {
          ...worker,
          name: formData.name,
          phone: formData.phone,
          perSuitWage: Number(formData.perSuitWage),
          address: formData.address,
          specialization: formData.specialization,
          isActive: formData.isActive,
          canCreateOrder: Boolean(formData.canCreateOrder),
          canDeliverOrder: Boolean(formData.canDeliverOrder),
          ...(updated._id ? updated : {})
        };
        setWorker(merged);
        setIsEditing(false);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded shadow-2xl w-full max-w-2xl relative flex flex-col max-h-[94vh] sm:max-h-[90vh] my-auto overflow-hidden">
        
        {/* MODAL HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3.5 sm:p-5 border-b border-gray-800 bg-[#0F172A] text-white gap-2.5 sm:gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-gold text-[#0F172A] flex items-center justify-center text-lg font-black shrink-0">
              <FiUser />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                {worker.name}
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-400">
                Karigar Profile & Settings Management
              </p>
            </div>
          </div>

          {/* Sub Tab Switcher in Header */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-1 bg-[#1E293B] p-1 rounded border border-gray-700 text-xs">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsEditing(false);
                }}
                className={`px-3 py-1 rounded font-bold transition cursor-pointer flex items-center gap-1 ${
                  !isEditing 
                    ? 'bg-gold text-[#0F172A] shadow-xs' 
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <FiUser className="text-xs" /> View
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                className={`px-3 py-1 rounded font-bold transition cursor-pointer flex items-center gap-1 ${
                  isEditing 
                    ? 'bg-gold text-[#0F172A] shadow-xs' 
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <FiEdit className="text-xs" /> Edit
              </button>
            </div>

            <button 
              type="button"
              onClick={closeModal} 
              className="p-1.5 text-gray-400 hover:text-white transition rounded hover:bg-gray-800 cursor-pointer"
            >
              <FiX className="text-xl" />
            </button>
          </div>
        </div>

        {/* MODAL BODY */}
        <div className="overflow-y-auto p-4 sm:p-6 flex-1 space-y-4 sm:space-y-6 overscroll-contain">
          
          {!isEditing ? (
            /* VIEW PROFILE MODE */
            <div className="space-y-4 sm:space-y-6">
              
              {/* Profile Card Banner */}
              <div className="bg-gradient-to-r from-gray-50 to-slate-50 p-5 rounded border border-gray-200 flex flex-col sm:flex-row items-center sm:items-start gap-5">
                {/* Avatar */}
                <div className="relative shrink-0">
                  {worker.profileImage?.url ? (
                    <img
                      src={worker.profileImage.url} 
                      alt={worker.name} 
                      className="w-20 h-20 rounded object-cover border-2 border-gold shadow-md" 
                    />
                  ) : (
                    <div className="w-20 h-20 rounded bg-[#0F172A] text-gold flex items-center justify-center text-2xl font-black uppercase shadow-md border-2 border-gold">
                      {worker.name ? worker.name[0] : 'W'}
                    </div>
                  )}
                  <span className={`absolute bottom-0 right-0 w-5 h-5 rounded border-2 border-white flex items-center justify-center ${
                    worker.isActive ? 'bg-green-500' : 'bg-red-500'
                  }`} title={worker.isActive ? 'Active Worker' : 'Inactive Worker'} />
                </div>

                {/* Worker Identity */}
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="text-xl font-black text-gray-900">{worker.name}</h3>
                    <span className={`px-2.5 py-0.5 rounded text-[11px] font-black uppercase tracking-wider w-fit mx-auto sm:mx-0 ${
                      worker.isActive 
                        ? 'bg-green-100 text-green-800 border border-green-200' 
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      {worker.isActive ? 'Active Karigar' : 'Inactive'}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 flex items-center justify-center sm:justify-start gap-1.5 font-medium">
                    <FiPhone className="text-gray-400" /> Phone (Login ID): <strong className="font-mono text-gray-800 font-bold">{formatPhone(worker.phone)}</strong>
                  </p>

                  <p className="text-xs text-gray-500 flex items-center justify-center sm:justify-start gap-1.5 font-medium">
                    <FiBriefcase className="text-gray-400" /> Role: <span className="bg-slate-200 text-gray-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{worker.specialization || 'Complete Suit Stitcher'}</span>
                  </p>
                </div>
              </div>

              {/* Metric Tiles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                
                <div className="bg-white p-4 rounded border border-gray-200 shadow-xs space-y-1">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Stitching Wage Rate</span>
                  <p className="text-xl font-black text-[#0F172A] font-sans">
                    Rs {worker.perSuitWage} <span className="text-xs text-gray-500 font-medium">/ suit</span>
                  </p>
                  <span className="text-[10px] text-gray-400 block">Standard wage paid per completed suit</span>
                </div>

                <div className="bg-white p-4 rounded border border-gray-200 shadow-xs space-y-1">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Advance Balance Due</span>
                  <p className="text-xl font-black text-red-600 font-sans">
                    Rs {(worker.advanceAmount || 0).toLocaleString()}
                  </p>
                  <span className="text-[10px] text-gray-400 block">Pending advance to be deducted from wage</span>
                </div>

              </div>

              {/* Details List */}
              <div className="bg-gray-50/70 p-4 rounded border border-gray-200 space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-gray-200/60">
                  <span className="text-gray-500 font-bold flex items-center gap-1.5">
                    <FiMapPin className="text-gray-400" /> Residential Address:
                  </span>
                  <span className="font-semibold text-gray-900">{worker.address || 'Not Provided'}</span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-gray-200/60">
                  <span className="text-gray-500 font-bold flex items-center gap-1.5">
                    <FiUnlock className="text-gray-400" /> Login Access:
                  </span>
                  <span className="font-semibold text-gray-900">Configured (Phone: {formatPhone(worker.phone)})</span>
                </div>

                {/* Permissions Snapshot in Profile */}
                <div className="py-2 border-b border-gray-200/60">
                  <span className="text-gray-500 font-bold block mb-1.5">Special Portal Access Permissions:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className={`p-2 rounded border flex items-center gap-2 ${
                      worker.canCreateOrder 
                        ? 'bg-amber-50 border-amber-300 text-amber-900' 
                        : 'bg-gray-100 border-gray-200 text-gray-500'
                    }`}>
                      <FiFileText className="text-base shrink-0" />
                      <div>
                        <p className="font-bold text-[11px]">Book / Create Orders</p>
                        <p className="text-[9px] opacity-75">{worker.canCreateOrder ? 'Allowed on Portal' : 'No Permission'}</p>
                      </div>
                    </div>

                    <div className={`p-2 rounded border flex items-center gap-2 ${
                      worker.canDeliverOrder 
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
                        : 'bg-gray-100 border-gray-200 text-gray-500'
                    }`}>
                      <FiTruck className="text-base shrink-0" />
                      <div>
                        <p className="font-bold text-[11px]">Deliver & Cash Collection</p>
                        <p className="text-[9px] opacity-75">{worker.canDeliverOrder ? 'Allowed on Portal' : 'No Permission'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {worker.createdAt && (
                  <div className="flex justify-between items-center py-1">
                    <span className="text-gray-500 font-bold flex items-center gap-1.5">
                      <FiClock className="text-gray-400" /> Registered On:
                    </span>
                    <span className="font-semibold text-gray-900 font-mono">
                      {new Date(worker.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Shortcut Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    closeModal();
                    openLedgerModal(worker);
                  }}
                  className="bg-[#0F172A] hover:bg-gray-800 text-white font-bold p-2.5 rounded text-xs transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <FiBook className="text-gold" /> View Khata Statement & Salary
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeModal();
                    openAdvanceModal(worker);
                  }}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-950 font-bold p-2.5 rounded text-xs transition flex items-center justify-center gap-2 border border-amber-200 cursor-pointer"
                >
                  <FaMoneyBillWave className="shrink-0" /> Manage Worker Advance
                </button>
              </div>

            </div>
          ) : (
            /* EDIT PROFILE MODE */
            <form id="profileEditForm" onSubmit={handleSave} className="space-y-4">
              
              {/* Photo Upload & Preview */}
              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded border border-gray-200">
                {previewImage ? (
                  <img
                    src={previewImage} 
                    alt="Preview" 
                    className="w-16 h-16 rounded object-cover border-2 border-gold shadow-xs shrink-0" 
                  />
                ) : (
                  <div className="w-16 h-16 rounded bg-[#0F172A] text-gold flex items-center justify-center text-xl font-black uppercase shrink-0">
                    {formData.name ? formData.name[0] : 'W'}
                  </div>
                )}
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Update Profile Photo</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="w-full text-xs text-gray-500 file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#0F172A] file:text-gold hover:file:bg-black cursor-pointer" 
                    onChange={handleFileChange} 
                  />
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Full Name *</label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      required 
                      type="text" 
                      name="name" 
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 focus:border-black rounded text-xs font-semibold outline-none" 
                      value={formData.name} 
                      onChange={handleInputChange} 
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Phone Number (Login ID) *</label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      required 
                      type="tel" 
                      name="phone" 
                      placeholder="e.g. 03001234567"
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 focus:border-black rounded text-xs font-semibold outline-none font-mono" 
                      value={formData.phone} 
                      onChange={handleInputChange} 
                    />
                  </div>
                </div>
              </div>

              {/* Password Change */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Change Password (Leave blank to keep current)</label>
                  <div className="relative">
                    <FiUnlock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text" 
                      name="password" 
                      placeholder="Enter new password/pin"
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 focus:border-black rounded text-xs font-semibold outline-none" 
                      value={formData.password} 
                      onChange={handleInputChange} 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Stitching Wage (Rs/Suit) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[10px]">PKR</span>
                    <input 
                      required 
                      type="number" 
                      name="perSuitWage" 
                      min="0"
                      className="w-full pl-11 pr-3 py-2 border border-gray-200 focus:border-black rounded text-xs font-bold outline-none" 
                      value={formData.perSuitWage} 
                      onChange={handleInputChange} 
                    />
                  </div>
                </div>
              </div>

              {/* Specialization & Address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Specialization</label>
                  <div className="relative">
                    <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select 
                      name="specialization" 
                      required
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 focus:border-black rounded text-xs font-bold bg-white outline-none" 
                      value={formData.specialization} 
                      onChange={handleInputChange} 
                    >
                      <option value="Complete Suit Stitcher">Complete Suit Stitcher</option>
                      <option value="Kameez Stitcher">Kameez Stitcher</option>
                      <option value="Salwar Stitcher">Salwar Stitcher</option>
                      <option value="Coat Specialist">Coat Specialist</option>
                      <option value="Cutter">Cutter</option>
                      <option value="Helper">Helper</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Residential Address</label>
                  <div className="relative">
                    <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text" 
                      name="address" 
                      placeholder="e.g. Street 4, Tailor Market"
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 focus:border-black rounded text-xs font-semibold outline-none" 
                      value={formData.address} 
                      onChange={handleInputChange} 
                    />
                  </div>
                </div>
              </div>

              {/* Active Toggle & Permissions */}
              <div className="space-y-3 bg-gray-50 p-3.5 rounded border border-gray-200">
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    name="isActive" 
                    id="profileIsActive"
                    className="w-4 h-4 accent-black cursor-pointer" 
                    checked={formData.isActive}
                    onChange={handleInputChange} 
                  />
                  <label htmlFor="profileIsActive" className="text-xs font-bold text-gray-800 cursor-pointer">
                    Active Worker Status (Allows logging in and receiving suit assignments)
                  </label>
                </div>

                {/* Special Portal Permissions */}
                <div className="pt-2 border-t border-gray-200 space-y-2">
                  <p className="text-xs font-black text-gray-900">Extra Worker Portal Access:</p>
                  
                  <div className="flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      name="canCreateOrder" 
                      id="profileCanCreateOrder"
                      className="w-4 h-4 accent-[#0F172A] mt-0.5 cursor-pointer" 
                      checked={formData.canCreateOrder}
                      onChange={handleInputChange} 
                    />
                    <label htmlFor="profileCanCreateOrder" className="text-xs text-gray-800 cursor-pointer">
                      <strong className="block text-gray-900">Allow Order Booking / Creation </strong>
                      <span className="text-[11px] text-gray-500">Worker can book customer orders directly from their dashboard.</span>
                    </label>
                  </div>

                  <div className="flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      name="canDeliverOrder" 
                      id="profileCanDeliverOrder"
                      className="w-4 h-4 accent-[#0F172A] mt-0.5 cursor-pointer" 
                      checked={formData.canDeliverOrder}
                      onChange={handleInputChange} 
                    />
                    <label htmlFor="profileCanDeliverOrder" className="text-xs text-gray-800 cursor-pointer">
                      <strong className="block text-gray-900">Allow Order Delivery & Cash Collection </strong>
                      <span className="text-[11px] text-gray-500">Worker can deliver completed suits, enter received cash, and print Receiving Slips.</span>
                    </label>
                  </div>
                </div>
              </div>

            </form>
          )}

        </div>

        {/* MODAL FOOTER */}
        <div className="p-3.5 sm:p-5 border-t border-gray-100 bg-gray-50 flex justify-between items-center shrink-0">
          {!isEditing ? (
            <>
              <button 
                type="button" 
                onClick={closeModal} 
                className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-200 rounded text-xs transition cursor-pointer"
              >
                Close
              </button>
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsEditing(true);
                }} 
                className="bg-gold hover:bg-[#0F172A] text-[#0F172A] hover:text-gold px-5 py-2 font-black rounded text-xs transition shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <FiEdit /> Edit Profile Details
              </button>
            </>
          ) : (
            <>
              <button 
                type="button" 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsEditing(false);
                }} 
                className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-200 rounded text-xs transition cursor-pointer"
              >
                Cancel Editing
              </button>
              <button 
                type="submit" 
                form="profileEditForm" 
                disabled={isUpdating} 
                className="bg-[#0F172A] hover:bg-gold text-gold hover:text-[#0F172A] px-6 py-2.5 font-black rounded text-xs transition shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isUpdating ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default WorkerProfileModal;
