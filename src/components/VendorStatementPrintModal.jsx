import { paidByEntry } from '../utils/supplierLedger';
import { formatPhone } from '../utils/formatters';
import { rs, slipDate } from '../utils/slip';
import PrintSlip from './print/PrintSlip';
import { SlipFooter, SlipHeader, SlipRow, SlipSection, SlipStatement } from './print/SlipParts';

const VendorStatementPrintModal = ({ supplier, processedEntries, balance, periodLabel, periodPurchases, periodPaid, closeModal }) => {
  const rows = processedEntries.map((entry, index) => {
    const isPurchase = entry.type === 'purchase';
    const paid = paidByEntry(entry);
    return {
      key: entry._id || index,
      date: slipDate(entry.date),
      text: isPurchase ? entry.itemDetails : `Payment (${entry.paymentMethod || 'Cash'})`,
      note: entry.notes,
      bill: isPurchase ? rs(entry.amount) : '',
      paid: paid > 0 ? rs(paid) : '',
      balance: rs(entry.runningBalance)
    };
  });

  return (
    <PrintSlip fileName={`Khata_Statement_${supplier.shopName.replace(/\s+/g, '_')}`} onClose={closeModal}>
      {(paper) => (
        <>
          <SlipHeader title="Vendor Khata" />

          <SlipSection columns>
            <SlipRow label="Vendor:" value={supplier.shopName} strong />
            {supplier.name && <SlipRow label="Contact Person:" value={supplier.name} />}
            {supplier.phone && <SlipRow label="Phone:" value={formatPhone(supplier.phone)} />}
            <SlipRow label="Period:" value={periodLabel} />
            <SlipRow label="Date:" value={slipDate(new Date())} />
          </SlipSection>

          <SlipSection>
            <SlipStatement paper={paper} rows={rows} />
          </SlipSection>

          <SlipSection>
            <SlipRow label="Period Purchases:" value={rs(periodPurchases)} />
            <SlipRow label="Period Payments:" value={rs(periodPaid)} />
            <SlipRow label="Balance Due:" value={rs(balance)} total />
          </SlipSection>

          <SlipFooter />
        </>
      )}
    </PrintSlip>
  );
};

export default VendorStatementPrintModal;
