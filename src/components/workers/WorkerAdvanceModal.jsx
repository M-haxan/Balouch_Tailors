import { useState } from 'react';
import { useAddWorkerAdvance } from '../../hooks/useWorkers';
import { FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

// -------------------------------------------------------------
// COMPONENT: WORKER ADVANCE PAYMENTS MODAL
// -------------------------------------------------------------
const WorkerAdvanceModal = ({ worker, closeModal }) => {
  const { mutate: addAdvance, isPending } = useAddWorkerAdvance();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    addAdvance({
      id: worker._id,
      data: {
        amount: Number(amount),
        operation: 'add',
        description: description || 'Advance Taken (Kharcha)',
        date
      }
    }, {
      onSuccess: () => {
        closeModal();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded shadow-2xl w-full max-w-md border border-gray-150 overflow-hidden">
        
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
          <div>
            <h2 className="text-lg font-black text-black">Record Advance (Kharcha): {worker.name}</h2>
            <p className="text-xs text-gray-500 font-bold mt-0.5">Current Advance Balance: Rs {worker.advanceAmount}</p>
          </div>
          <button onClick={closeModal} className="p-2 text-gray-400 hover:text-black transition rounded hover:bg-gray-200">
            <FiX className="text-xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Amount input */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Enter Amount (Rs)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[11px] select-none">PKR</span>
              <input 
                required 
                type="number" 
                min="1"
                placeholder="e.g. 500"
                className="w-full pl-12 pr-3 py-3 border-2 border-gray-200 focus:border-black rounded outline-none font-black text-lg" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          {/* Date Picker */}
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

          {/* Description / Notes */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Description / Notes (Optional)</label>
            <input 
              type="text"
              placeholder="e.g. Daily kharcha, emergency cash"
              className="w-full px-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-semibold text-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={closeModal} 
              className="px-4 py-2.5 text-gray-500 font-bold hover:bg-gray-100 rounded transition text-xs"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isPending}
              className="bg-black hover:bg-gray-800 text-white px-6 py-2.5 rounded font-bold transition text-xs"
            >
              {isPending ? 'Logging Kharcha...' : 'Save Advance'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default WorkerAdvanceModal;
