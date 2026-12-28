import { isPartlyDelivered, orderItems } from '../utils/orderDelivery';

const PartlyDeliveredBadge = ({ order }) => {
  if (!isPartlyDelivered(order)) return null;
  const items = orderItems(order);
  return (
    <span className="inline-block bg-indigo-100 text-indigo-900 border border-indigo-200 text-[9px] font-black px-1.5 py-0.5 rounded uppercase whitespace-nowrap">
      Partly Delivered {items.filter((i) => i.deliveredAt).length}/{items.length}
    </span>
  );
};

export default PartlyDeliveredBadge;
