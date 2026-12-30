import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGoBack } from '../hooks/useNavigationState';
import useAuthStore from '../Store/authStore';
import { useGetOrderById } from '../hooks/useOrder';
import { useCustomerDues } from '../hooks/useCustomers';
import { formatPhone } from '../utils/formatters';
import { rs, slipDate, volumeOf } from '../utils/slip';
import PrintSlip from '../components/print/PrintSlip';
import { SlipFooter, SlipHeader, SlipRow, SlipSection } from '../components/print/SlipParts';
import Preloader from '../components/Preloader';

const TrackingQr = ({ orderNumber }) => {
  const [failed, setFailed] = useState(false);
  if (!orderNumber || failed) return null; // no internet: print without it
  const link = encodeURIComponent(`${window.location.origin}/track/${orderNumber}`);
  return (
    <div className="slip-section" style={{ textAlign: 'center', breakInside: 'avoid' }}>
      <img
        src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${link}`}
        alt=""
        onError={() => setFailed(true)}
        style={{ width: '22mm', height: '22mm', margin: '0 auto' }}
      />
      <p className="slip-small">Scan to track your order</p>
    </div>
  );
};

const InvoicePrint = () => {
  const { id } = useParams();
  const role = useAuthStore((state) => state.user?.role);
  const navigate = useNavigate();
  const backTo = useLocation().state?.backTo; // set after booking an order
  const goBack = useGoBack(role === 'worker' ? '/worker/dashboard' : '/admin/allorders');
  const { data: order, isLoading } = useGetOrderById(id);

  const customerId = order?.customer?._id;
  const { data: duesData, isLoading: loadingDues } = useCustomerDues(customerId, { enabled: Boolean(customerId) });

  // The dues are printed on the slip, so it waits for them too
  if (isLoading || loadingDues) return <Preloader size="page" label="Loading slip data..." />;
  if (!order) return <div className="p-10 text-center text-red-500 font-bold">Order not found!</div>;

  // Dues of the customer's other orders
  const openDues = (duesData?.openOrders || []).filter((o) => String(o._id) !== String(id) && Number(o.balanceAmount) > 0);
  const totalOpenDues = openDues.reduce((sum, o) => sum + Number(o.balanceAmount), 0);

  const customerName = order.customer?.name || 'Customer';
  const displayId = order.orderNumber ? `BT-${order.orderNumber}` : order._id.slice(-6).toUpperCase();
  const suits = order.suits || [];
  const alterations = order.alterations || [];

  // Per-person totals, shown when the bill has suits for more than one person
  const memberTotals = new Map();
  [...suits, ...alterations].forEach((item) => {
    const key = item.wearer?._id || customerId;
    const row = memberTotals.get(key) || { name: item.wearer?.name || customerName, count: 0, total: 0 };
    row.count += 1;
    row.total += Number(item.price) || 0;
    memberTotals.set(key, row);
  });
  const isFamilyBill = memberTotals.size > 1;

  return (
    <PrintSlip asPage fileName={`Order_${displayId}`} onClose={() => (backTo ? navigate(backTo, { replace: true }) : goBack())}>
      {() => (
        <>
          <SlipHeader title={`Invoice #${displayId}`} />

          <SlipSection columns>
            <SlipRow label="Customer:" value={customerName} strong />
            <SlipRow label="Phone:" value={formatPhone(order.customer?.phone)} />
            <SlipRow label="Booking Date:" value={slipDate(order.bookingDate)} />
            <SlipRow label="Delivery Date:" value={slipDate(order.deliveryDate)} strong />
          </SlipSection>

          <SlipSection>
            {suits.map((suit, index) => {
              const addOns = suit.customizations || [];
              const addOnsTotal = addOns.reduce((sum, c) => sum + (Number(c.price) || 0), 0);
              const basePrice = Number(suit.basePrice) > 0 ? Number(suit.basePrice) : Math.max(0, (Number(suit.price) || 0) - addOnsTotal);
              return (
                <div key={suit._id || index} className="slip-item">
                  <SlipRow label={suit.serviceType || 'Suit'} value={rs(basePrice)} strong />
                  <p>{suit.suitNumber || `${displayId}-${index + 1}`}</p>
                  {isFamilyBill && <p>For: {suit.wearer?.name || customerName}</p>}
                  {suit.deliveredAt && <p>Delivered: {slipDate(suit.deliveredAt)}</p>}
                  {suit.fabricDetails && <p className="slip-small">{suit.fabricDetails}{volumeOf(suit) ? ` (Vol: ${volumeOf(suit)})` : ''}</p>}
                  {suit.staticTags?.length > 0 && <p className="slip-small">{suit.staticTags.join(', ')}</p>}
                  {suit.customDesign && <p className="slip-small" dir="auto">{suit.customDesign}</p>}
                  {addOns.map((c, i) => <SlipRow key={i} label={`+ ${c.name}`} value={rs(c.price)} />)}
                </div>
              );
            })}
            {(order.orderItems || []).map((item, index) => (
              <div key={`item-${index}`} className="slip-item">
                <SlipRow
                  label={`${item.name}${item.quantity > 1 ? ` x ${item.quantity}` : ''}`}
                  value={rs(item.total || Number(item.rate || 0) * Number(item.quantity || 1))}
                  strong
                />
              </div>
            ))}
            {alterations.map((alt, index) => (
              <div key={`alt-${index}`} className="slip-item">
                <SlipRow label={`Alteration: ${alt.description}`} value={rs(alt.price)} strong />
                {isFamilyBill && <p>For: {alt.wearer?.name || customerName}</p>}
              </div>
            ))}
          </SlipSection>

          {isFamilyBill && (
            <SlipSection heading="Family Members Total">
              {[...memberTotals.values()].map((m, i) => <SlipRow key={i} label={`${m.name} (${m.count})`} value={rs(m.total)} />)}
            </SlipSection>
          )}

          <SlipSection>
            {order.discountAmount > 0 && (
              <>
                <SlipRow label="Subtotal:" value={rs(order.subtotal)} />
                <SlipRow label="Discount:" value={`- ${rs(order.discountAmount)}`} />
              </>
            )}
            <SlipRow label="Total Bill:" value={rs(order.totalAmount)} strong />
            <SlipRow label="Paid:" value={rs(order.paidAmount ?? order.advancePaid)} />
            <SlipRow label="Balance Due:" value={rs(order.balanceAmount)} total />
          </SlipSection>

          {totalOpenDues > 0 && (
            <SlipSection heading="Previous Dues (other orders)">
              {openDues.map((due) => (
                <SlipRow key={due._id} label={`BT-${due.orderNumber} (${slipDate(due.bookingDate)})`} value={rs(due.balanceAmount)} />
              ))}
              <SlipRow label="Total Previous Dues:" value={rs(totalOpenDues)} strong />
            </SlipSection>
          )}

          <TrackingQr orderNumber={order.orderNumber} />

          <div className="slip-section" style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 900 }} dir="rtl">ضروری ہدایت: سوٹ صرف یہ اصل بکنگ پرچی دکھانے پر ہی حوالے کیا جائے گا۔</p>
            <p className="slip-small">Remaining balance is due at delivery. Report fitting issues within 7 days.</p>
          </div>

          <SlipFooter />
        </>
      )}
    </PrintSlip>
  );
};

export default InvoicePrint;
