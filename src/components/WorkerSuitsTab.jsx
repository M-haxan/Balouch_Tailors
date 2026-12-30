import Pagination from './Pagination';
import { FiBox, FiClock, FiCheckCircle, FiFileText } from 'react-icons/fi';

const BUTTON = 'text-xs font-black py-1.5 rounded transition flex items-center gap-1 cursor-pointer';

const SpecsButton = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`${BUTTON} bg-gray-100 hover:bg-[#0F172A] text-gray-800 hover:text-gold px-3 border border-gray-200`}
  >
    <FiFileText /> {children}
  </button>
);

const SubmitButton = ({ onClick, disabled, className, children }) => (
  <button type="button" onClick={onClick} disabled={disabled} className={`${BUTTON} text-white px-3.5 shadow-xs ${className}`}>
    <FiCheckCircle /> {children}
  </button>
);

const StatusBadge = ({ className, children }) => (
  <span className={`border px-2.5 py-0.5 rounded text-[10px] font-black uppercase inline-flex items-center gap-1 ${className}`}>
    {children}
  </span>
);

const fabric = {
  label: 'Fabric Details',
  cell: (item) => (
    <>
      <span className="font-black text-gray-900 block">{item.fabricDetails}</span>
      {item.volumeNo && <span className="text-[10px] text-gray-500 font-medium">Vol: {item.volumeNo}</span>}
    </>
  )
};
// A family order is booked on the head, so his name is shown too when the suit is for someone else
const whose = ({ wearerName, customerName }) => (
  <>
    {wearerName || customerName}
    {wearerName && customerName && wearerName !== customerName && (
      <span className="block text-[11px] font-semibold text-gray-500">Customer: {customerName}</span>
    )}
  </>
);
const wearer = { label: 'Wearer / Customer', className: 'font-bold text-gray-800', cell: whose };
const money = 'text-right font-black font-sans whitespace-nowrap';

// What each tab shows. The suit number column is the same in all of them.
const TABS = {
  assigned: {
    empty: {
      icon: <FiBox className="text-4xl text-gray-300 mx-auto mb-2" />,
      text: 'No pending suits assigned currently.',
      searchText: 'No assigned suits matched your search.',
      hint: 'Contact admin for new stitching assignments.'
    },
    columns: [
      fabric,
      wearer,
      { label: 'Delivery Due', className: 'font-bold text-red-600 font-sans whitespace-nowrap', cell: (item) => new Date(item.deliveryDate).toLocaleDateString() },
      { label: 'Wage', head: 'text-right', className: `${money} text-gray-900`, cell: (item, { wage }) => <>Rs {wage}</> },
      {
        label: 'Actions',
        isAction: true,
        cell: (item, { openSpecs, submitForQC, isSubmitting }) => (
          <>
            <SpecsButton onClick={() => openSpecs(item)}>Measurements & Specs</SpecsButton>
            <SubmitButton onClick={() => submitForQC(item)} disabled={isSubmitting} className="bg-black hover:bg-gold hover:text-[#0F172A]">Submit QC</SubmitButton>
          </>
        )
      }
    ]
  },
  inspection: {
    empty: {
      icon: <FiClock className="text-4xl text-gold mx-auto mb-2" />,
      text: 'No suits currently under Admin Inspection.',
      searchText: 'No suits under QC matched your search.'
    },
    columns: [
      fabric,
      wearer,
      { label: 'Wage on Hold', head: 'text-right', className: `${money} text-amber-700`, cell: (item, { wage }) => <>Rs {wage}</> },
      {
        label: 'QC Status',
        head: 'text-center',
        className: 'text-center whitespace-nowrap',
        cell: () => <StatusBadge className="bg-amber-100 text-amber-900 border-amber-200"><FiClock /> Waiting QC Approval</StatusBadge>
      },
      { label: 'Action', isAction: true, cell: (item, { openSpecs }) => <SpecsButton onClick={() => openSpecs(item)}>Measurements & Specs</SpecsButton> }
    ]
  },
  rework: {
    empty: {
      icon: <FiCheckCircle className="text-4xl text-green-500 mx-auto mb-2" />,
      text: 'No alterations or rework pending!'
    },
    columns: [
      { label: 'Fabric Details', className: 'font-black text-gray-900', cell: (item) => item.fabricDetails },
      { label: 'Wearer', className: 'font-bold text-gray-800', cell: whose },
      {
        label: 'Admin Alteration Instructions',
        className: 'text-red-900 font-bold bg-red-50/50',
        cell: (item) => item.reworkNotes || 'Please correct stitching and re-submit for QC.'
      },
      {
        label: 'Actions',
        isAction: true,
        cell: (item, { openSpecs, submitForQC, isSubmitting }) => (
          <>
            <SpecsButton onClick={() => openSpecs(item)}>Measurements</SpecsButton>
            <SubmitButton onClick={() => submitForQC(item)} disabled={isSubmitting} className="bg-red-600 hover:bg-red-700">Re-Submit QC</SubmitButton>
          </>
        )
      }
    ]
  },
  completed: {
    empty: {
      icon: <FiCheckCircle className="text-4xl text-gray-300 mx-auto mb-2" />,
      text: 'No suits approved yet.'
    },
    columns: [
      fabric,
      wearer,
      { label: 'Earned Wage', head: 'text-right', className: `${money} text-green-600`, cell: (item, { wage }) => <>+ Rs {wage}</> },
      {
        label: 'Status',
        head: 'text-center',
        className: 'text-center whitespace-nowrap',
        cell: () => <StatusBadge className="bg-green-100 text-green-800 border-green-200"><FiCheckCircle /> QC Passed</StatusBadge>
      }
    ]
  }
};

