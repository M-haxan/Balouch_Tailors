import { FaWhatsapp } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { deliveryMessage, whatsAppNumberOf } from '../utils/deliveryMessage';
import { formatPhone } from '../utils/formatters';
import { rs, slipDate, slipTime, useShopInfo } from '../utils/slip';
import PrintSlip from './print/PrintSlip';
import { SlipFooter, SlipHeader, SlipRow, SlipSection } from './print/SlipParts';

// delivery: one entry of order.deliveries. Its slip amounts were saved at the time of delivery,
// so printing it again gives the same slip. Deliveries from before that was saved have no `slip`.
const DeliveryReceiptModal = ({ order, delivery, isCopy = false, closeModal }) => {
  const { items = [], slip } = delivery;
  const orderId = `BT-${order.orderNumber || order._id?.slice(-6).toUpperCase() || ''}`;
  const previousDues = slip?.previousDues || [];
  const shop = useShopInfo();

  // Opens the chat with the message written; the shop presses send
  const handleWhatsApp = () => {
    const number = whatsAppNumberOf(order.customer);
    if (!number) {
      toast.warning('No phone or WhatsApp number available.');
      return;
    }
    const text = deliveryMessage({ order, orderId, delivery, shop });
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  const whatsAppButton = (
    <button
      type="button"
      onClick={handleWhatsApp}
      disabled={shop.isLoading}
      className="px-3 sm:px-4 py-2 rounded bg-green-700 hover:bg-green-800 text-white text-xs sm:text-sm font-black flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
    >
      <FaWhatsapp /> Send WhatsApp Message
    </button>
  );

  return (
    <PrintSlip fileName={`DeliverySlip_${orderId}`} onClose={closeModal} actions={whatsAppButton}>
      {() => (
        <>
          <SlipHeader title={isCopy ? 'Delivery Slip (Copy)' : 'Delivery Slip'} />

          <SlipSection columns>
            <SlipRow label="Order No:" value={orderId} strong />
            <SlipRow label="Date:" value={slipDate(delivery.date)} />
            <SlipRow label="Time:" value={slipTime(delivery.date)} />
            <SlipRow label="Customer:" value={order.customer?.name || 'Walk-in Customer'} strong />
            <SlipRow label="Phone:" value={formatPhone(order.customer?.phone)} />
            <SlipRow label="Delivered By:" value={delivery.by || 'Admin'} />
          </SlipSection>

          <SlipSection heading={`Delivered Items (${items.length})`}>
            {items.map((item, index) => (
              <div key={index} className="slip-item">
                <SlipRow label={item.label} value={rs(item.amount)} strong />
                {item.suitNumber && <p>{item.suitNumber}</p>}
                {item.wearerName && <p>For: {item.wearerName}</p>}
              </div>
            ))}
          </SlipSection>

          {!slip && (
            <SlipSection>
              <SlipRow label="Delivered Now:" value={rs(delivery.amount)} total />
            </SlipSection>
          )}

          {slip && (
            <SlipSection>
              <SlipRow label="Total Bill:" value={rs(slip.totalBill)} strong />
              {slip.remainingItems > 0 && <SlipRow label="Delivered Now:" value={rs(delivery.amount)} />}
              <SlipRow label="Paid Earlier:" value={rs(slip.paidBefore)} />
              {slip.creditUsed > 0 && <SlipRow label="Credit Used:" value={rs(slip.creditUsed)} />}
              <SlipRow label={`Received Now (${slip.paymentMethod}):`} value={rs(slip.received)} strong />
              {slip.duesReceived > 0 && <SlipRow label="Of this, for previous dues:" value={rs(slip.duesReceived)} />}
              {slip.creditCreated > 0 && <SlipRow label="Added to customer credit:" value={rs(slip.creditCreated)} />}
              <SlipRow label="Balance Due:" value={rs(slip.balance)} total />
            </SlipSection>
          )}

          {slip?.remainingItems > 0 && (
            <SlipSection>
              <SlipRow label="Items still to be delivered:" value={slip.remainingItems} strong />
              {slip.advanceHeld > 0 && <SlipRow label="Advance kept for them:" value={rs(slip.advanceHeld)} />}
            </SlipSection>
          )}

          {previousDues.length > 0 && (
            <SlipSection heading="Previous Dues (other orders)">
              {previousDues.map((due, index) => (
                <SlipRow key={index} label={due.orderNumber ? `BT-${due.orderNumber}` : 'Old balance'} value={rs(due.amount)} />
              ))}
              {slip.duesReceived > 0 && <SlipRow label="Received Now:" value={`- ${rs(slip.duesReceived)}`} />}
              <SlipRow label="Previous Dues Left:" value={rs(slip.previousDuesLeft)} strong />
              <SlipRow label="Total Payable:" value={rs(slip.balance + slip.previousDuesLeft)} total />
            </SlipSection>
          )}

          <SlipSection>
            <p style={{ textAlign: 'center' }} dir="rtl">سوٹ درست حالت، فٹنگ اور سائز میں چیک کر کے وصول پا لیا ہے۔</p>
          </SlipSection>

          <SlipFooter />
        </>
      )}
    </PrintSlip>
  );
};

export default DeliveryReceiptModal;
