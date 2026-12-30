import { useState, useEffect } from 'react';
import SalarySlipPrintModal from '../SalarySlipPrintModal';
import Pagination from '../Pagination';
import {
  useGetWorkerLedger,
  useCalculateSalary,
  usePaySalary,
  useGetWorkerPayments,
  useGetWorkerDetails,
  useDeleteLedgerEntry
} from '../../hooks/useWorkers';
import { FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Preloader from '../Preloader';
import EditLedgerModal from './EditLedgerModal';

// -------------------------------------------------------------
// COMPONENT: WORKER DETAIL, LEDGER & SALARY MANAGER MODAL
// -------------------------------------------------------------
const WorkerLedgerModal = ({ worker, closeModal }) => {
  const [activeSubTab, setActiveSubTab] = useState('assigned'); // 'assigned', 'ledger', 'calculator', 'history'
  
  // Queries
  const { data: detailsData, isLoading: loadingDetails, refetch: refetchDetails } = useGetWorkerDetails(worker._id);
  const { data: ledgerData = [], isLoading: loadingLedger, refetch: refetchLedger } = useGetWorkerLedger(worker._id);
  const { data: paymentsData = [], isLoading: loadingPayments } = useGetWorkerPayments(worker._id);

  // Mutations
  const calculateSalaryMutation = useCalculateSalary();
  const paySalaryMutation = usePaySalary();
  const deleteLedgerMutation = useDeleteLedgerEntry();

  // Modal / Inner Edit States
  const [editingEntry, setEditingEntry] = useState(null);
  const [viewingPayment, setViewingPayment] = useState(null);

  // Calculator State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [calcResult, setCalcResult] = useState(null);
  const [paymentNotes, setPaymentNotes] = useState('');

  const handleCalculate = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      toast.error('Please select both start and end dates');
      return;
    }
    calculateSalaryMutation.mutate({
      id: worker._id,
      startDate,
      endDate
    }, {
      onSuccess: (data) => {
        setCalcResult(data);
      }
    });
  };

  const handlePaySalary = () => {
    if (!calcResult) return;
    if (calcResult.suits.length === 0 && calcResult.advances.length === 0) {
      toast.error('No pending stitched suits or advance records found in this date range!');
      return;
    }
    paySalaryMutation.mutate({
      id: worker._id,
      data: {
        startDate,
        endDate,
        notes: paymentNotes
      }
    }, {
      onSuccess: () => {
        setCalcResult(null);
        setPaymentNotes('');
        refetchLedger();
        refetchDetails();
      }
    });
  };

  const handleDeleteEntry = (ledgerId) => {
    deleteLedgerMutation.mutate(ledgerId, {
      onSuccess: () => {
        refetchLedger();
        refetchDetails();
      }
    });
  };

  const { assignedSuits = [], stitchedSuits = [] } = detailsData || {};

  const [subTabCurrentPage, setSubTabCurrentPage] = useState(1);
  const SUBTAB_PAGE_SIZE = 10;

  useEffect(() => {
    setSubTabCurrentPage(1);
  }, [activeSubTab]);

  const paginatedAssignedSuits = assignedSuits.slice((subTabCurrentPage - 1) * SUBTAB_PAGE_SIZE, subTabCurrentPage * SUBTAB_PAGE_SIZE);
  const paginatedStitchedSuits = stitchedSuits.slice((subTabCurrentPage - 1) * SUBTAB_PAGE_SIZE, subTabCurrentPage * SUBTAB_PAGE_SIZE);
  const paginatedLedgerData = ledgerData.slice((subTabCurrentPage - 1) * SUBTAB_PAGE_SIZE, subTabCurrentPage * SUBTAB_PAGE_SIZE);
  const paginatedPaymentsData = paymentsData.slice((subTabCurrentPage - 1) * SUBTAB_PAGE_SIZE, subTabCurrentPage * SUBTAB_PAGE_SIZE);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded shadow-2xl w-full max-w-4xl relative flex flex-col max-h-[90vh] overflow-hidden border border-gray-150">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 sm:p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
          <div>
            <h2 className="text-xl font-black text-black">Karigar Ledger & Salary Manager</h2>
            <p className="text-xs font-bold text-gray-500 mt-0.5">Worker Name: {worker.name} | Specialization: {worker.specialization}</p>
          </div>
          <button onClick={closeModal} className="p-2 text-gray-400 hover:text-black transition rounded hover:bg-gray-200 cursor-pointer">
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex overflow-x-auto border-b border-gray-200 bg-gray-50 px-6 pt-2 gap-1 shrink-0">
          <button
            onClick={() => setActiveSubTab('assigned')}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'assigned' ? 'border-black text-black font-extrabold' : 'border-transparent text-gray-400 hover:text-black'
            }`}
          >
            Assigned ({assignedSuits.length})
          </button>
          <button
            onClick={() => setActiveSubTab('stitched')}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'stitched' ? 'border-black text-black font-extrabold' : 'border-transparent text-gray-400 hover:text-black'
            }`}
          >
            Stitched ({stitchedSuits.length})
          </button>
          <button
            onClick={() => setActiveSubTab('ledger')}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'ledger' ? 'border-black text-black font-extrabold' : 'border-transparent text-gray-400 hover:text-black'
            }`}
          >
            Ledger / Khata
          </button>
          <button
            onClick={() => setActiveSubTab('calculator')}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'calculator' ? 'border-black text-black font-extrabold' : 'border-transparent text-gray-400 hover:text-black'
            }`}
          >
            Calculate & Pay Salary
          </button>
          <button
            onClick={() => setActiveSubTab('history')}
            className={`py-3 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'history' ? 'border-black text-black font-extrabold' : 'border-transparent text-gray-400 hover:text-black'
            }`}
          >
            Payment History
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 flex-1 min-h-[50vh]">
          
          {/* 1. ASSIGNED SUITS (PENDING STITCHING) TAB */}
          {activeSubTab === 'assigned' && (
            loadingDetails ? (
              <Preloader size="section" label="Loading assignments..." />
            ) : assignedSuits.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 border border-gray-200 rounded text-gray-400 font-bold text-xs italic">
                No suits currently assigned for stitching.
              </div>
            ) : (
              <div className="overflow-x-auto bg-white border border-gray-200 rounded shadow-xs">
                <table className="stack-table w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 font-black uppercase text-[10px] border-b border-gray-200">
                      <th className="p-3">Order / Suit ID</th>
                      <th className="p-3">Fabric & Suit Details</th>
                      <th className="p-3">Wearer / Customer</th>
                      <th className="p-3">Delivery Due</th>
                      <th className="p-3 text-right">Stitch Wage</th>
                      <th className="p-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedAssignedSuits.map((suit, sIdx) => (
                      <tr key={suit.suitId || sIdx} className="hover:bg-gray-50 transition">
                        <td data-label="Order / Suit ID" className="p-3">
                          <span className="bg-[#0F172A] text-gold font-mono text-[10px] font-black px-2 py-0.5 rounded">
                            #BT-{suit.orderNumber}
                          </span>
                        </td>
                        <td data-label="Fabric & Suit Details" className="p-3">
                          <span className="font-black text-gray-900 block">{suit.fabricDetails}</span>
                          {suit.volumeNo && <span className="text-[10px] text-gray-500 font-medium">Vol: {suit.volumeNo}</span>}
                        </td>
                        <td data-label="Wearer / Customer" className="p-3">
                          <span className="font-bold text-gray-800">{suit.wearerName || 'Customer'}</span>
                        </td>
                        <td data-label="Delivery Due" className="p-3 font-bold text-red-600 font-sans">
                          {new Date(suit.deliveryDate).toLocaleDateString()}
                        </td>
                        <td data-label="Stitch Wage" className="p-3 text-right font-black text-gray-900 font-sans">
                          Rs {worker.perSuitWage}
                        </td>
                        <td data-label="Status" className="p-3 text-center">
                          <span className="bg-yellow-100 text-yellow-800 border border-yellow-200 text-[10px] font-black px-2.5 py-0.5 rounded uppercase">
                            Assigned
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pagination 
                  currentPage={subTabCurrentPage}
                  totalItems={assignedSuits.length}
                  pageSize={SUBTAB_PAGE_SIZE}
                  onPageChange={setSubTabCurrentPage}
                />
              </div>
            )
          )}

          {/* 2. STITCHED SUITS (COMPLETED) TAB */}
          {activeSubTab === 'stitched' && (
            loadingDetails ? (
              <Preloader size="section" label="Loading completed suits..." />
            ) : stitchedSuits.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 border border-gray-200 rounded text-gray-400 font-bold text-xs italic">
                No suits marked as completed in current cycle.
              </div>
            ) : (
              <div className="overflow-x-auto bg-white border border-gray-200 rounded shadow-xs">
                <table className="stack-table w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 font-black uppercase text-[10px] border-b border-gray-200">
                      <th className="p-3">Order / Suit ID</th>
                      <th className="p-3">Fabric & Suit Details</th>
                      <th className="p-3">Wearer / Customer</th>
                      <th className="p-3 text-right">Earned Wage</th>
                      <th className="p-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedStitchedSuits.map((suit, sIdx) => (
                      <tr key={suit.suitId || sIdx} className="hover:bg-gray-50 transition">
                        <td data-label="Order / Suit ID" className="p-3">
                          <span className="bg-[#0F172A] text-gold font-mono text-[10px] font-black px-2 py-0.5 rounded">
                            #BT-{suit.orderNumber}
                          </span>
                        </td>
                        <td data-label="Fabric & Suit Details" className="p-3">
                          <span className="font-black text-gray-900 block">{suit.fabricDetails}</span>
                          {suit.volumeNo && <span className="text-[10px] text-gray-500 font-medium">Vol: {suit.volumeNo}</span>}
                        </td>
                        <td data-label="Wearer / Customer" className="p-3">
                          <span className="font-bold text-gray-800">{suit.wearerName || 'Customer'}</span>
                        </td>
                        <td data-label="Earned Wage" className="p-3 text-right font-black text-green-600 font-sans">
                          + Rs {worker.perSuitWage}
                        </td>
                        <td data-label="Status" className="p-3 text-center">
                          <span className="bg-green-100 text-green-800 border border-green-200 text-[10px] font-black px-2.5 py-0.5 rounded uppercase">
                            Stitched
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pagination 
                  currentPage={subTabCurrentPage}
                  totalItems={stitchedSuits.length}
                  pageSize={SUBTAB_PAGE_SIZE}
                  onPageChange={setSubTabCurrentPage}
                />
              </div>
            )
          )}

          {/* LEDGER TAB */}
          {activeSubTab === 'ledger' && (
            loadingLedger ? (
              <Preloader size="section" label="Loading ledger entries..." />
            ) : ledgerData.length === 0 ? (
              <div className="text-center py-16 text-gray-400 font-bold">Ledger is clean. No entries found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="stack-table w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-gray-600 text-xs font-bold uppercase border-b border-gray-200">
                      <th className="p-3">Date</th>
                      <th className="p-3">Description</th>
                      <th className="p-3 text-right">Credit (Stitching +)</th>
                      <th className="p-3 text-right">Debit (Advance -)</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150">
                    {paginatedLedgerData.map(entry => (
                      <tr key={entry._id} className="hover:bg-gray-55 text-xs">
                        <td data-label="Date" className="p-3 font-semibold text-gray-500">{new Date(entry.date).toLocaleDateString()}</td>
                        <td data-label="Description" className="p-3 font-bold text-gray-900">{entry.description}</td>
                        <td data-label="Credit (Stitching +)" className="p-3 text-right font-black text-green-600 font-sans">
                          {entry.type === 'suit' ? `+ Rs ${entry.amount}` : '-'}
                        </td>
                        <td data-label="Debit (Advance -)" className="p-3 text-right font-black text-red-650 font-sans">
                          {entry.type === 'advance' ? `${entry.amount > 0 ? '-' : '+'} Rs ${Math.abs(entry.amount)}` : '-'}
                        </td>
                        <td data-label="Status" className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            entry.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {entry.status}
                          </span>
                        </td>
                        <td className="p-3 text-right flex justify-end gap-2">
                          {entry.status === 'Pending' && (
                            <>
                              <button 
                                onClick={() => setEditingEntry(entry)}
                                className="text-blue-600 hover:text-blue-850 font-bold cursor-pointer"
                                title="Edit Entry"
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => handleDeleteEntry(entry._id)}
                                className="text-red-600 hover:text-red-800 font-bold cursor-pointer"
                                title="Delete Entry"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pagination 
                  currentPage={subTabCurrentPage}
                  totalItems={ledgerData.length}
                  pageSize={SUBTAB_PAGE_SIZE}
                  onPageChange={setSubTabCurrentPage}
                />
              </div>
            )
          )}

          {/* CALCULATOR TAB */}
          {activeSubTab === 'calculator' && (
            <div className="space-y-6">
              <form onSubmit={handleCalculate} className="grid grid-cols-1 md:grid-cols-3 items-end gap-4 bg-gray-55 p-4 rounded border border-gray-150 bg-gray-50">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-bold text-xs"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 border-2 border-gray-200 focus:border-black rounded outline-none font-bold text-xs"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={calculateSalaryMutation.isPending}
                  className="bg-black hover:bg-gray-800 text-white font-bold py-2 px-4 rounded text-xs uppercase tracking-wider shadow cursor-pointer"
                >
                  {calculateSalaryMutation.isPending ? 'Calculating...' : 'Calculate Wages'}
                </button>
              </form>

              {calcResult && (
                <div className="border border-gray-200 rounded p-6 bg-white shadow-sm space-y-6">
                  <div className="grid grid-cols-3 gap-4 text-center animate-fade-in">
                    <div className="bg-green-50 p-4 border border-green-100 rounded">
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Total Stitching Credit</span>
                      <span className="text-xl font-black text-green-700 font-sans">Rs {calcResult.totalEarned}</span>
                    </div>
                    <div className="bg-red-50 p-4 border border-red-100 rounded">
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Advances Deducted</span>
                      <span className="text-xl font-black text-red-700 font-sans">
                        Rs {calcResult.deductedAdvance ?? calcResult.totalAdvance}
                      </span>
                      {(calcResult.carryForwardAdvance || 0) > 0 && (
                        <span className="text-[10px] text-amber-800 font-bold block mt-1">
                          Total Advance: Rs {calcResult.totalAdvance} | Carry Forward: Rs {calcResult.carryForwardAdvance}
                        </span>
                      )}
                    </div>
                    <div className="bg-blue-50 p-4 border border-blue-100 rounded">
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Net Salary Payout</span>
                      <span className="text-xl font-black text-blue-700 font-sans">Rs {calcResult.netPaid}</span>
                    </div>
                  </div>

                  {(calcResult.carryForwardAdvance || 0) > 0 && (
                    <div className="bg-amber-50 border border-amber-300 rounded p-3 text-xs text-amber-900 font-semibold">
                      {calcResult.totalEarned <= 0
                        ? `No suit earnings in this period to deduct advance from. Full advance of Rs ${calcResult.carryForwardAdvance.toLocaleString()} remains pending.`
                        : `Advance exceeds earnings: Rs ${(calcResult.deductedAdvance ?? 0).toLocaleString()} will be deducted from wages and remaining Rs ${calcResult.carryForwardAdvance.toLocaleString()} will automatically carry forward as pending advance.`}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                    <div>
                      <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wider mb-2">Suits Stitched ({calcResult.suits.length})</h4>
                      {calcResult.suits.length === 0 ? (
                        <p className="text-xs text-gray-400 italic">No suits pending payment in range.</p>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-2 text-xs">
                          {calcResult.suits.map(s => (
                            <div key={s._id} className="flex justify-between bg-gray-55 p-2 rounded border border-gray-100 bg-gray-50">
                              <span className="font-bold text-gray-800">{s.description}</span>
                              <span className="font-black text-green-600 font-sans">+ Rs {s.amount}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wider mb-2">Advances Taken ({calcResult.advances.length})</h4>
                      {calcResult.advances.length === 0 ? (
                        <p className="text-xs text-gray-400 italic">No advances pending recovery in range.</p>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-2 text-xs">
                          {calcResult.advances.map(a => (
                            <div key={a._id} className="flex justify-between bg-gray-55 p-2 rounded border border-gray-100 bg-gray-50">
                              <span className="font-bold text-gray-800">{a.description}</span>
                              <span className="font-black text-red-650 font-sans">- Rs {a.amount}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex flex-col md:flex-row gap-4 items-end justify-between">
                    <div className="w-full md:w-2/3">
                      <label className="block text-xs font-bold text-gray-500 mb-1">Payment Notes / Description</label>
                      <input
                        type="text"
                        placeholder="e.g. Settle wages for June first fortnight"
                        className="w-full px-3 py-2 border border-gray-200 focus:border-black rounded outline-none text-xs"
                        value={paymentNotes}
                        onChange={(e) => setPaymentNotes(e.target.value)}
                      />
                    </div>
                    <button
                      onClick={handlePaySalary}
                      disabled={paySalaryMutation.isPending || (calcResult.totalEarned <= 0 && calcResult.totalAdvance > 0)}
                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-black py-2.5 px-6 rounded text-xs uppercase tracking-wider shadow whitespace-nowrap cursor-pointer"
                    >
                      {paySalaryMutation.isPending ? 'Processing...' : 'Mark Paid & Archive'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PAYMENT HISTORY TAB */}
          {activeSubTab === 'history' && (
            loadingPayments ? (
              <Preloader size="section" label="Loading payment logs..." />
            ) : paymentsData.length === 0 ? (
              <div className="text-center py-16 text-gray-400 font-bold">No paid salary records found.</div>
            ) : (
              <div className="space-y-4">
                {paginatedPaymentsData.map(payment => (
                  <div key={payment._id} className="border border-gray-200 rounded p-4 bg-gray-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs hover:shadow-sm transition">
                    <div className="space-y-1">
                      <p className="font-black text-black">
                        Period: {new Date(payment.startDate).toLocaleDateString()} to {new Date(payment.endDate).toLocaleDateString()}
                      </p>
                      {payment.notes && <p className="text-gray-550 font-bold text-gray-600">Notes: {payment.notes}</p>}
                      <p className="text-[10px] text-gray-400">Processed on: {new Date(payment.paymentDate).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-3 items-center shrink-0 w-full md:w-auto justify-between md:justify-end">
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 uppercase font-bold block">Earned / Advance</span>
                        <span className="font-bold text-gray-750 font-sans">Rs {payment.totalEarned} / Rs {payment.totalAdvance}</span>
                      </div>
                      <div className="bg-green-50 border border-green-200 text-green-800 px-3.5 py-1.5 rounded text-center font-black font-sans">
                        Net Paid: Rs {payment.netPaid}
                      </div>
                      <button
                        onClick={() => setViewingPayment(payment)}
                        className="bg-black hover:bg-gold text-white hover:text-black font-bold px-3 py-1.5 rounded text-xs transition border border-black cursor-pointer"
                      >
                        Receipt
                      </button>
                    </div>
                  </div>
                ))}
                <Pagination 
                  currentPage={subTabCurrentPage}
                  totalItems={paymentsData.length}
                  pageSize={SUBTAB_PAGE_SIZE}
                  onPageChange={setSubTabCurrentPage}
                />
              </div>
            )
          )}

        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 flex justify-end shrink-0">
          <button
            onClick={closeModal}
            className="bg-black text-gold hover:bg-gold hover:text-black border border-black px-6 py-2 rounded text-xs font-black uppercase transition cursor-pointer"
          >
            Close
          </button>
        </div>

        {/* Sub-modals inside Ledger view */}
        {editingEntry && (
          <EditLedgerModal
            entry={editingEntry}
            closeModal={() => setEditingEntry(null)}
            refetchLedger={refetchLedger}
            refetchDetails={refetchDetails}
          />
        )}

        {viewingPayment && (
          <SalarySlipPrintModal
            payment={viewingPayment}
            worker={worker}
            closeModal={() => setViewingPayment(null)}
          />
        )}

      </div>
    </div>
  );
};

export default WorkerLedgerModal;
