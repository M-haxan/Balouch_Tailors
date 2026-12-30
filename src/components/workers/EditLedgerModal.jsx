import { useState } from 'react';
import { useUpdateLedgerEntry } from '../../hooks/useWorkers';
import { FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

// -------------------------------------------------------------
// COMPONENT: LEDGER ENTRY EDIT MODAL (ADMIN ONLY)
// -------------------------------------------------------------
const EditLedgerModal = ({ entry, closeModal, refetchLedger, refetchDetails }) => {
  const { mutate: updateLedger, isPending } = useUpdateLedgerEntry();
  const [amount, setAmount] = useState(entry.amount);
  const [date, setDate] = useState(new Date(entry.date).toISOString().substring(0, 10));
  const [description, setDescription] = useState(entry.description);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (amount === undefined || isNaN(amount) || Number(amount) < 0) {
      toast.error('Enter valid amount');
      return;
    }

    updateLedger({
      ledgerId: entry._id,
      data: {
        amount: Number(amount),
        date,
        description
      }
    }, {
      onSuccess: () => {
        refetchLedger();
        refetchDetails();
        closeModal();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div className="bg-white rounded shadow-2xl w-full max-w-md border border-gray-150 overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
          <h3 className="text-sm font-black text-black uppercase tracking-wider">Edit Ledger Entry</h3>
          <button onClick={closeModal} className="p-1.5 text-gray-400 hover:text-black transition rounded hover:bg-gray-200">
            <FiX className="text-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Amount (Rs)</label>
            <input
              required
              type="number"
              min="0"
              className="w-full px-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-bold text-sm"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Date</label>
            <input
              required
              type="date"
              className="w-full px-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-bold text-sm bg-white"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Description / Notes</label>
            <input
              required
              type="text"
              className="w-full px-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-semibold text-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-100 rounded transition text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="bg-black hover:bg-gray-800 text-white px-5 py-2 rounded font-bold transition text-xs"
            >
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditLedgerModal;
