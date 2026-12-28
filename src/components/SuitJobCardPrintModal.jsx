import { slipDate, useShopInfo, volumeOf } from '../utils/slip';
import PrintSlip from './print/PrintSlip';
import { SlipRow, SlipSection } from './print/SlipParts';

const STYLE_FIELDS = ['collar', 'sleeves', 'daman', 'frontPocket', 'sidePockets', 'shalwarPocket', 'patti', 'stitchingStyle', 'otherPreferences'];

// Workshop slip that stays with the cloth: only what the karigar needs.
// Prices, wages and the customer's phone number are left out on purpose.
const SuitJobCardPrintModal = ({ order, suit, suitIndex = 0, worker, closeModal }) => {
  const shop = useShopInfo();

  const suitId = suit?.suitNumber || `BT-${order?.orderNumber || ''}-${suitIndex + 1}`;
  const wearer = suit?.wearer || {};
  const customerName = order?.customer?.name;
  const wearerName = wearer.name || suit?.wearerName || customerName || 'Walk-in Customer';
  const assignedId = suit?.assignedWorker?._id || suit?.assignedWorker;
  const isAssignedToWorker = !assignedId || String(assignedId) === String(worker?._id || worker?.id);
  const karigar = suit?.stitching?.isSelf ? 'Owner' : (suit?.assignedWorker?.name || (isAssignedToWorker ? worker?.name : ''));

  const allMeasurements = suit?.measurements?.length > 0 ? suit.measurements : (wearer.measurements || order?.customer?.measurements || []);
  // The sizes of this garment. Without a match all saved sizes are printed.
  const sameGarment = allMeasurements.filter((m) => m.category === suit?.serviceType);
  const measurements = (sameGarment.length > 0 ? sameGarment : allMeasurements)
    .map((m) => ({ category: m.category, sizes: Object.entries(m.data || {}).filter(([, size]) => size !== '' && size != null) }))
    .filter((m) => m.sizes.length > 0);

  const prefs = suit?.stitchingPreferences || wearer.stitchingPreferences || order?.customer?.stitchingPreferences || {};
  const styles = [...new Set([...STYLE_FIELDS.map((field) => prefs[field]), ...(prefs.tags || []), ...(suit?.staticTags || [])])].filter(Boolean);

  return (
    <PrintSlip fileName={`JobParchi_${suitId}`} onClose={closeModal}>
      {() => (
        <>
          <div className="slip-head">
            <p className="slip-small">{shop.name}</p>
            <p className="slip-shop">{suitId}</p>
            <p className="slip-title">{suit?.serviceType || 'Shalwar Qameez'}</p>
          </div>

          <SlipSection columns>
            <SlipRow label="Suit For:" value={wearerName} strong />
            {customerName && customerName !== wearerName && <SlipRow label="Customer:" value={customerName} />}
            <SlipRow label="Delivery Date:" value={slipDate(order?.deliveryDate)} strong />
            {suit?.fabricDetails && <SlipRow label="Fabric:" value={suit.fabricDetails} />}
            {volumeOf(suit) && <SlipRow label="Vol #:" value={volumeOf(suit)} />}
            {karigar && <SlipRow label="Karigar:" value={karigar} />}
          </SlipSection>

          <SlipSection heading="Body Measurements">
            {measurements.length === 0 && <p>No measurements recorded.</p>}
            {measurements.map((m, index) => (
              <div key={index} style={{ marginTop: index ? '0.5em' : 0 }}>
                {(measurements.length > 1 || m.category !== suit?.serviceType) && m.category && <p>{m.category}</p>}
                <div className="slip-grid">
                  {m.sizes.map(([name, size]) => (
                    <div key={name} className="slip-cell">
                      <span>{name}</span>
                      <span>{size}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </SlipSection>

          {styles.length > 0 && (
            <SlipSection heading="Style & Design">
              <div className="slip-columns">
                {styles.map((style) => <p key={style} dir="auto">{style}</p>)}
              </div>
            </SlipSection>
          )}

          {suit?.customizations?.length > 0 && (
            <SlipSection heading="Add-ons">
              {suit.customizations.map((c, index) => <p key={index}>+ {c.name}{c.urduName ? ` (${c.urduName})` : ''}</p>)}
            </SlipSection>
          )}

          {suit?.customDesign && (
            <SlipSection heading="Special Instructions">
              <p style={{ fontSize: '1.15em', fontWeight: 900 }} dir="auto">{suit.customDesign}</p>
            </SlipSection>
          )}
        </>
      )}
    </PrintSlip>
  );
};

export default SuitJobCardPrintModal;
