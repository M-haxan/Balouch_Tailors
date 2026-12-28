import { rs, slipDate } from '../utils/slip';
import PrintSlip from './print/PrintSlip';
import { SlipFooter, SlipHeader, SlipRow, SlipSection } from './print/SlipParts';

const SalarySlipPrintModal = ({ payment, worker, closeModal }) => {
  const receiptNumber = `SR-${payment._id.slice(-6).toUpperCase()}`;

  return (
    <PrintSlip fileName={`SalaryReceipt_${receiptNumber}`} onClose={closeModal}>
      {() => (
        <>
          <SlipHeader title="Karigar Salary Slip" />

          <SlipSection columns>
            <SlipRow label="Karigar:" value={worker.name} strong />
            <SlipRow label="Receipt No:" value={receiptNumber} />
            <SlipRow label="Payment Date:" value={slipDate(payment.paymentDate)} />
            <SlipRow label="From:" value={slipDate(payment.startDate)} />
            <SlipRow label="To:" value={slipDate(payment.endDate)} />
          </SlipSection>

          <SlipSection>
            <SlipRow label="Stitching Wages:" value={rs(payment.totalEarned)} />
            <SlipRow label="Advance Deducted:" value={`- ${rs(payment.totalAdvance)}`} />
            <SlipRow label="Net Paid:" value={rs(payment.netPaid)} total />
          </SlipSection>

          {payment.notes && (
            <SlipSection heading="Notes">
              <p dir="auto">{payment.notes}</p>
            </SlipSection>
          )}

          <SlipFooter />
        </>
      )}
    </PrintSlip>
  );
};

export default SalarySlipPrintModal;
