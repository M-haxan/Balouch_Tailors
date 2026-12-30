import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiAlertTriangle } from 'react-icons/fi';
import { useRejectSuit } from '../../hooks/useWorkers';

const ReworkModal = ({ orderId, suit, closeModal }) => {
  const [reworkNotes, setReworkNotes] = useState('');
  const { mutate: rejectSuit, isPending: isRejecting } = useRejectSuit();

  const handleSubmit = () => {
    if (!reworkNotes.trim()) {
      toast.error('Please specify the reason for alteration / rework.');
      return;
    }
    rejectSuit({ orderId, suitId: suit._id, reworkNotes }, { onSuccess: closeModal });
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded shadow-2xl w-full max-w-md p-6 space-y-4 border border-red-200 animate-scale-up">
        <div className="flex items-center gap-2 text-red-600">
          <FiAlertTriangle className="text-2xl" />
          <h3 className="text-base font-black uppercase tracking-wider">Send Suit for Rework / Alteration</h3>
        </div>
        
        <p className="text-xs text-gray-500 font-medium">
          Suit: <strong>{suit.fabricDetails}</strong> (Wearer: {suit.wearer?.name || 'Customer'})
        </p>

        <div className="space-y-1">
          <label className="block text-[11px] font-black text-gray-700 uppercase">
            Alteration / Defect Reason:
          </label>
          <textarea
            rows={3}
            value={reworkNotes}
            onChange={(e) => setReworkNotes(e.target.value)}
            placeholder="e.g. Collar adjustment, shorten length by 1 inch, loosen sleeve..."
            className="w-full border-2 border-gray-200 focus:border-red-500 rounded p-3 text-xs outline-none font-medium text-gray-800"
          />
        </div>

        <p className="text-[10px] text-red-600 bg-red-50 p-2 rounded font-bold flex items-center gap-1">
          <FiAlertTriangle className="text-red-600 shrink-0" /> Note: Worker wage will remain on hold until alteration is completed and approved.
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-black rounded transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isRejecting}
            className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-5 py-2 rounded transition shadow cursor-pointer"
          >
            Submit Rework Request
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReworkModal;
