import { useState } from 'react';
import { FiAlertTriangle, FiCheck } from 'react-icons/fi';
import FormModal, { FIELD } from './FormModal';
import { useAddSupplierPurchase } from '../hooks/useExpenses';

const PurchaseMaterialModal = ({ supplier, closeModal }) => {
  const { mutate: addPurchase, isPending } = useAddSupplierPurchase();
  const [form, setForm] = useState({
    itemDetails: '',
    amount: '',
    paymentStatus: 'Unpaid', // 'Paid' | 'Unpaid'
    paymentMethod: 'Cash',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addPurchase({
      id: supplier._id,
      data: form
    }, {
      onSuccess: () => closeModal()
    });
  };

  return (
    <FormModal
      title="Goods Purchase Entry"
      subtitle={<>Vendor: <span className="font-bold text-black">{supplier.shopName}</span> ({supplier.category})</>}
      closeModal={closeModal}
      onSubmit={handleSubmit}
      isPending={isPending}
      submitLabel="Save Purchase Entry"
      pendingLabel="Logging Purchase..."
    >
      <div>
        <label className="block text-gray-700 mb-1">Item Details</label>
        <input 
          required
          type="text" 
          placeholder="e.g. 5 Roll Hard Bukram + 20 pkt Black Buttons" 
          value={form.itemDetails}
          onChange={(e) => setForm({ ...form, itemDetails: e.target.value })}
          className={`${FIELD} font-medium text-sm`}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-gray-700 mb-1">Total Bill / Amount (Rs) *</label>
          <input 
            required
            type="number" 
            min="1"
            placeholder="3500" 
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className={`${FIELD} font-black text-sm`}
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-1">Purchase Date *</label>
          <input 
            required
            type="date" 
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={`${FIELD} font-medium text-xs bg-white`}
          />
        </div>
      </div>

      {/* Payment Status (Cash Paid now vs Added to Udhar) */}
      <div className="bg-gray-50 p-3 rounded border border-gray-200 space-y-2">
        <span className="block text-gray-700 font-bold">Payment Condition:</span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setForm({ ...form, paymentStatus: 'Unpaid' })}
            className={`py-2.5 px-2 rounded font-bold text-xs transition border flex items-center justify-center gap-2 text-center cursor-pointer ${
              form.paymentStatus === 'Unpaid'
                ? 'bg-gold text-black border-gold shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
            }`}
          >
            <FiAlertTriangle className="text-sm shrink-0" />
            <span className="leading-tight">
              Outstanding Due
              <span className="block text-[10px] font-medium opacity-90">(Add to Ledger)</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setForm({ ...form, paymentStatus: 'Paid' })}
            className={`py-2.5 px-2 rounded font-bold text-xs transition border flex items-center justify-center gap-2 text-center cursor-pointer ${
              form.paymentStatus === 'Paid'
                ? 'bg-green-600 text-white border-green-700 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
            }`}
          >
            <FiCheck className="text-base shrink-0" />
            <span className="leading-tight">
              Paid Cash Directly
              <span className="block text-[10px] font-medium opacity-90">(Full Paid)</span>
            </span>
          </button>
        </div>
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Notes / Extra Detail</label>
        <input 
          type="text" 
          placeholder="e.g. Bill # 402 - Brought by Worker" 
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className={`${FIELD} font-medium text-xs`}
        />
      </div>
    </FormModal>
  );
};

export default PurchaseMaterialModal;
