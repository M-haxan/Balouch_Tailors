import { orderItems } from '../utils/orderDelivery';

// Which suits / alterations are being handed over now
const DeliveryItemsPicker = ({ order, selectedIds, onChange }) => {
  const items = orderItems(order);
  const pending = items.filter((i) => !i.deliveredAt);
  const allSelected = pending.every((i) => selectedIds.includes(i._id));

  const toggle = (id) =>
    onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);

  return (
    <div className="border border-slate-200 rounded p-3 space-y-2">
      <div className="flex justify-between items-center gap-2">
        <span className="text-[11px] font-black uppercase text-slate-800 tracking-wider">
          Suits to Deliver Now ({selectedIds.length}/{pending.length})
        </span>
        {pending.length > 1 && (
          <button
            type="button"
            onClick={() => onChange(allSelected ? [] : pending.map((i) => i._id))}
            className="text-[11px] font-black text-[#0F172A] underline cursor-pointer"
          >
            {allSelected ? 'Clear All' : 'Select All'}
          </button>
        )}
      </div>

      <div className="space-y-1">
        {items.map((item) => {
          const delivered = Boolean(item.deliveredAt);
          return (
            <label
              key={item._id}
              className={`flex items-center gap-2.5 p-2 rounded border ${
                delivered ? 'bg-gray-50 border-gray-100 opacity-70' : 'bg-white border-gray-200 cursor-pointer hover:border-[#DFAC43]'
              }`}
            >
              <input
                type="checkbox"
                checked={delivered || selectedIds.includes(item._id)}
                disabled={delivered}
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
              ) : item.itemType === 'suit' && item.stitchingStatus !== 'Stitched' && (
                <span className="text-[10px] font-bold text-amber-700 whitespace-nowrap">Not stitched yet</span>
              )}
              <span className="font-black text-gray-900 whitespace-nowrap">Rs {Number(item.price || 0).toLocaleString()}</span>
            </label>
          );
        })}
      </div>
      {selectedIds.length === 0 && (
        <p className="text-[11px] font-bold text-red-600">Select at least one suit.</p>
      )}
    </div>
  );
};

export default DeliveryItemsPicker;
