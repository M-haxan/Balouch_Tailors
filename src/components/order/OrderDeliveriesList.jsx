import { FiCheckCircle, FiPrinter } from 'react-icons/fi';
import { rs, slipDate, slipTime } from '../../utils/slip';

// Every hand-over of an order, with its slip
const OrderDeliveriesList = ({ order, onPrint }) => (
  <div id="order-deliveries" className="space-y-2">
    <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-1 flex items-center gap-1.5">
      <FiCheckCircle className="text-gold" /> Deliveries ({order.deliveries.length})
    </h3>
    <div className="bg-white border border-gray-200 rounded shadow-2xs divide-y divide-gray-100">
      {order.deliveries.map((delivery) => (
        <div key={delivery._id} className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="min-w-0 space-y-0.5">
            <p className="font-black text-gray-900">{slipDate(delivery.date)}, {slipTime(delivery.date)}</p>
            <p className="text-gray-600">{delivery.items.map((item) => item.suitNumber || item.label).join(', ')}</p>
            <p className="text-gray-500">Delivered By: <strong>{delivery.by || 'Admin'}</strong></p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-black">{rs(delivery.amount)}</span>
            <button
              type="button"
              onClick={() => onPrint(delivery)}
              className="bg-[#0F172A] hover:bg-gold text-gold hover:text-[#0F172A] px-3 py-2 rounded font-black transition flex items-center gap-1.5 cursor-pointer"
            >
              <FiPrinter /> Print Delivery Slip
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default OrderDeliveriesList;
