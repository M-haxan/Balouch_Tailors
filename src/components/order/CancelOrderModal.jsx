import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiAlertTriangle, FiX } from 'react-icons/fi';
import { useCancelOrder } from '../../hooks/useOrder';
import { newIdempotencyKey } from '../../utils/idempotency';
import { deliveredValue, isPartlyDelivered, pendingItems } from '../../utils/orderDelivery';

// Cancel an order. When a part is already delivered only the remaining suits are cancelled,
// and only the money above the delivered part is returned.
const CancelOrderModal = ({ order, closeModal, onCancelled }) => {
  const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder();
  const [reason, setReason] = useState('');
  const [refundMode, setRefundMode] = useState('credit');
  const [refundMethod, setRefundMethod] = useState('Cash');

  const cancelsRemaining = isPartlyDelivered(order);
  const refundableAmount = Math.max(0, Number(order.paidAmount || 0) - (cancelsRemaining ? deliveredValue(order) : 0));

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanReason = reason.trim();
    if (cleanReason.length < 3 || cleanReason.length > 300) {
      toast.error('Please enter a cancellation reason (3 to 300 characters).');
      return;
    }

    let refund = { mode: 'none' };
    if (refundableAmount > 0) refund = refundMode === 'cash' ? { mode: 'cash', method: refundMethod } : { mode: 'credit' };

    cancelOrder({
      id: order._id,
      data: { reason: cleanReason, idempotencyKey: newIdempotencyKey(), refund }
    }, { onSuccess: onCancelled });
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 font-sans">
      <div className="bg-white rounded shadow-2xl w-full max-w-md p-6 space-y-4 border border-red-200 animate-scale-up">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <h3 className="text-base font-black text-red-600 flex items-center gap-2">
            <FiAlertTriangle /> {cancelsRemaining ? `Cancel ${pendingItems(order).length} Remaining Item(s)` : 'Cancel Order'} #BT-{order.orderNumber}
          </h3>
          <button onClick={closeModal} className="text-gray-400 hover:text-black">
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {cancelsRemaining && (
            <p className="bg-gray-50 border border-gray-200 rounded p-2 font-semibold text-gray-700">
              Suits already delivered (Rs {deliveredValue(order).toLocaleString()}) stay on the bill. Only the suits not yet delivered are cancelled.
            </p>
          )}
          <div>
            <label className="block text-gray-700 font-bold mb-1">Cancellation Reason *</label>
            <textarea
              required
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Customer requested cancellation before fabric cutting"
              className="w-full border border-gray-300 rounded p-2 text-xs outline-none"
            />
          </div>

          {refundableAmount > 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded space-y-2">
              <span className="text-[11px] font-bold text-amber-900 block">
                {cancelsRemaining ? 'Extra Money to Return' : 'Advance Paid on Order'}: <strong>Rs {refundableAmount.toLocaleString()}</strong>
              </span>
              <div>
                <label className="block text-gray-700 font-bold mb-1">Refund Handling</label>
                <select
                  value={refundMode}
                  onChange={(e) => setRefundMode(e.target.value)}
                  className="w-full border border-gray-300 rounded p-1.5 font-bold bg-white"
                >
                  <option value="credit">Keep in Customer Credit Balance</option>
                  <option value="cash">Refund Directly Now</option>
                </select>
              </div>

              {refundMode === 'cash' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="block text-gray-700 font-bold mb-1">Full Refund Amount</label>
                    <input
                      type="number"
                      readOnly
                      value={refundableAmount}
                      className="w-full border border-gray-200 bg-gray-100 text-gray-700 rounded p-1.5 font-bold cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-bold mb-1">Method</label>
                    <select
                      value={refundMethod}
                      onChange={(e) => setRefundMethod(e.target.value)}
                      className="w-full border border-gray-300 rounded p-1.5 font-bold bg-white"
                    >
                      <option value="Cash">Cash</option>
                      <option value="EasyPaisa">EasyPaisa</option>
                      <option value="JazzCash">JazzCash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCancelling}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded disabled:opacity-50"
            >
              {isCancelling ? 'Processing...' : cancelsRemaining ? 'Confirm Cancel Remaining' : 'Confirm Order Cancellation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CancelOrderModal;
