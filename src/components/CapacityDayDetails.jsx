import { Link } from 'react-router-dom';
import { useCapacityDay } from '../hooks/useCapacity';
import { showDate } from '../utils/capacity';
import Preloader from './Preloader';

const OrderRow = ({ order, note, count, noteClass = 'text-gray-500' }) => (
  <Link
    to={`/admin/allorders?viewOrderId=${order._id}`}
    className="flex justify-between items-center gap-2 border border-gray-200 hover:border-[#DFAC43] rounded p-2.5 text-xs"
  >
    <span className="min-w-0">
      <span className="block font-black text-gray-900 truncate">#BT-{order.orderNumber} • {order.customerName}</span>
      {note && <span className={`font-semibold ${noteClass}`}>{note}</span>}
    </span>
    <span className="font-bold text-gray-800 whitespace-nowrap">{count}</span>
  </Link>
);

const Group = ({ title, children }) => (
  <section className="space-y-1.5">
    <h4 className="text-xs font-black text-gray-700">{title}</h4>
    {children}
  </section>
);

// Everything behind the number of one date: the sum, and the orders that take its room
const CapacityDayDetails = ({ date }) => {
  const { data, isLoading, isError } = useCapacityDay(date);

  if (!date) return <h3 className="font-black text-sm text-gray-900">Click a date to see its orders</h3>;
  if (isLoading) return <Preloader size="small" label="Loading..." />;
  if (isError) return <p className="text-xs font-bold text-red-600">Could not load the details. Please try again.</p>;

  const { room, due, others, finishedToday } = data;
  const line = 'flex justify-between gap-2';
  return (
    <div className="space-y-4">
      <h3 className="font-black text-sm text-gray-900">{showDate(date)}</h3>

      {room && (
        <div className="bg-gray-50 border border-gray-200 rounded p-3 text-xs font-semibold text-gray-700 space-y-1">
          <p className={line}><span>Shop can stitch from today to this date</span><strong>{room.capacity}</strong></p>
          <p className={line}><span>Already taken</span><strong>- {room.used}</strong></p>
          {room.heldForLater > 0 && (
            <p className={line}><span>Needed for orders of later dates</span><strong>- {room.heldForLater}</strong></p>
          )}
          <p className={`${line} border-t border-gray-300 pt-1 text-sm font-black text-gray-900`}>
            <span>Can still be taken</span><span>{room.free}</span>
          </p>
          {room.used > room.capacity && (
            <p className="font-bold text-red-700">{Math.round((room.used - room.capacity) * 100) / 100} more than the shop can stitch.</p>
          )}
        </div>
      )}

      <Group title={`To be delivered on this date (${due.length})`}>
        {due.length === 0 && <p className="text-xs font-semibold text-gray-500">No open order has this delivery date.</p>}
        {due.map((o) => (
          <OrderRow key={o._id} order={o} count={o.toStitch ? `${o.toStitch} of ${o.suits} to stitch` : 'All stitched'} />
        ))}
      </Group>

      {others.length > 0 && (
        <Group title={`Other orders that take this room (${others.length})`}>
          {others.map((o) => (
            <OrderRow
              key={o._id}
              order={o}
              note={`${o.late ? 'Late, was due' : 'Due'} ${showDate(o.due, { day: 'numeric', month: 'short' })}`}
              noteClass={o.late ? 'text-red-700' : 'text-gray-500'}
              count={`${o.toStitch} to stitch`}
            />
          ))}
        </Group>
      )}

      {finishedToday.length > 0 && (
        <Group title="Finished today (part of today's capacity)">
          {finishedToday.map((o) => <OrderRow key={o._id} order={o} count={`${o.suits} stitched`} />)}
        </Group>
      )}
    </div>
  );
};

export default CapacityDayDetails;
