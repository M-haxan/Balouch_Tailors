import { FiUser, FiPhone, FiCalendar, FiCreditCard, FiUserCheck } from 'react-icons/fi';
import PartlyDeliveredBadge from '../PartlyDeliveredBadge';
import { formatPhone } from '../../utils/formatters';

// Customer, dates, money and staff of an order
const OrderSummaryCards = ({ order }) => (
  <div id="order-info" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
    
    {/* Customer Details Card */}
    <div className="bg-white p-2.5 sm:p-3 rounded border border-gray-200 shadow-2xs space-y-1 hover:border-gold transition">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
        <FiUser className="text-gold" /> Customer Information
      </span>
      <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">{order.customer?.name || 'Walk-in Customer'}</p>
      <p className="text-[11px] text-gray-600 font-semibold flex items-center gap-1 font-mono">
        <FiPhone className="text-gray-400 text-[9px]" /> {formatPhone(order.customer?.phone)}
      </p>
      {order.customer?.address && (
        <p className="text-[10px] text-gray-400 truncate">{order.customer.address}</p>
      )}
    </div>

    {/* Dates Card */}
    <div className="bg-white p-2.5 sm:p-3 rounded border border-gray-200 shadow-2xs space-y-1 hover:border-gold transition">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
        <FiCalendar className="text-gold" /> Timeline & Schedule
      </span>
      <div className="flex justify-between text-[11px] font-semibold">
        <span className="text-gray-500">Booked:</span>
        <span className="text-gray-900">{new Date(order.bookingDate).toLocaleDateString()}</span>
      </div>
      <div className="flex justify-between text-[11px] font-semibold">
        <span className="text-gray-500">Delivery Due:</span>
        <span className="text-red-600 font-black">{new Date(order.deliveryDate).toLocaleDateString()}</span>
      </div>
    </div>

    {/* Financial Card */}
    <div className="bg-white p-2.5 sm:p-3 rounded border border-gray-200 shadow-2xs space-y-1 hover:border-gold transition">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
        <FiCreditCard className="text-gold" /> Financial Summary
      </span>
      <div className="flex justify-between text-[11px] font-semibold">
        <span className="text-gray-500">Total Bill:</span>
        <span className="text-black font-black font-sans">Rs {order.totalAmount}</span>
      </div>
      <div className="flex justify-between text-[11px] font-semibold">
        <span className="text-gray-500">Paid / Bal:</span>
        <span>
          <span className="text-green-600 font-bold font-sans">Rs {order.paidAmount ?? order.advancePaid ?? 0}</span>
          <span className="text-gray-300 mx-1">/</span>
          <span className="text-red-500 font-black font-sans">Rs {order.balanceAmount || 0}</span>
        </span>
      </div>
    </div>

    {/* Staff Handling & Audit Card */}
    <div className="bg-white p-2.5 sm:p-3 rounded border border-gray-200 shadow-2xs space-y-1 hover:border-gold transition">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
        <FiUserCheck className="text-gold" /> Staff Audit
      </span>
      <div className="flex justify-between text-[11px] font-semibold">
        <span className="text-gray-500">Booked By:</span>
        <span className="text-gray-900 font-bold truncate max-w-[110px]">{order.createdBy?.name || 'Admin'}</span>
      </div>
      <div className="flex justify-between text-[11px] font-semibold">
        <span className="text-gray-500">Delivered By:</span>
        <span className={`font-bold truncate max-w-[110px] ${order.orderStatus === 'Delivered' ? 'text-emerald-700' : 'text-gray-400'}`}>
          {order.orderStatus === 'Delivered' 
            ? (order.deliveredBy?.name || order.receivedAtDelivery?.receivedBy || 'Admin')
            : 'Not Delivered'}
        </span>
      </div>
      <PartlyDeliveredBadge order={order} />
    </div>

  </div>
);

export default OrderSummaryCards;
