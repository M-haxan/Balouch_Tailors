import { isReady, orderItems } from '../utils/orderDelivery';

// Which suits / alterations are being handed over now
const DeliveryItemsPicker = ({ order, selectedIds, onChange }) => {
  const items = orderItems(order);
  const pending = items.filter((i) => !i.deliveredAt);
  const ready = pending.filter(isReady);
  const allSelected = ready.every((i) => selectedIds.includes(i._id));

  const toggle = (id) =>
    onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);

  return (
    <div className="border border-slate-200 rounded p-3 space-y-2">
      <div className="flex justify-between items-center gap-2">
        <span className="text-[11px] font-black uppercase text-slate-800 tracking-wider">
          Suits to Deliver Now ({selectedIds.length}/{pending.length})
        </span>
        {ready.length > 1 && (
          <button
            type="button"
            onClick={() => onChange(allSelected ? [] : ready.map((i) => i._id))}
            className="text-[11px] font-black text-[#0F172A] underline cursor-pointer"
          >
            {allSelected ? 'Clear All' : 'Select All'}
          </button>
        )}
      </div>

      <div className="space-y-1">
        {items.map((item) => {
          const delivered = Boolean(item.deliveredAt);
          const locked = delivered || !isReady(item);
          return (
            <label
              key={item._id}
              className={`flex items-center gap-2.5 p-2 rounded border ${
                locked ? 'bg-gray-50 border-gray-100 opacity-70' : 'bg-white border-gray-200 cursor-pointer hover:border-gold'
              }`}
            >
              <input
                type="checkbox"
                checked={delivered || selectedIds.includes(item._id)}
                disabled={locked}
                onChange={() => toggle(item._id)}
                className="w-4 h-4 accent-[#0F172A] shrink-0"
              />
              <span className="flex-1 min-w-0">
                <span className="block font-black text-gray-900 truncate">
                  {item.wearer?.name || order.customer?.name || 'Customer'}
                </span>
                <span className="block text-[10px] text-gray-500 truncate">
                  {item.itemType === 'alteration' ? 'Alteration: ' : ''}{item.label}{item.suitNumber ? ` • ${item.suitNumber}` : ''}
                </span>
              </span>
              {delivered ? (
                <span className="text-[10px] font-bold text-green-700 whitespace-nowrap">
                  Delivered {new Date(item.deliveredAt).toLocaleDateString()}
                </span>
              ) : locked && (
                <span className="text-[10px] font-bold text-amber-700 whitespace-nowrap">QC not passed</span>
              )}
              <span className="font-black text-gray-900 whitespace-nowrap">Rs {Number(item.price || 0).toLocaleString()}</span>
            </label>
          );
        })}
      </div>
      {ready.length < pending.length && (
        <p className="text-[11px] font-bold text-amber-700">A suit can be delivered only after the admin approves it in the order details (Pass & Stitched).</p>
      )}
      {ready.length > 0 && selectedIds.length === 0 && (
        <p className="text-[11px] font-bold text-red-600">Select at least one suit.</p>
      )}
    </div>
  );
};

export default DeliveryItemsPicker;
