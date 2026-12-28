import { useState } from 'react';
import { FiUserPlus, FiX } from 'react-icons/fi';
import { useAddFamilyMember } from '../hooks/useFamily';

export const RELATIONS = ['Son', 'Daughter', 'Wife', 'Husband', 'Brother', 'Sister', 'Father', 'Mother', 'Grandson', 'Nephew', 'Other'];

// Adds a person to the head's family. Only the name is needed; sizes are recorded in the next step (onAdded).
const FamilyMemberFormModal = ({ head, onAdded, closeModal }) => {
  const { mutate: addMember, isPending } = useAddFamilyMember();
  const [form, setForm] = useState({ name: '', relation: 'Son', phone: '' });
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    addMember({ customerId: head._id, data: form }, { onSuccess: (res) => onAdded(res.member) });
  };

  const inputClass = 'w-full border-2 border-gray-200 focus:border-black rounded p-2.5 text-xs font-bold outline-none bg-white';

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded shadow-2xl w-full max-w-md border border-gray-200">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
          <h2 className="text-base font-black text-gray-900 flex items-center gap-2">
            <FiUserPlus className="text-[#DFAC43]" /> Add Family Member
          </h2>
          <button type="button" onClick={closeModal} className="p-2 text-gray-400 hover:text-black" aria-label="Close"><FiX /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-gray-600 font-semibold">
            Family head: <strong className="text-black">{head.name}</strong>. Phone, address and khata of the head are used.
          </p>
          <label className="block text-xs font-bold text-gray-600">
            Name *
            <input autoFocus required maxLength={100} value={form.name} onChange={set('name')} className={`${inputClass} mt-1`} />
          </label>
          <label className="block text-xs font-bold text-gray-600">
            Relation to {head.name}
            <select value={form.relation} onChange={set('relation')} className={`${inputClass} mt-1`}>
              {RELATIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label className="block text-xs font-bold text-gray-600">
            Own phone (optional)
            <input value={form.phone} onChange={set('phone')} placeholder="Leave empty to use the head's number" className={`${inputClass} mt-1`} />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded text-xs">Cancel</button>
            <button type="submit" disabled={isPending} className="px-5 py-2 bg-[#0F172A] hover:bg-[#DFAC43] text-[#DFAC43] hover:text-[#0F172A] font-black rounded text-xs disabled:opacity-50">
              {isPending ? 'Saving...' : 'Save & Add Sizes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FamilyMemberFormModal;
