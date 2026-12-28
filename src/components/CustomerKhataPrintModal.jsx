import { formatPhone } from '../utils/formatters';
import { rs, slipDate } from '../utils/slip';
import PrintSlip from './print/PrintSlip';
import { SlipFooter, SlipHeader, SlipRow, SlipSection, SlipStatement } from './print/SlipParts';

const billOf = (entry) => Number(entry.debit || (entry.type === 'debit' ? entry.amount : 0)) || 0;
const paidOf = (entry) => Number(entry.credit || (['credit', 'payment'].includes(entry.type) ? entry.amount : 0)) || 0;

const CustomerKhataPrintModal = ({ customer, ledger = [], khataBalance = 0, closeModal }) => {
  const customerId = `C-${customer.customerNumber || customer._id.slice(-4).toUpperCase()}`;
  const sum = (amountOf) => ledger.reduce((total, entry) => total + amountOf(entry), 0);

  const rows = ledger.map((entry, index) => ({
    key: entry._id || index,
    date: slipDate(entry.date || entry.createdAt),
    text: String(entry.description || '').replace(/ — Rs [\d,.]+$/, ''), // the amount has its own column
    note: entry.orderNumber && !String(entry.description || '').includes(`BT-${entry.orderNumber}`) ? `Order #BT-${entry.orderNumber}` : '',
    bill: billOf(entry) ? rs(billOf(entry)) : '',
    paid: paidOf(entry) ? rs(paidOf(entry)) : '',
    balance: rs(entry.runningBalance)
  }));

  return (
    <PrintSlip fileName={`Khata_${customerId}`} onClose={closeModal}>
      {(paper) => (
        <>
          <SlipHeader title="Customer Khata" />

          <SlipSection columns>
            <SlipRow label="Customer:" value={customer.name} strong />
            <SlipRow label="Customer ID:" value={customerId} />
            <SlipRow label="Phone:" value={formatPhone(customer.phone)} />
            <SlipRow label="Date:" value={slipDate(new Date())} />
          </SlipSection>

          <SlipSection>
            <SlipStatement paper={paper} rows={rows} />
          </SlipSection>

          <SlipSection>
            <SlipRow label="Total Bill:" value={rs(sum(billOf))} />
            <SlipRow label="Total Paid:" value={rs(sum(paidOf))} />
            <SlipRow label={khataBalance < 0 ? 'Advance Balance:' : 'Balance Due:'} value={rs(Math.abs(khataBalance))} total />
          </SlipSection>

          <SlipFooter />
        </>
      )}
    </PrintSlip>
  );
};

export default CustomerKhataPrintModal;
