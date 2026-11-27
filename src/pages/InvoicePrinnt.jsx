import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetOrderById } from '../hooks/useOrder';
import { useCustomerDues } from '../hooks/useCustomers';
import { useGetShopSettings } from '../hooks/useShopSettings';
import { FiPrinter, FiArrowLeft, FiSliders } from 'react-icons/fi';
import defaultLogo from '../assets/BT_Logo.png';
import { formatPhone } from '../utils/formatters';

const InvoicePrint = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: order, isLoading } = useGetOrderById(id);
  const { data: shopSettings } = useGetShopSettings();

  const customerId = order?.customer?._id;
  const { data: duesData } = useCustomerDues(customerId, { enabled: Boolean(customerId) });

  // Open dues excluding current order
  const openDues = (duesData?.openOrders || []).filter(o => String(o._id) !== String(id));

  const currentLogo = shopSettings?.logoUrl || defaultLogo;
  const shopName = shopSettings?.shopName || 'Balouch Tailors';
  const tagline = shopSettings?.tagline || 'Gents Shalwar Qameez Specialist';
  const proprietor = shopSettings?.proprietor || 'Zubair Balouch';
  const primaryPhone = shopSettings?.primaryPhone || '0313-4389192';
  const secondaryPhone = shopSettings?.secondaryPhone || '0306-7379919';
  const address = shopSettings?.address || 'Hazori Bagh Road, Street 1, Muhallah Muhammadi, Near Peer Muhammad Murad Masjid, Multan';

  // Paper size state: '56mm' | '80mm' | 'a4'
  const [paperSize, setPaperSize] = useState('80mm');
  
  const handlePrint = () => {

    try {
      const originalTitle = document.title;
      document.title = `Order_BT-${order?.orderNumber || (order?._id ? order._id.slice(-6).toUpperCase() : 'Slip')}`;
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 1500);
    } catch (err) {
      console.error('Print error:', err);
      window.print();
    }
  };

  if (isLoading) return <div className="p-10 text-center font-bold text-gray-500">Loading slip data...</div>;
  if (!order) return <div className="p-10 text-center text-red-500 font-bold">Order not found!</div>;

  const totalOpenDues = openDues.reduce((acc, o) => acc + (Number(o.balanceAmount) || 0), 0);

  const displayId = order.orderNumber ? `BT-${order.orderNumber}` : order._id.slice(-6).toUpperCase();

  // Dynamic width classes based on selected paper size
  const containerWidthClass = 
    paperSize === '56mm' ? 'w-[56mm] max-w-[56mm] text-[10px] p-2' :
    paperSize === '80mm' ? 'w-[80mm] max-w-[80mm] text-xs p-3.5' :
    'w-full max-w-3xl text-sm px-8 py-10';

  return (
    <div className="min-h-screen bg-gray-100 p-3 sm:p-6 md:p-8 flex flex-col items-center font-sans printable-slip-wrapper">
      
      {/* Dynamic Print CSS */}
      <style>{`
        @media print {
          @page {
            size: ${paperSize === '56mm' ? '56mm auto' : paperSize === '80mm' ? '80mm auto' : 'A4 portrait'};
            margin: ${paperSize === '56mm' ? '0mm' : paperSize === '80mm' ? '0mm' : '8mm'};
          }
          *, *:before, *:after {
            box-shadow: none !important;
            text-shadow: none !important;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          header, nav, aside, footer, .no-print, .Toastify {
            display: none !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }
          /* 1. Hide the entire application DOM */
          body * {
            visibility: hidden !important;
          }
          /* 2. Make ONLY the printable slip container and its children visible */
          #printable-slip, #printable-slip * {
            visibility: visible !important;
          }
          /* 3. Position the slip directly at the top-left for zero page bleed */
          #printable-slip {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            right: 0 !important;
            margin: 0 auto !important;
            box-shadow: none !important;
            border: none !important;
            width: ${paperSize === '56mm' ? '54mm' : paperSize === '80mm' ? '76mm' : '100%'} !important;
            max-width: ${paperSize === '56mm' ? '54mm' : paperSize === '80mm' ? '76mm' : '100%'} !important;
            padding: ${paperSize === '56mm' ? '1.5mm' : paperSize === '80mm' ? '2.5mm' : '0mm'} !important;
            background: #ffffff !important;
          }
        }
      `}</style>

      {/* Top Action & Size Switcher Bar (Screen only) */}
      <div className="w-full max-w-3xl flex flex-col sm:flex-row justify-between items-center gap-3 mb-6 no-print">
        
        <button 
          onClick={() => navigate(-1)} 
          type="button"
          className="bg-white text-black px-4 py-2 rounded shadow-sm font-bold border border-gray-200 flex items-center gap-2 hover:bg-gray-50 active:scale-95 transition text-xs sm:text-sm cursor-pointer"
        >
          <FiArrowLeft /> Back
        </button>

        {/* 3 Size Selector Pills */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded shadow-sm border border-gray-200 text-xs font-bold">
          <span className="text-gray-400 px-2 hidden sm:inline-flex items-center gap-1">
            <FiSliders /> Size:
          </span>

          <button
            type="button"
            onClick={() => setPaperSize('56mm')}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              paperSize === '56mm' 
                ? 'bg-[#0F172A] text-[#DFAC43] font-black shadow-xs' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            56mm Thermal
          </button>

          <button
            type="button"
            onClick={() => setPaperSize('80mm')}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              paperSize === '80mm' 
                ? 'bg-[#0F172A] text-[#DFAC43] font-black shadow-xs' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            80mm POS
          </button>

          <button
            type="button"
            onClick={() => setPaperSize('a4')}
            className={`px-3 py-1.5 rounded transition cursor-pointer ${
              paperSize === 'a4' 
                ? 'bg-[#0F172A] text-[#DFAC43] font-black shadow-xs' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            A4 Sheet
          </button>
        </div>

        {/* Print Button */}
        <button 
          onClick={handlePrint} 
          type="button"
          className="bg-[#0F172A] hover:bg-[#DFAC43] active:scale-95 text-[#DFAC43] hover:text-[#0F172A] px-6 py-2.5 rounded shadow-md font-black tracking-wide flex items-center gap-2 transition text-xs sm:text-sm cursor-pointer"
        >
          <FiPrinter className="text-base" /> Print Slip
        </button>
      </div>

      {/* --- PRINTABLE SLIP CONTAINER --- */}
      <div 
        id="printable-slip"
        className={`bg-white shadow-xl border border-gray-200 text-black mx-auto overflow-hidden transition-all printable-slip-box ${containerWidthClass}`}
        style={{
          minHeight: paperSize === 'a4' ? '10in' : 'auto'
        }}
      >
        
        {/* ========================================================= */}
        {/* HEADER: LOGO, SHOP NAME, TAGLINE & INVOICE NUMBER         */}
        {/* ========================================================= */}
        <div className="text-center pb-3 border-b-2 border-dashed border-gray-300 mb-3 space-y-1">
          
          {/* Logo */}
          <div className="flex justify-center mb-1">
            <img 
              src={currentLogo} 
              alt={shopName} 
              className={paperSize === '56mm' ? 'h-9 w-auto object-contain' : paperSize === '80mm' ? 'h-11 w-auto object-contain' : 'h-14 w-auto object-contain'} 
            />
          </div>

          {/* Shop Name */}
          <h1 className={`font-black uppercase tracking-wider text-black leading-tight ${
            paperSize === '56mm' ? 'text-xs' : paperSize === '80mm' ? 'text-base sm:text-lg' : 'text-2xl sm:text-3xl'
          }`}>
            {shopName}
          </h1>

          {/* Speciality Subtitle (Small & compact directly under name) */}
          <p className={`font-bold tracking-widest text-gray-500 uppercase -mt-0.5 ${
            paperSize === '56mm' ? 'text-[7px]' : paperSize === '80mm' ? 'text-[8px]' : 'text-xs'
          }`}>
            {tagline}
          </p>

          {/* Prominent Invoice Number Badge */}
          <div className="pt-1">
            <div className="inline-block bg-[#0F172A] text-white px-3 py-0.5 rounded-md print:border print:border-black">
              <span className={`font-black uppercase tracking-widest ${paperSize === '56mm' ? 'text-[8px]' : 'text-[10px] sm:text-xs'}`}>
                INVOICE #{displayId}
              </span>
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* CUSTOMER & DATES INFO                     */}
        {/* ========================================= */}
        <div className={`mb-3 pb-2.5 border-b border-gray-200 ${
          paperSize === 'a4' ? 'flex justify-between items-center' : 'space-y-1 text-left'
        }`}>
          <div>
            <span className="text-gray-400 font-bold uppercase text-[8px] sm:text-[9px] block">Customer:</span>
            <p className="font-black text-gray-900 text-xs sm:text-sm">{order.customer?.name || 'Customer'}</p>
            <p className="font-semibold text-gray-700 text-[10px] sm:text-xs">{formatPhone(order.customer?.phone)}</p>
          </div>

          <div className={paperSize === 'a4' ? 'text-right' : 'pt-1 border-t border-dashed border-gray-100'}>
            <div className="flex justify-between sm:justify-end gap-2 text-[10px] sm:text-xs">
              <span className="text-gray-500 font-bold">Booking Date:</span>
              <span className="font-bold text-gray-800">{new Date(order.bookingDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between sm:justify-end gap-2 text-[10px] sm:text-xs text-red-600 font-bold mt-0.5">
              <span>Delivery Due:</span>
              <span className="font-black">{new Date(order.deliveryDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* SERVICE ITEMS & SUITS BREAKDOWN           */}
        {/* ========================================= */}
        <table className="w-full text-left border-collapse mb-3">
          <thead>
            <tr className="border-b-2 border-black text-[9px] sm:text-xs font-black uppercase text-gray-700">
              <th className="py-1">Description & Specs</th>
              <th className="py-1 text-center w-8 sm:w-10">Qty</th>
              <th className="py-1 text-right w-16 sm:w-20">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-[10px] sm:text-xs">
            
            {/* 1. Suits, Add-ons & Compact Preferences / Specs */}
            {order.suits && order.suits.map((suit, suitIdx) => {
              const suitCustoms = suit.customizations || [];
              const customsSum = suitCustoms.reduce((acc, c) => acc + (Number(c.price) || 0), 0);
              const baseRate = Number(suit.basePrice) > 0 
                ? Number(suit.basePrice) 
                : Math.max(0, (Number(suit.price) || 0) - customsSum);

              const selectedTags = suit.staticTags || [];
              const customNote = suit.customDesign || '';

              return (
                <React.Fragment key={`suit-${suitIdx}`}>
                  {/* Suit Base Row */}
                  <tr>
                    <td className="py-1.5">
                      <div className="font-black text-gray-900 flex items-center justify-between gap-1">
                        <span>{suit.serviceType ? `${suit.serviceType}` : 'Suit'} #{suitIdx + 1}</span>
                        <span className="font-mono text-[8px] sm:text-[9px] bg-[#0F172A] text-white px-1.5 py-0.2 rounded font-black print:border print:border-black">
                          ID: {suit.suitNumber || `BT-${order.orderNumber || (order._id ? order._id.slice(-4) : '1')}-${suitIdx + 1}`}
                        </span>
                      </div>
                      
                      {suit.fabricDetails && (
                        <div className="text-[9px] sm:text-[10px] text-gray-600">
                          {suit.fabricDetails} {suit.volumeNo ? `(Vol: ${suit.volumeNo})` : ''}
                        </div>
                      )}

                      {/* Only customer selected preferences / tags */}
                      {selectedTags.length > 0 && (
                        <div className="text-[8px] sm:text-[9px] text-gray-700 font-semibold mt-0.5">
                          {selectedTags.join(' • ')}
                        </div>
                      )}

                      {customNote && (
                        <div className="text-[8px] text-gray-500 italic mt-0.5">
                          Note: {customNote}
                        </div>
                      )}
                    </td>
                    <td className="py-1.5 text-center font-bold text-gray-600">1</td>
                    <td className="py-1.5 text-right font-black font-sans">
                      Rs {baseRate.toLocaleString()}
                    </td>
                  </tr>

                  {/* Customization Rows */}
                  {suitCustoms.map((cust, cIdx) => (
                    <tr key={`suit-${suitIdx}-cust-${cIdx}`} className="bg-gray-50/60 text-[9px] sm:text-[11px]">
                      <td className="py-1 pl-2.5 text-gray-700 font-medium">
                        + {cust.name} {cust.urduName ? `(${cust.urduName})` : ''}
                      </td>
                      <td className="py-1 text-center text-gray-500">1</td>
                      <td className="py-1 text-right font-bold font-sans">
                        Rs {Number(cust.price || 0).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              );
            })}

            {/* 2. Standalone Service Items */}
            {order.orderItems && order.orderItems.map((item, idx) => (
              <tr key={`item-${idx}`}>
                <td className="py-1.5 font-bold text-gray-800">
                  {item.name} {item.category ? `(${item.category})` : ''}
                </td>
                <td className="py-1.5 text-center font-bold text-gray-600">{item.quantity || 1}</td>
                <td className="py-1.5 text-right font-black font-sans">
                  Rs {(item.total || (Number(item.rate || 0) * Number(item.quantity || 1))).toLocaleString()}
                </td>
              </tr>
            ))}

            {/* 3. Alterations */}
            {order.alterations && order.alterations.map((alt, idx) => (
              <tr key={`alt-${idx}`}>
                <td className="py-1.5 font-bold text-gray-800">
                  Alteration: {alt.description}
                </td>
                <td className="py-1.5 text-center font-bold text-gray-600">1</td>
                <td className="py-1.5 text-right font-black font-sans">
                  Rs {Number(alt.price || 0).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ========================================= */}
        {/* FINANCIAL BILL BREAKDOWN                  */}
        {/* ========================================= */}
        <div className="border-t-2 border-black pt-1.5 mb-3 space-y-1 text-[10px] sm:text-xs">
          {order.subtotal > 0 && (
            <div className="flex justify-between text-gray-600 font-medium">
              <span>Gross Subtotal:</span>
              <span>Rs {Number(order.subtotal).toLocaleString()}</span>
            </div>
          )}

          {order.discountAmount > 0 && (
            <div className="flex justify-between text-green-700 font-bold">
              <span>Discount ({order.discountPercent || 0}%):</span>
              <span>- Rs {Number(order.discountAmount).toLocaleString()}</span>
            </div>
          )}

          <div className="flex justify-between font-black text-gray-900 pt-1 border-t border-gray-200">
            <span>Total Bill:</span> 
            <span className="font-sans">Rs {Number(order.totalAmount || 0).toLocaleString()}</span>
          </div>

          <div className="flex justify-between font-bold text-gray-600">
            <span>Advance Paid:</span> 
            <span className="font-sans">Rs {Number(order.advancePaid || 0).toLocaleString()}</span>
          </div>

          <div className="flex justify-between text-xs sm:text-base font-black border-t-2 border-black pt-1 text-black">
            <span>Balance Due:</span> 
            <span className="font-sans">Rs {Number(order.balanceAmount || 0).toLocaleString()}</span>
          </div>
        </div>

        {/* ========================================= */}
        {/* OUTSTANDING ACCOUNT DUES                  */}
        {/* ========================================= */}
        {openDues.length > 0 && totalOpenDues > 0 && (
          <div className="border-2 border-red-400 rounded p-2 mb-3 space-y-1.5 print:border-red-400 bg-red-50/60 print:bg-transparent">
            <div className="text-center">
              <span className={`font-black uppercase tracking-widest text-red-700 ${paperSize === '56mm' ? 'text-[8px]' : 'text-[9px] sm:text-[10px]'}`}>
                ─── OUTSTANDING ACCOUNT DUES ───
              </span>
            </div>
            <div className={`font-bold text-gray-700 ${paperSize === '56mm' ? 'text-[8px]' : 'text-[9px] sm:text-[10px]'}`}>
              Previous Pending Dues (Khata):
            </div>
            <div className="space-y-0.5">
              {openDues.map((due, idx) => (
                <div key={due._id || idx} className={`flex justify-between items-center border-b border-red-200 pb-0.5 last:border-0 ${paperSize === '56mm' ? 'text-[7px]' : 'text-[8px] sm:text-[9px]'}`}>
                  <span className="font-semibold text-gray-700">
                    Order #BT-{due.orderNumber} | {due.bookingDate ? new Date(due.bookingDate).toLocaleDateString() : '—'}
                  </span>
                  <span className="font-black text-red-600 ml-1">
                    Rs {Number(due.balanceAmount || 0).toLocaleString()} ← UNPAID
                  </span>
                </div>
              ))}
            </div>
            <div className={`flex justify-between font-black border-t-2 border-red-400 pt-1 text-red-700 ${paperSize === '56mm' ? 'text-[8px]' : 'text-[9px] sm:text-[10px]'}`}>
              <span>Total Outstanding:</span>
              <span>Rs {totalOpenDues.toLocaleString()}</span>
            </div>
            <p className={`font-bold text-amber-800 ${paperSize === '56mm' ? 'text-[7px]' : 'text-[8px] sm:text-[9px]'}`}>
              ⚠️ Note: Yeh dues current order se alag hain. Delivery pe collect hone chahiye.
            </p>
            <p className={`font-bold text-gray-700 ${paperSize === '56mm' ? 'text-[7px]' : 'text-[8px] sm:text-[9px]'}`} dir="rtl">
              ⚠️ گزارش: مندرجہ بالا بقایاجات موجودہ آرڈر کے علاوہ ہیں۔ سوٹ وصولی پر ادائیگی ضروری ہے۔
            </p>
          </div>
        )}

        {/* QR Code Tracking Status */}
        <div className="flex flex-col items-center justify-center my-2.5 py-1.5 border-y border-dashed border-gray-300">
          <img 
            src={`https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(`${window.location.origin}/track/${order.orderNumber}`)}`} 
            alt="Track Order QR" 
            className="w-12 h-12"
          />
          <span className="text-[7px] sm:text-[8px] text-gray-500 font-bold mt-0.5 uppercase tracking-wider">
            Scan to Live Track Order #{displayId}
          </span>
        </div>

        {/* ========================================= */}
        {/* CUSTOMER NOTICE & TRANSPARENCY BANNER     */}
        {/* ========================================= */}
        <div className="my-2 p-2 bg-yellow-50/80 border border-yellow-300 rounded text-center text-black space-y-1 print:border-black print:bg-transparent">
          <p className="font-black text-[9px] sm:text-[10px] text-red-750" dir="rtl">
            ⚠️ ضروری ہدایت: سوٹ صرف یہ اصل بکنگ پرچی دکھانے پر ہی حوالے کیا جائے گا۔
          </p>
          <p className="font-bold text-[8px] sm:text-[9px] text-gray-800" dir="rtl">
            سوٹ وصول کرتے وقت کاؤنٹر پر بقایا ادائیگی کی باقاعدہ 'رسید وصولی سوٹ' (Delivery Slip) لازمی لیں۔
          </p>
          <p className="text-[7px] sm:text-[8px] text-gray-600 font-semibold uppercase tracking-wider">
            Suits strictly delivered only on presenting this slip. Collect receiving receipt upon delivery.
          </p>
        </div>

        {/* ========================================= */}
        {/* FOOTER: PROPRIETOR, CONTACT & TERMS       */}
        {/* ========================================= */}
        <div className="text-center pt-1.5 space-y-1.5">
          <p className="font-black text-[10px] sm:text-xs text-gray-900 tracking-wide">
            Thank you for choosing {shopName}!
          </p>
          <p className="text-[9px] sm:text-[10px] text-gray-700 font-bold" dir="rtl">
            آپ کے اعتماد کا شکریہ۔
          </p>

          <div className="border-t border-gray-200 pt-1.5 text-[7px] sm:text-[8px] text-gray-500 text-left space-y-0.5">
            <p className="font-bold text-gray-700 uppercase">Terms & Conditions:</p>
            <p>1. Please bring this original booking receipt when collecting your stitched clothes.</p>
            <p>2. Delivery will be handed over only upon clearance of remaining balance with official receipt.</p>
            <p>3. Any fitting complaints/alterations must be reported within 7 days of delivery.</p>
            <p>4. Advance payment is non-refundable.</p>
          </div>

          {/* Shop & Proprietor Footer Stamp */}
          <div className="pt-2 border-t-2 border-black text-center space-y-0.5 text-black">
            <p className="font-black text-[9px] sm:text-[11px] uppercase tracking-wider">
              Proprietor: {proprietor}
            </p>
            <p className="font-black text-[9px] sm:text-[10px] font-sans">
              📞 {primaryPhone}{secondaryPhone ? ` | ${secondaryPhone}` : ''}
            </p>
            <p className="text-[7px] sm:text-[8px] text-gray-600">
              {address}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};

export default InvoicePrint;