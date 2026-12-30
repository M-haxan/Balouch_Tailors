import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiX, FiCheckCircle, FiBox, FiEdit } from 'react-icons/fi';
import { tr } from '../i18n/translate';
import useAuthStore from '../Store/authStore';
import { useGetWorkers } from '../hooks/useWorkers';
import { useGetOrderById, useUpdateOrderStatus } from '../hooks/useOrder';
import { isPartlyDelivered } from '../utils/orderDelivery';
import { getStatusColor, ORDER_STATUS_OPTIONS, ORDER_STATUS_FLOW } from '../utils/orderStatus';
import SectionNav from './SectionNav';
import DeliveryReceiptModal from './DeliveryReceiptModal';
import SuitJobCardPrintModal from './SuitJobCardPrintModal';
import Preloader from './Preloader';
import CancelledOrderInfo from './order/CancelledOrderInfo';
import OrderSummaryCards from './order/OrderSummaryCards';
import SuitParchiCard from './order/SuitParchiCard';
import SuitPhotoCard from './order/SuitPhotoCard';
import KarigarAssignmentCard from './order/KarigarAssignmentCard';
import OrderDeliveriesList from './order/OrderDeliveriesList';
import OrderPaymentsHistory from './order/OrderPaymentsHistory';
import CancelOrderModal from './order/CancelOrderModal';