const WorkerSuitsTab = ({
  activeTab,
  currentSuits = [],
  worker = {},
  searchTerm = '',
  totalSuits = 0,
  currentPage = 1,
  setCurrentPage,
  PAGE_SIZE = 10,
  isSubmitting = false,
  setSelectedSuitForSpecs,
  handleSubmitForQC
}) => {
  const tab = TABS[activeTab];
  if (!tab) return null;

  if (currentSuits.length === 0) {
    const { icon, text, searchText, hint } = tab.empty;
    return (
      <div className="text-center py-16 bg-white border border-gray-200 rounded shadow-sm">
        {icon}
        <p className="text-gray-500 font-bold text-sm">{searchTerm && searchText ? searchText : text}</p>
        {hint && <p className="text-xs text-gray-400 mt-0.5">{hint}</p>}
      </div>
    );
  }

  const context = {
    wage: worker.perSuitWage,
    isSubmitting,
    openSpecs: setSelectedSuitForSpecs,
    submitForQC: (item) => handleSubmitForQC(item.orderId, item.suitId)
  };

  return (
    <div className="overflow-x-auto bg-white border border-gray-200 rounded shadow-xs">
      <table className="stack-table w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-gray-100 text-gray-700 font-black uppercase text-[10px] border-b border-gray-200">
            <th className="p-3">Order / Suit ID</th>
            {tab.columns.map((col) => (
              <th key={col.label} className={`p-3 ${col.isAction ? 'text-center' : col.head || ''}`}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {currentSuits.map((item, idx) => (
            <tr key={item.suitId || idx} className="hover:bg-gray-50 transition">
              <td data-label="Order / Suit ID" className="p-3 whitespace-nowrap">
                <span className="bg-[#0F172A] text-gold font-mono text-[10px] font-black px-2 py-0.5 rounded">
                  {item.suitNumber || `BT-${item.orderNumber}-${item.suitIndex || 1}`}
                </span>
              </td>
              {tab.columns.map((col) => (col.isAction ? (
                <td key={col.label} className="p-3 text-center whitespace-nowrap">
                  <div className="flex items-center justify-center gap-2">{col.cell(item, context)}</div>
                </td>
              ) : (
                <td key={col.label} data-label={col.label} className={`p-3 ${col.className || ''}`}>{col.cell(item, context)}</td>
              )))}
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination currentPage={currentPage} totalItems={totalSuits} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} />
    </div>
  );
};

export default WorkerSuitsTab;
