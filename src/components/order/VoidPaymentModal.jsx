import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiAlertTriangle, FiX } from 'react-icons/fi';
import { useVoidPayment } from '../../hooks/useOrder';

const VoidPaymentModal = ({ payment, closeModal, onVoided }) => {
  const [voidReason, setVoidReason] = useState('');
  const { mutate: voidPayment, isPending: isVoiding } = useVoidPayment();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!voidReason.trim()) {
      toast.error('Please enter a reason for voiding this payment.');
      return;
    }
    voidPayment({ id: payment._id, paymentId: payment._id, data: { reason: voidReason.trim() } }, {
      onSuccess: () => {
        toast.success('Payment marked as void.');
        onVoided();
        closeModal();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 font-sans">
      <div className="bg-white rounded shadow-2xl w-full max-w-sm p-5 space-y-3 border border-red-200 animate-scale-up">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <h3 className="text-sm font-black text-red-600 flex items-center gap-1.5">
            <FiAlertTriangle /> Void Payment ({payment.receiptNumber})
          </h3>
          <button onClick={closeModal} className="text-gray-400 hover:text-black">
            <FiX />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <p className="text-gray-600">
            Amount: <strong className="text-black font-black">Rs {payment.amount?.toLocaleString()}</strong> ({payment.kind})
          </p>
          <div>
            <label className="block text-gray-700 font-bold mb-1">Reason for Voiding *</label>
            <input
              type="text"
              required
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
              placeholder="e.g. Erroneous duplicate entry"
              className="w-full border border-gray-300 rounded p-2 text-xs outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={closeModal}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 font-bold rounded"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={isVoiding}
              className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded disabled:opacity-50"
            >
              {isVoiding ? 'Voiding...' : 'Confirm Void'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VoidPaymentModal;
