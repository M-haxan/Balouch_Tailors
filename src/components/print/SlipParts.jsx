import { useShopInfo } from '../../utils/slip';

export const SlipHeader = ({ title }) => {
  const shop = useShopInfo();
  return (
    <div className="slip-head">
      <img src={shop.logo} alt="" className="slip-logo" />
      <p className="slip-shop">{shop.name}</p>
      <p className="slip-small">{shop.tagline}</p>
      <p className="slip-title">{title}</p>
    </div>
  );
};

// Contact details, always the last thing on the slip
export const SlipFooter = () => {
  const shop = useShopInfo();
  return (
    <div className="slip-foot">
      <p className="slip-small">Proprietor: {shop.proprietor}</p>
      <p>{shop.phones}</p>
      <p className="slip-small">{shop.address}</p>
    </div>
  );
};

export const SlipSection = ({ heading, columns, children }) => (
  <div className="slip-section">
    {heading && <p className="slip-heading">{heading}</p>}
    {columns ? <div className="slip-columns">{children}</div> : children}
  </div>
);

export const SlipRow = ({ label, value, strong, total }) => (
  <div className={`slip-row ${strong || total ? 'slip-strong' : ''} ${total ? 'slip-total' : ''}`}>
    <span>{label}</span>
    <span>{value}</span>
  </div>
);

// Bill / paid / balance list. A4 has room for a table; on a narrow roll each entry takes two or three lines.
// rows: [{ key, date, text, note, bill, paid, balance }] with amounts already written as text ('' for none)
export const SlipStatement = ({ paper, rows }) => (
  paper === 'a4' ? (
    <table className="slip-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Details</th>
          <th className="slip-num">Bill (+)</th>
          <th className="slip-num">Paid (-)</th>
          <th className="slip-num">Balance</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <td style={{ whiteSpace: 'nowrap' }}>{row.date}</td>
            <td>
              <span>{row.text}</span>
              {row.note && <p className="slip-small">{row.note}</p>}
            </td>
            <td className="slip-num">{row.bill}</td>
            <td className="slip-num">{row.paid}</td>
            <td className="slip-num">{row.balance}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ) : (
    rows.map((row) => (
      <div key={row.key} className="slip-item">
        <p>{row.text}</p>
        {row.note && <p className="slip-small">{row.note}</p>}
        <SlipRow label={row.date} value={row.bill ? `Bill: ${row.bill}` : row.paid && `Paid: ${row.paid}`} />
        <SlipRow label={row.bill && row.paid ? `Paid: ${row.paid}` : ''} value={`Balance: ${row.balance}`} strong />
      </div>
    ))
  )
);
