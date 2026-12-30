import { FiPrinter } from 'react-icons/fi';
import { formatMeasurementsForParchi, getStyleTags } from '../../utils/measurements';

// The job parchi of one suit: fabric, style, instructions and measurements.
// "info" and "amount" are the parts of its top bar that differ between admin and karigar.
const SuitParchiCard = ({ id, suit, wearer = {}, customer, badge, info, amount, onPrint }) => {
  const measurements = suit.measurements?.length > 0 ? suit.measurements : (wearer.measurements || customer?.measurements || []);
  const measurementRows = formatMeasurementsForParchi(measurements);
  const styleTags = getStyleTags(suit.stitchingPreferences || wearer.stitchingPreferences || customer?.stitchingPreferences || {}, suit);

  return (
    <div id={id} className="lg:col-span-7 bg-white rounded border-2 border-black overflow-hidden shadow-xs">
      
      {/* Parchi Top Header Bar */}
      <div className="bg-[#0F172A] text-white px-3.5 py-2 flex flex-wrap justify-between items-center gap-2 border-b-2 border-black">
        <div className="flex items-center gap-2">
          <span className="bg-gold text-[#0F172A] font-mono text-xs font-black px-2 py-0.5 rounded shadow-2xs whitespace-nowrap shrink-0">
            {badge}
          </span>
          <span className="font-bold text-xs text-gray-200">
            {suit.serviceType || 'Shalwar Qameez'}
          </span>
          {info}
        </div>

        <div className="flex items-center gap-2.5">
          {amount}
          <button
            type="button"
            onClick={onPrint}
            className="bg-gold hover:bg-gold-dark text-[#0F172A] font-black px-2.5 py-0.5 rounded text-xs transition shadow-2xs flex items-center gap-1 cursor-pointer"
            title="Print Suit Job Parchi"
          >
            <FiPrinter className="text-xs" /> Print Parchi
          </button>
        </div>
      </div>

      {/* Split Parchi: Left (اضافی تفصیل) + Right (ناپ ٹیبل) */}
      <div className="grid grid-cols-1 sm:grid-cols-12">
        
        {/* Left Column: اضافی تفصیل + Fabric + Tags + Custom Notes */}
        <div className="sm:col-span-7 p-3 sm:p-4 flex flex-col justify-between space-y-3 border-b sm:border-b-0 sm:border-r-2 border-black bg-white">
          
          <div className="space-y-2.5">
            {/* Heading */}
            <div className="text-center">
              <h3 className="text-lg sm:text-xl font-black text-gray-900 tracking-wide font-serif">
                اضافی تفصیل
              </h3>
              <div className="w-20 h-0.5 bg-gray-300 mx-auto mt-0.5"></div>
            </div>

            {/* Fabric Details & Volume Badge (ONLY actual order data) */}
            <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-1">
              <span className="font-black text-sm sm:text-base text-gray-900 font-serif underline decoration-2">
                {suit.fabricDetails || 'کپڑا درج نہیں'}
              </span>
              {suit.volumeNo && (
                <span className="bg-black text-white font-mono font-black text-[11px] px-2 py-0.5 rounded">
                  VOL: {suit.volumeNo}
                </span>
              )}
            </div>

            {/* Style / Design Preference Tags */}
            {styleTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {styleTags.map((tag, tIdx) => (
                  <span 
                    key={tIdx} 
                    className="border border-black text-black font-black text-[11px] px-2 py-0.5 rounded bg-white shadow-2xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Add-on Customizations (if any) */}
            {suit.customizations && suit.customizations.length > 0 && (
              <div className="pt-1.5 border-t border-dashed border-gray-300">
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-1">
                  Add-on Customizations:
                </span>
                <div className="flex flex-wrap gap-1">
                  {suit.customizations.map((c, cIdx) => (
                    <span key={cIdx} className="bg-amber-50 text-amber-900 border border-amber-300 font-bold text-[11px] px-1.5 py-0.5 rounded">
                      + {c.name} {c.price ? `(+Rs ${c.price})` : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Special Tailor Instructions (خصوصی ہدایات) ONLY if present */}
          {suit.customDesign && suit.customDesign.trim() !== '' && (
            <div className="border-t-2 border-dashed border-gray-400 pt-2 mt-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase block text-right mb-0.5">خصوصی ہدایات:</span>
              <p className="text-xs sm:text-sm font-bold text-gray-900 text-right leading-relaxed font-sans" dir="rtl">
                {suit.customDesign}
              </p>
            </div>
          )}

        </div>

        {/* Right Column: Complete Measurement Table */}
        <div className="sm:col-span-5 bg-white flex flex-col justify-start">
          {measurementRows.length === 0 ? (
            <div className="p-6 text-center text-gray-400 italic text-xs">
              Is suit ke liye koi naap darj nahi hai.
            </div>
          ) : (
            <table className="w-full text-center border-collapse">
              <tbody>
                {measurementRows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-black last:border-b-0">
                    <td className="p-1.5 font-sans font-black text-sm text-gray-900 border-r-2 border-black w-1/2 bg-gray-50/60">
                      {row.val || '-'}
                    </td>
                    <td className="p-1.5 font-bold text-xs text-gray-900 text-right pr-2.5 font-serif w-1/2">
                      {row.label}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>

    </div>
  );
};

export default SuitParchiCard;
