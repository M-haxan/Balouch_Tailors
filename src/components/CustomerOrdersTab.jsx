import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiShoppingBag, FiCalendar, FiPrinter } from 'react-icons/fi';
import { useIsMobile } from '../hooks/useIsMobile';
import PartlyDeliveredBadge from './PartlyDeliveredBadge';

// ====================================================================
// SUB-COMPONENT: ORDERS TAB
// ====================================================================
const CustomerOrdersTab = ({ orders = [], customer, newOrderUrl }) => {
  const [filterStatus, setFilterStatus] = useState('all');
  const isMobile = useIsMobile(1280);

  const filteredOrders = orders.filter(o => {
    if (filterStatus === 'all') return true;
    return (o.orderStatus || '').toLowerCase() === filterStatus.toLowerCase();
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-100 text-green-800';
      case 'Completed':
        return 'bg-emerald-100 text-emerald-900';
      case 'In Progress':
        return 'bg-amber-100 text-amber-900';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-blue-50 text-blue-800';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-6">

      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 border-b border-gray-100 pb-4">
        <div>
          <h3 className="text-base sm:text-lg font-black text-gray-900">Orders & Stitching History</h3>
          <p className="text-xs text-gray-500 mt-0.5">Complete record of suits, invoices, and delivery statuses.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="flex-1 sm:flex-none border border-gray-200 focus:border-black rounded px-3 py-2 text-xs font-bold outline-none bg-white"
          >
            <option value="all">All Statuses ({orders.length})</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <Link
            to={newOrderUrl}
            className="flex-1 sm:flex-none justify-center px-4 py-2 bg-[#0F172A] hover:bg-[#DFAC43] text-[#DFAC43] hover:text-[#0F172A] font-black text-xs rounded transition flex items-center gap-1.5 shadow whitespace-nowrap"
          >
            <FiPlus />  New Order
          </Link>
        </div>
      </div>

      {customer?.familyHead && (
        <p className="bg-amber-50 border border-amber-200 rounded p-2.5 text-xs font-semibold text-amber-950">
          Family orders are on the family head: <Link to={`/admin/customers/${customer.familyHead._id}`} className="font-black underline">{customer.familyHead.name}</Link>. Only this person's own older orders appear here.
        </p>
      )}

      {filteredOrders.length === 0 ? (
        <div className="text-center py-12 sm:py-16 bg-gray-50 border-2 border-dashed border-gray-200 rounded p-4">
          <FiShoppingBag className="text-4xl text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-bold text-sm">No orders matching selected filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          
          {isMobile ? (
            /* 1. MOBILE VIEW (TABLE-TO-CARD PATTERN) */
            <div className="space-y-3">
              {filteredOrders.map((order) => {
                const total = order.netAmount != null ? Number(order.netAmount) : (Number(order.totalAmount) || 0);
                const advance = order.paidAmount != null ? Number(order.paidAmount) : (Number(order.advancePaid) || 0);
                const bal = order.balanceAmount != null ? Number(order.balanceAmount) : Math.max(0, total - advance);
                return (
                  <div 
                    key={order._id} 
                    className="bg-white rounded border border-gray-200 shadow-sm p-3.5 space-y-3 transition hover:border-gray-300"
                  >
                    {/* Order # & Status */}
                    <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                      <span className="font-black text-gray-900 text-xs bg-gray-100 border border-gray-200 px-2 py-0.5 rounded font-sans">
                        #BT-{order.orderNumber}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${getStatusBadgeClass(order.orderStatus)}`}>
                        {order.orderStatus || 'Pending'}
                      </span>
                    </div>

                    {/* Booking & Delivery Dates */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Booked</span>
                        <span className="font-semibold text-gray-700 mt-0.5 block">
                          {new Date(order.bookingDate || order.orderDate || order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Delivery</span>
                        <span className="font-bold text-gray-900 mt-0.5 flex items-center gap-1">
                          <FiCalendar className="text-[#DFAC43] text-xs shrink-0" />
                          {order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>

                    {/* Suits & Fabric */}
                    <div className="text-xs bg-gray-50 p-2 rounded border border-gray-150">
                      <span className="font-bold text-gray-800">{order.suits?.length || 0} Suits</span> <PartlyDeliveredBadge order={order} />
                      {order.suits?.[0]?.fabricDetails && (
                        <span className="text-gray-500 ml-1">({order.suits[0].fabricDetails})</span>
                      )}
                    </div>

                    {/* Financial Breakdown */}
                    <div className="grid grid-cols-3 gap-1 text-center bg-gray-50/70 p-2 rounded border border-gray-150 text-xs">
                      <div>
                        <span className="text-[9px] font-bold text-gray-400 uppercase block">Total</span>
                        <span className="font-black text-gray-900 text-xs font-sans">Rs {total.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-gray-400 uppercase block">Advance</span>
                        <span className="font-bold text-green-600 text-xs font-sans">Rs {advance.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-gray-400 uppercase block">Balance</span>
                        <span className={`font-black text-xs font-sans ${bal > 0 ? 'text-red-600' : 'text-gray-700'}`}>
                          Rs {bal.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Action Button */}
                    {order.orderStatus === 'Cancelled' ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2 bg-gray-100 text-gray-400 font-bold rounded text-xs flex items-center justify-center gap-1.5 border border-gray-200 cursor-not-allowed opacity-60"
                        title="Cancelled order invoice cannot be printed"
                      >
                        <FiPrinter className="text-xs" />
                        <span>Print / View Invoice</span>
                      </button>
                    ) : (
                      <Link
                        to={`/admin/print/${order._id}`}
                        className="w-full py-2 bg-gray-100 hover:bg-[#0F172A] hover:text-[#DFAC43] text-gray-800 font-bold rounded transition text-xs flex items-center justify-center gap-1.5 border border-gray-200 shadow-2xs"
                      >
                        <FiPrinter className="text-xs" />
                        <span>Print / View Invoice</span>
                      </Link>
                    )}

                  </div>
                );
              })}
            </div>
          ) : (
            /* 2. DESKTOP VIEW (TABLE) */
            <div className="border border-gray-200 rounded overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#0F172A] text-[#DFAC43] font-black uppercase text-[10px]">
                      <th className="p-2.5 whitespace-nowrap">Order #</th>
                      <th className="p-2.5 whitespace-nowrap">Booking Date</th>
                      <th className="p-2.5 whitespace-nowrap">Delivery Date</th>
                      <th className="p-2.5 whitespace-nowrap">Suits & Fabric</th>
                      <th className="p-2.5 whitespace-nowrap">Status</th>
                      <th className="p-2.5 text-right whitespace-nowrap">Total Bill</th>
                      <th className="p-2.5 text-right whitespace-nowrap">Advance</th>
                      <th className="p-2.5 text-right whitespace-nowrap">Balance</th>
                      <th className="p-2.5 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {filteredOrders.map((order) => {
                      const total = order.netAmount != null ? Number(order.netAmount) : (Number(order.totalAmount) || 0);
                      const advance = order.paidAmount != null ? Number(order.paidAmount) : (Number(order.advancePaid) || 0);
                      const bal = order.balanceAmount != null ? Number(order.balanceAmount) : Math.max(0, total - advance);
                      return (
                        <tr key={order._id} className="bg-white hover:bg-gray-50/80 transition">
                          <td className="p-2.5 font-black text-gray-900 whitespace-nowrap">
                            <span className="bg-gray-100 border border-gray-200 px-2 py-0.5 rounded font-sans whitespace-nowrap">
                              #BT-{order.orderNumber}
                            </span>
                          </td>
                          <td className="p-2.5 text-gray-500 whitespace-nowrap">
                            {new Date(order.bookingDate || order.orderDate || order.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-2.5 text-gray-800 font-bold whitespace-nowrap">
                            {order.deliveryDate ? (
                              <span className="flex items-center gap-1 text-gray-900">
                                <FiCalendar className="text-[#DFAC43]" /> {new Date(order.deliveryDate).toLocaleDateString()}
                              </span>
                            ) : '-'}
                          </td>
                          <td className="p-2.5 text-gray-600 max-w-[11rem] truncate whitespace-nowrap">
                            {order.suits?.length || 0} suits
                            {order.suits?.[0]?.fabricDetails && ` (${order.suits[0].fabricDetails})`}
                          </td>
                          <td className="p-2.5 whitespace-nowrap">
                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${getStatusBadgeClass(order.orderStatus)}`}>
                              {order.orderStatus || 'Pending'}
                            </span>
                            <div className="mt-1"><PartlyDeliveredBadge order={order} /></div>
                          </td>
                          <td className="p-2.5 text-right font-black text-gray-900 font-sans whitespace-nowrap">
                            Rs {total.toLocaleString()}
                          </td>
                          <td className="p-2.5 text-right font-bold text-green-600 font-sans whitespace-nowrap">
                            Rs {advance.toLocaleString()}
                          </td>
                          <td className="p-2.5 text-right font-black font-sans whitespace-nowrap">
                            <span className={bal > 0 ? 'text-red-600' : 'text-gray-600'}>
                              Rs {bal.toLocaleString()}
                            </span>
                          </td>
                          <td className="p-2.5 text-right whitespace-nowrap">
                            {order.orderStatus === 'Cancelled' ? (
                              <button
                                type="button"
                                disabled
                                className="inline-flex items-center gap-1 bg-gray-100 text-gray-400 px-3 py-1.5 rounded text-xs font-bold border border-gray-200 cursor-not-allowed opacity-60"
                                title="Cancelled order invoice cannot be printed"
                              >
                                <FiPrinter /> Print
                              </button>
                            ) : (
                              <Link
                                to={`/admin/print/${order._id}`}
                                className="inline-flex items-center gap-1 bg-gray-100 hover:bg-[#0F172A] hover:text-[#DFAC43] text-gray-800 px-3 py-1.5 rounded text-xs font-bold transition border border-gray-200"
                                title="Print / View Invoice"
                              >
                                <FiPrinter /> Print
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default CustomerOrdersTab;
