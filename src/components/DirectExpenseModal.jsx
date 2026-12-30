import { useState } from 'react';
import FormModal, { FIELD } from './FormModal';
import { useAddDirectExpense } from '../hooks/useExpenses';

export const EXPENSE_CATEGORIES = [
  'Material & Supplies',
  'Shop Rent',
  'Electricity & Utilities',
  'Machine Maintenance & Oil',
  'Tea & Refreshment',
  'Worker Food / Daily Allowance',
  'Staff Salary / Other Labor',
  'Packaging & Bags',
  'Misc & General'
];

// -------------------------------------------------------------
// MODAL: LOG DIRECT OPERATIONAL SHOP EXPENSE
const DirectExpenseModal = ({ closeModal }) => {
  const { mutate: addExpense, isPending } = useAddDirectExpense();
  const [form, setForm] = useState({
    title: '',
    category: 'Electricity & Utilities',
    amount: '',
    paidTo: '',
    paymentMethod: 'Cash',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addExpense(form, {
      onSuccess: () => closeModal()
    });
  };

  return (
    <FormModal
      title="Log Shop Expense"
      subtitle="Record rent, utility bills, machine oil, tea or general expenses."
      closeModal={closeModal}
      onSubmit={handleSubmit}
      isPending={isPending}
      submitLabel="Save Expense Record"
      pendingLabel="Logging Expense..."
    >
      <div>
        <label className="block text-gray-700 mb-1">Expense Title / Description *</label>
        <input 
          required
          type="text" 
          placeholder="e.g. Shop Electricity Bill - September" 
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className={`${FIELD} font-medium text-sm`}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-gray-700 mb-1">Category *</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className={`${FIELD} font-medium text-xs bg-white`}
          >
            {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-gray-700 mb-1">Amount (Rs) *</label>
          <input 
            required
            type="number" 
            min="1"
            placeholder="4500" 
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className={`${FIELD} font-black text-sm`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-gray-700 mb-1">Date *</label>
          <input 
            required
            type="date" 
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={`${FIELD} font-medium text-xs bg-white`}
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-1">Paid To / Recipient</label>
          <input 
            type="text" 
            placeholder="e.g. WAPDA / Landlord" 
            value={form.paidTo}
            onChange={(e) => setForm({ ...form, paidTo: e.target.value })}
            className={`${FIELD} font-medium text-sm`}
          />
        </div>
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Payment Method</label>
        <select
          value={form.paymentMethod}
          onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
          className={`${FIELD} font-medium text-xs bg-white`}
        >
          <option value="Cash">Cash</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="JazzCash/EasyPaisa">JazzCash / EasyPaisa</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Notes (Optional)</label>
        <input 
          type="text" 
          placeholder="e.g. Receipt # 104" 
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className={`${FIELD} font-medium text-xs`}
        />
      </div>
    </FormModal>
  );
};

export default DirectExpenseModal;
