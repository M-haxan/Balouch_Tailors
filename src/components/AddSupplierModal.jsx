import { useState } from 'react';
import FormModal, { FIELD } from './FormModal';
import { useAddSupplier } from '../hooks/useExpenses';

export const SUPPLIER_CATEGORIES = [
  'Bukram & Canvas',
  'Kaj & Buttons',
  'Thread & Zips',
  'Fabric & Linings',
  'Machine & Parts',
  'General Accessories',
  'Other'
];

const AddSupplierModal = ({ closeModal }) => {
  const { mutate: addSupplier, isPending } = useAddSupplier();
  const [form, setForm] = useState({
    shopName: '',
    name: '',
    phone: '',
    category: 'Bukram & Canvas',
    address: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addSupplier(form, {
      onSuccess: () => closeModal()
    });
  };

  return (
    <FormModal
      title="Register Material Vendor"
      subtitle="Add details of Bukram, Kaj, Button or Thread shop."
      closeModal={closeModal}
      onSubmit={handleSubmit}
      isPending={isPending}
      submitLabel="Save Material Vendor"
      pendingLabel="Saving Vendor..."
    >
      <div>
        <label className="block text-gray-700 mb-1">Dukan / Shop Name *</label>
        <input 
          required
          type="text" 
          placeholder="e.g. Madina Bukram & Button Store" 
          value={form.shopName}
          onChange={(e) => setForm({ ...form, shopName: e.target.value })}
          className={`${FIELD} font-medium text-sm`}
        />
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Contact Person / Malik Name *</label>
        <input 
          required
          type="text" 
          placeholder="e.g. Haji Abdul Rehman" 
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={`${FIELD} font-medium text-sm`}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-gray-700 mb-1">Phone Number *</label>
          <input 
            required
            type="text" 
            placeholder="0300-1234567" 
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={`${FIELD} font-medium text-sm`}
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-1">Category *</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className={`${FIELD} font-medium text-xs bg-white`}
          >
            {SUPPLIER_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Market Address (Optional)</label>
        <input 
          type="text" 
          placeholder="e.g. Shop # 14, Cloth Market" 
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className={`${FIELD} font-medium text-sm`}
        />
      </div>
    </FormModal>
  );
};

export default AddSupplierModal;
