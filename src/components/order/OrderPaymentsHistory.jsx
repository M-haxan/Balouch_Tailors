import React, { useState } from 'react';
import { FiCreditCard, FiAlertTriangle } from 'react-icons/fi';
import { useOrderPayments } from '../../hooks/useOrder';
import VoidPaymentModal from './VoidPaymentModal';

// All receipts of an order; the admin can void a wrong one
const OrderPaymentsHistory = ({ orderId, isAdmin }) => {
  const { data: payments = [], refetch } = useOrderPayments(orderId, { enabled: Boolean(orderId) });
  const [paymentToVoid, setPaymentToVoid] = useState(null);

  return (
    <>
      <div id="order-payments" className="space-y-2">
        <div className="flex justify-between items-center border-b border-gray-200 pb-1">
          <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
            <FiCreditCard className="text-gold" /> Payments History ({payments.length})
          </h3>
        </div>
        <div className="bg-white border border-gray-200 rounded overflow-hidden shadow-2xs">
          {payments.length === 0 ? (
            <p className="text-gray-400 text-xs p-3 text-center">No payment receipts recorded for this order.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="stack-table w-full text-left text-xs">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 font-black text-[10px] uppercase border-b border-gray-200">
                    <th className="p-2.5">Receipt #</th>
                    <th className="p-2.5">Date</th>
                    <th className="p-2.5">Kind</th>
                    <th className="p-2.5">Method</th>
                    <th className="p-2.5 text-right">Amount</th>
                    <th className="p-2.5 text-center">Status</th>
                    {isAdmin && <th className="p-2.5 text-center">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((p, pIdx) => (
                    <React.Fragment key={p._id ? `${p._id}-${pIdx}` : pIdx}>
                      <tr className="hover:bg-gray-50/50">
                        <td data-label="Receipt #" className="p-2.5 font-mono font-bold">{p.receiptNumber || '---'}</td>
                        <td data-label="Date" className="p-2.5 text-gray-500">{new Date(p.date).toLocaleDateString()}</td>
                        <td data-label="Kind" className="p-2.5 font-bold capitalize">{p.kind}</td>
                        <td data-label="Method" className="p-2.5 text-gray-600">{p.method}</td>
                        <td data-label="Amount" className="p-2.5 text-right font-black font-sans">Rs {p.amount?.toLocaleString()}</td>
                        <td data-label="Status" className="p-2.5 text-center">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${p.status === 'void' || p.status === 'voided' ? 'bg-red-100 text-red-700 line-through' : 'bg-emerald-100 text-emerald-800'}`}>
                            {p.status}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="p-2.5 text-center">
                            {p.status === 'active' ? (
                              <button
                                type="button"
                                onClick={() => setPaymentToVoid(p)}
                                className="text-[10px] font-black text-red-600 hover:text-red-800 hover:underline cursor-pointer"
                              >
                                Void
                              </button>
                            ) : (
                              <span className="text-[10px] text-gray-400 italic">Voided</span>
                            )}
                          </td>
                        )}
                      </tr>
                      {/* Void reason detail row */}
                      {(p.status === 'void' || p.status === 'voided') && p.voidReason && (
                        <tr className="bg-red-50/60">
                          <td colSpan={isAdmin ? 7 : 6} className="px-3 py-2">
                            <div className="flex items-start gap-2 text-[11px]">
                              <FiAlertTriangle className="text-red-500 mt-0.5 shrink-0" />
                              <div className="space-y-0.5">
                                <span className="font-bold text-red-700">Void Reason: </span>
                                <span className="text-red-600">{p.voidReason}</span>
                                <div className="text-[10px] text-gray-500">
                                  {p.voidedBy?.name && <span>By: <strong>{p.voidedBy.name}</strong></span>}
                                  {p.voidedAt && <span className="ml-2">| {new Date(p.voidedAt).toLocaleString()}</span>}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {paymentToVoid && (
        <VoidPaymentModal payment={paymentToVoid} closeModal={() => setPaymentToVoid(null)} onVoided={refetch} />
      )}
    </>
  );
};

export default OrderPaymentsHistory;
