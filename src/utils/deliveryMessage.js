import { getCleanPhoneForWA, isValidWANumber } from './formatters';
import { rs, slipDate, slipTime } from './slip';

// The first usable number: a wrong WhatsApp number falls back to the phone. '' when there is none.
export const whatsAppNumberOf = (customer) =>
  [customer?.whatsapp, customer?.phone].map(getCleanPhoneForWA).find(isValidWANumber) || '';

// The delivery slip as a WhatsApp message to the customer. Same saved amounts as the printed slip.
export const deliveryMessage = ({ order, orderId, delivery, shop }) => {
  const { items = [], slip } = delivery;
  const lines = [
    `*${shop.name}*`,
    `Assalam-o-Alaikum ${order.customer?.name || ''},`,
    '',
    `Aap ke order *${orderId}* ki delivery ho gayi hai.`,
    `Date: ${slipDate(delivery.date)}, ${slipTime(delivery.date)}`,
    '',
    `*Deliver hue (${items.length}):*`,
    ...items.map((item) => `- ${[item.label, item.suitNumber, item.wearerName].filter(Boolean).join(' | ')}`)
  ];

  if (slip) {
    const totalDue = slip.balance + slip.previousDuesLeft;
    lines.push('', `Delivery par wasool hue: *${rs(slip.received)}*${slip.received > 0 ? ` (${slip.paymentMethod})` : ''}`);
    if (slip.duesReceived > 0) lines.push(`Is mein se pichle baqaye ke: ${rs(slip.duesReceived)}`);
    if (slip.creditUsed > 0) lines.push(`Jama raqam se kate: ${rs(slip.creditUsed)}`);
    if (slip.creditCreated > 0) lines.push(`Aap ke khate mein jama: ${rs(slip.creditCreated)}`);
    lines.push(`Is order ka baqaya: ${rs(slip.balance)}`);
    if (slip.previousDuesLeft > 0) {
      lines.push(`Pichle orders ka baqaya: ${rs(slip.previousDuesLeft)}`, `Kul baqaya: *${rs(totalDue)}*`);
    }
    if (slip.remainingItems > 0) lines.push(`Abhi dena baqi: ${slip.remainingItems}`);
    if (slip.advanceHeld > 0) lines.push(`Un ke liye advance jama: ${rs(slip.advanceHeld)}`);
  }

  lines.push('', `Koi ghalti ho to rabta karein: ${shop.phones}`, 'Shukriya!');
  return lines.join('\n').replace(/\u00A0/g, ' ');
};
