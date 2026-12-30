import { FiUser, FiPhone, FiAlertTriangle } from 'react-icons/fi';
import { formatPhone } from '../../utils/formatters';

const CancelledOrderInfo = ({ order }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
    {/* Customer Details Card */}
    <div className="bg-white p-4 rounded border border-gray-200 shadow-2xs space-y-2">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
        <FiUser className="text-gold" /> Customer Information
      </span>
      <p className="text-sm font-bold text-gray-900">{order.customer?.name || 'Walk-in Customer'}</p>
      <p className="text-xs text-gray-600 font-semibold flex items-center gap-1.5 font-mono">
        <FiPhone className="text-gray-400 text-[10px]" /> {formatPhone(order.customer?.phone)}
      </p>
      {order.customer?.address && (
        <p className="text-xs text-gray-500">{order.customer.address}</p>
      )}
    </div>

    {/* Cancellation Details Card */}
    <div className="bg-red-50 p-4 rounded border border-red-200 shadow-2xs space-y-2">
      <span className="text-[10px] font-black text-red-700 uppercase tracking-wider flex items-center gap-1.5">
        <FiAlertTriangle className="text-red-600" /> Order Cancelled
      </span>
      <div>
        <span className="text-[10px] font-bold text-red-600 uppercase block">Cancellation Reason:</span>
        <p className="text-xs sm:text-sm font-bold text-red-900 mt-0.5">
          {order.cancelReason || 'No cancellation reason recorded.'}
        </p>
      </div>
      <div className="pt-1 border-t border-red-200/80 flex flex-wrap justify-between gap-2 text-[11px] text-red-800">
        <span>
          Cancelled By: <strong>{order.cancelledBy?.name || 'Admin'}</strong>
        </span>
        {order.cancelledAt && (
          <span>
            Date: <strong>{new Date(order.cancelledAt).toLocaleString()}</strong>
          </span>
        )}
      </div>
    </div>
  </div>
);

export default CancelledOrderInfo;