// The tall parts of this window are in components/order; here are its data, tabs and status changes
const OrderDetailsModal = ({ orderId, closeModal, onOpenDelivery }) => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isWorker = user?.role === 'worker';
  const isAdmin = user?.role === 'admin';

  const { data: order, isLoading: isLoadingOrder } = useGetOrderById(orderId);
  const { data: workers = [] } = useGetWorkers();
  const { mutate: changeOrderStatus, isPending: isUpdatingStatus } = useUpdateOrderStatus();

  const [selectedSuitIndex, setSelectedSuitIndex] = useState(0);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [printJobSuit, setPrintJobSuit] = useState(null); // job parchi of one suit
  const [printDelivery, setPrintDelivery] = useState(null);

  if (!order) {
    if (isLoadingOrder) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 font-sans">
          <div className="bg-white rounded p-2 max-w-sm w-full shadow-2xl border border-gray-200">
            <Preloader label="Loading Order Details..." />
          </div>
        </div>
      );
    }
    return null;
  }
  const suitsList = order.suits || [];
  const activeSuit = suitsList[selectedSuitIndex] || suitsList[0] || {};
  const suitKey = activeSuit._id || `suit-${selectedSuitIndex}`;
  const suitIdBadge = activeSuit.suitNumber || `BT-${order.orderNumber}-${selectedSuitIndex + 1}`;
  const wearer = activeSuit.wearer || {};

  const isCancelled = order.orderStatus === 'Cancelled';
  // A delivered suit is locked even while the rest of its order is still open
  const orderLocked = ['Delivered', 'Cancelled'].includes(order.orderStatus);
  const suitLocked = orderLocked || Boolean(activeSuit.deliveredAt);
  const cancelsRemaining = isPartlyDelivered(order);

  // ---- Order status dropdown state ----
  const statusDropdownDisabled = isWorker || orderLocked || isUpdatingStatus; // only admin can change status
  const allSuitsStitched = suitsList.length > 0 && suitsList.every((s) => s.stitchingStatus === 'Stitched');
  const allowedNextStatuses = ORDER_STATUS_FLOW[order.orderStatus] || [];

  const getStatusOptionState = (opt) => {
    if (opt.value === order.orderStatus) return { disabled: false, hint: '' };
    if (opt.value === 'Delivered') {
      return { disabled: !onOpenDelivery || order.orderStatus === 'Cancelled', hint: '' };
    }
    if (!allowedNextStatuses.includes(opt.value)) return { disabled: true, hint: '' };
    if (opt.value === 'Completed' && !allSuitsStitched) {
      return { disabled: true, hint: ' (stitch all suits first)' };
    }
    return { disabled: false, hint: '' };
  };

  const handleModalStatusChange = (newStatus) => {
    if (newStatus === order.orderStatus) return;

    if (newStatus === 'Delivered') {
      closeModal();
      if (onOpenDelivery) onOpenDelivery(order);
      return;
    }

    if (newStatus === 'Completed' && !allSuitsStitched) {
      toast.error('Please stitch / approve all suits first, then mark the order Completed.');
      return;
    }

    if (newStatus === 'Cancelled' && cancelsRemaining) {
      toast.info('Some suits are already delivered. Use "Cancel Remaining Suits" below.');
      return;
    }

    if (newStatus === 'Cancelled') {
      const ok = window.confirm(
        tr(`Cancel order #BT-${order.orderNumber}? A cancelled order is locked and cannot be edited or assigned again.`)
      );
      if (!ok) return;
    }

    changeOrderStatus({ id: order._id, orderStatus: newStatus });
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-3 font-sans">
        <div className="bg-white rounded shadow-2xl w-full max-w-6xl relative flex flex-col max-h-[92vh] overflow-hidden">
          
          {/* Header */}
          <div className="flex justify-between items-center py-2.5 px-4 sm:px-5 border-b border-gray-100 bg-[#0F172A] text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-5 bg-gold rounded-sm"></span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-black text-white">
                    {isCancelled ? 'Cancelled Order Summary' : 'Order Details & Specifications'}
                  </h2>
                  <span className="bg-gold text-[#0F172A] font-mono text-xs font-black px-2 py-0.5 rounded shadow-2xs">
                    #BT-{order.orderNumber}
                  </span>
                  {isCancelled && (
                    <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">
                      Cancelled
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-gray-400 font-medium">
                  {isCancelled ? 'Customer Details & Cancellation Reason' : 'Job Sheet, Full Naap Measurements, Specs & Direct Actions'}
                </p>
              </div>
            </div>
            <button 
              onClick={closeModal} 
              className="p-1 text-gray-400 hover:text-white transition rounded hover:bg-gray-800 cursor-pointer"
            >
              <FiX className="text-lg" />
            </button>
          </div>

          {!isCancelled && (
            <SectionNav
              className="shrink-0 !rounded-none !border-0 !border-b"
              sections={[
                { id: 'order-info', label: 'Summary' },
                { id: 'order-suit', label: 'Suit Details' },
                { id: 'order-actions', label: 'Photo, Status & Karigar' },
                ...(order.alterations?.length > 0 ? [{ id: 'order-alterations', label: 'Alterations' }] : []),
                ...(order.deliveries?.length > 0 ? [{ id: 'order-deliveries', label: 'Deliveries' }] : []),
                { id: 'order-payments', label: 'Payments' }
              ]}
            />
          )}

          {/* Modal Body */}
          <div className="overflow-y-auto p-3 sm:p-4 space-y-3 flex-1 bg-gray-100/70">
            
            {isCancelled ? (
              <CancelledOrderInfo order={order} />
            ) : (
              <>
            {/* 1. TOP 4 SUMMARY CARDS: Customer, Timeline, Financials, Staff Handling */}
            <OrderSummaryCards order={order} />

            {/* SUIT SELECTION TABS (If multiple suits in order) */}
            {suitsList.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="text-[11px] font-bold text-gray-500 uppercase shrink-0">Suits:</span>
                {suitsList.map((s, sIdx) => (
                  <button
                    key={sIdx}
                    type="button"
                    onClick={() => setSelectedSuitIndex(sIdx)}
                    className={`py-1 px-2.5 rounded text-xs font-black transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      selectedSuitIndex === sIdx
                        ? 'bg-[#0F172A] text-gold shadow-xs'
                        : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-200'
                    }`}
                  >
                    <span>Suit #{sIdx + 1} ({s.suitNumber || `BT-${order.orderNumber}-${sIdx + 1}`})</span>
                    <span className="text-[10px] opacity-75">[{s.wearer?.name || s.fabricDetails}]</span>
                    {s.deliveredAt && <FiCheckCircle className="text-green-500" title="Delivered" />}
                  </button>
                ))}
              </div>
            )}

            {/* 2. MAIN SPLIT SECTION: LEFT SIDE (PARCHI DETAIL) & RIGHT SIDE (IMAGE, STATUS, EDIT, ASSIGN) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
              
              {/* LEFT SIDE (lg:col-span-7): AUTHENTIC JOB PARCHI / NAAP DETAIL CARD */}
              <SuitParchiCard
                id="order-suit"
                suit={activeSuit}
                wearer={wearer}
                customer={order.customer}
                badge={suitIdBadge}
                info={(
                  <>
                    {wearer.name && (
                      <span className="text-xs font-black text-gold">
                        For: {wearer.name}{wearer.relation ? ` (${wearer.relation})` : ''}
                      </span>
                    )}
                    {activeSuit.deliveredAt && (
                      <span className="bg-green-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded">
                        Delivered {new Date(activeSuit.deliveredAt).toLocaleDateString()}
                      </span>
                    )}
                  </>
                )}
                amount={<span className="text-xs font-black text-gold">Stitching: Rs {activeSuit.price || 0}</span>}
                onPrint={() => setPrintJobSuit({ order, suit: activeSuit, suitIndex: selectedSuitIndex })}
              />

              {/* RIGHT SIDE (lg:col-span-5): FABRIC IMAGE + LIVE STATUS CHANGER + EDIT FORM LINK + ASSIGN KARIGAR */}
              <div id="order-actions" className="lg:col-span-5 space-y-3">
                
                {/* 1. FABRIC / SUIT IMAGE CARD (Compact) */}
                <SuitPhotoCard suit={activeSuit} />

                {/* 2. LIVE ORDER STATUS & FULL EDIT BUTTON */}
                <div className="bg-white rounded border border-gray-200 p-3 shadow-2xs space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-700 uppercase tracking-wider flex items-center gap-1">
                      <FiBox className="text-gold" /> Order Status & Actions
                    </span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase border ${getStatusColor(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleModalStatusChange(e.target.value)}
                      disabled={statusDropdownDisabled}
                      title={isWorker ? 'Only admin can change the order status' : orderLocked ? `${order.orderStatus} orders are locked` : ''}
                      className="flex-1 min-w-0 border-2 border-gray-200 focus:border-black rounded py-2 text-xs font-bold outline-none bg-white cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      {ORDER_STATUS_OPTIONS.map((opt) => {
                        const { disabled, hint } = getStatusOptionState(opt);
                        return (
                          <option key={opt.value} value={opt.value} disabled={disabled}>
                            {opt.label}{hint}
                          </option>
                        );
                      })}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        closeModal();
                        navigate(isWorker ? `/worker/orders/edit/${order._id}` : `/admin/orders/edit/${order._id}`);
                      }}
                      className="bg-gold hover:bg-gold-dark text-[#0F172A] font-black px-2 py-2 rounded text-xs transition shadow-2xs flex items-center gap-1.5 cursor-pointer shrink-0 uppercase tracking-wider active:scale-98"
                      title="Open full order in order creation/edit form"
                    >
                      <FiEdit className="text-xs" /> Edit Order
                    </button>
                  </div>
                </div>

                {/* 3. STITCHER / KARIGAR ASSIGNMENT CARD (Compact) */}
                <KarigarAssignmentCard order={order} suit={activeSuit} suitKey={suitKey} workers={workers} suitLocked={suitLocked} />

              </div>

            </div>

            {/* Alterations if any */}
            {order.alterations && order.alterations.length > 0 && (
              <div id="order-alterations" className="space-y-2">
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-1">
                  Alterations Details
                </h3>
                
                <div className="bg-white border border-gray-200 rounded p-3 shadow-2xs space-y-1.5">
                  {order.alterations.map((alt, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs py-1 border-b border-gray-100 last:border-b-0 last:pb-0">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-800">{alt.description || 'Alteration'}</span>
                        <span className="text-[10px] text-gray-500 font-semibold">
                          For: {alt.wearer?.name || order.customer?.name}{alt.deliveredAt ? ' • Delivered' : ''}
                        </span>
                      </div>
                      <span className="font-black text-black">Rs {alt.price || 0}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Every hand-over, with its slip */}
            {order.deliveries?.length > 0 && (
              <OrderDeliveriesList order={order} onPrint={setPrintDelivery} />
            )}

            {/* Payments History Section */}
            <OrderPaymentsHistory orderId={orderId} isAdmin={isAdmin} />
              </>
            )}

          </div>

          {/* Footer */}
          <div className="py-2.5 px-4 border-t border-gray-200 bg-white flex justify-end gap-2.5 shrink-0">
            {isAdmin && !['Delivered', 'Cancelled'].includes(order.orderStatus) && (
              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                className="bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 px-3.5 py-2 rounded text-xs font-black transition flex items-center gap-1 cursor-pointer"
              >
                {cancelsRemaining ? 'Cancel Remaining Suits' : 'Cancel Order'}
              </button>
            )}
            {!['Delivered', 'Cancelled'].includes(order.orderStatus) && onOpenDelivery && (
              <button
                onClick={() => {
                  closeModal();
                  onOpenDelivery(order);
                }}
                className="bg-[#0F172A] hover:bg-gold text-gold hover:text-[#0F172A] px-4 py-2 rounded text-xs font-black transition shadow flex items-center gap-1.5 cursor-pointer"
              >
                <FiCheckCircle /> Deliver & Settle Payment
              </button>
            )}
            <button 
              onClick={closeModal} 
              className="bg-black hover:bg-gray-900 text-white px-5 py-2 rounded text-xs font-bold transition shadow cursor-pointer"
            >
              Close Details
            </button>
          </div>

        </div>
      </div>

      {/* DEDICATED SUIT CUTTING & STITCHING JOB PARCHI PRINT MODAL */}
      {printJobSuit && (
        <SuitJobCardPrintModal
          order={printJobSuit.order}
          suit={printJobSuit.suit}
          suitIndex={printJobSuit.suitIndex}
          worker={workers.find((w) => w._id === (printJobSuit.suit.assignedWorker?._id || printJobSuit.suit.assignedWorker))}
          closeModal={() => setPrintJobSuit(null)}
        />
      )}

      {printDelivery && (
        <DeliveryReceiptModal order={order} delivery={printDelivery} isCopy closeModal={() => setPrintDelivery(null)} />
      )}

      {showCancelModal && (
        <CancelOrderModal
          order={order}
          closeModal={() => setShowCancelModal(false)}
          onCancelled={() => {
            setShowCancelModal(false);
            closeModal();
          }}
        />
      )}
    </>
  );
};

export default OrderDetailsModal;
