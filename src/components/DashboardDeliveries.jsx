import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiAlertCircle, FiArrowRight, FiCheckCircle, FiEye, FiPhone } from 'react-icons/fi';
import Pagination from './Pagination';
import { formatPhone } from '../utils/formatters';

const TABS = [
  { id: 'today', label: 'dashboard.todayDeliveries' },
  { id: 'in3days', label: 'dashboard.in3Days' },
  { id: 'nextWeek', label: 'dashboard.nextWeek' },
  { id: 'overdue', label: 'dashboard.overdue' }, // shown only when something is late
  { id: 'all', label: 'dashboard.allOrders' }
];

const getDeliveryInfo = (dateString) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!dateString) return { key: 'later', label: 'No Date', days: 999 };
  const target = new Date(dateString);
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { key: 'overdue', label: `${Math.abs(diffDays)}d Overdue`, days: diffDays };
  }
  if (diffDays === 0) {
    return { key: 'today', label: 'Today', days: diffDays };
  }
  if (diffDays === 1) {
    return { key: 'in3days', label: 'Tomorrow', days: diffDays };
  }
  if (diffDays <= 3) {
    return { key: 'in3days', label: `In ${diffDays} days`, days: diffDays };
  }
  return { key: 'nextWeek', label: `In ${diffDays} days`, days: diffDays };
};

// Upcoming deliveries of the admin dashboard: tabs, table (desktop) and cards (mobile)
const DashboardDeliveries = ({ orders, counts, pagination, currentPage, onPageChange, deliveryFilter, onFilterChange, isLoadingRows, shopName }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // WhatsApp quick action
  const handleOpenWhatsApp = (customer) => {
    const rawNum = customer?.whatsapp || customer?.phone;
    if (!rawNum) return;
    const cleanPhone = rawNum.toString().replace(/[^0-9]/g, '');
    const finalPhone = cleanPhone.startsWith('0') ? '92' + cleanPhone.slice(1) : cleanPhone.startsWith('92') ? cleanPhone : '92' + cleanPhone;
    const text = `Assalam-o-Alaikum ${customer.name || ''},\nThis is an update regarding your order from *${shopName}*.`;
    window.open(`https://wa.me/${finalPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <section className="bg-white rounded border border-gray-200 shadow-sm overflow-hidden p-4 sm:p-6 space-y-4 sm:space-y-5">
      
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 pb-4">
        <div>
          <h3 className="text-sm sm:text-base font-black text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-gold rounded-sm shrink-0"></span>
            <span>{t('dashboard.deliveryPipeline')}</span>
          </h3>
          <p className="text-xs text-gray-500 font-medium mt-0.5">
            {t('dashboard.subtitle')}
          </p>
        </div>

        <button
          onClick={() => navigate('/admin/allorders')}
          className="text-xs font-black text-gold hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
        >
          {t('dashboard.viewAll')} <FiArrowRight className="rtl:rotate-180" />
        </button>
      </div>

      {/* Segmented Delivery Tabs (Responsive Grid on Small Screens / Flex on Desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap items-center gap-1.5 sm:gap-2 bg-gray-50 p-1.5 sm:p-2 rounded border border-gray-200 w-full">
        
        {TABS.filter((tab) => tab.id !== 'overdue' || counts.overdue > 0).map((tab) => {
          const count = counts[tab.id] || 0;
          const isActive = deliveryFilter === tab.id;
          const look = tab.id === 'overdue'
            ? (isActive ? 'bg-red-700 text-white shadow-sm' : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200')
            : isActive ? 'bg-[#0F172A] text-gold shadow-sm'
            : tab.id === 'today' && count > 0 ? 'bg-amber-100 text-amber-950 hover:bg-amber-200'
            : 'text-gray-600 hover:bg-gray-200 bg-white sm:bg-transparent';
          const badge = tab.id === 'overdue' ? 'bg-red-200 text-red-900'
            : tab.id === 'today' && count > 0 ? 'bg-gold text-[#0F172A]'
            : 'bg-gray-200 text-gray-800';
          return (
            <button
              key={tab.id}
              aria-current={isActive}
              onClick={() => onFilterChange(tab.id)}
              className={`w-full lg:w-auto px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded text-[11px] sm:text-xs font-black transition flex items-center justify-between lg:justify-start gap-1.5 cursor-pointer ${look}`}
            >
              <span className="flex items-center gap-1 whitespace-nowrap">
                {tab.id === 'overdue' && <FiAlertCircle />}
                {t(tab.label)}
              </span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-black ${badge}`}>{count}</span>
            </button>
          );
        })}

      </div>

      {/* Deliveries Display (Table on MD+, Cards on Mobile) */}
      {orders.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded p-6">
          <FiCheckCircle className="text-3xl text-gray-300 mx-auto mb-2" />
          <p className="text-gray-600 text-xs font-bold">
            {isLoadingRows ? 'Loading...' : deliveryFilter === 'today' ? 'No deliveries scheduled for today.' :
             deliveryFilter === 'in3days' ? 'No deliveries scheduled in next 3 days.' :
             deliveryFilter === 'nextWeek' ? 'No deliveries scheduled for next week.' :
             deliveryFilter === 'overdue' ? 'Awesome! No overdue orders.' :
             'No active orders found.'}
          </p>
        </div>
      ) : (
        <div className={`space-y-4 transition-opacity ${isLoadingRows ? 'opacity-50' : ''}`}>
          
          {/* 1. DESKTOP & TABLET VIEW (TABLE) */}
          <div className="hidden xl:block border border-gray-200 rounded overflow-hidden bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-gray-50 text-gray-600 font-black uppercase text-[10px] border-b border-gray-200">
                  <tr>
                    <th className="p-3 w-28">{t('orders.orderNo')}</th>
                    <th className="p-3">{t('orders.customer')}</th>
                    <th className="p-3">{t('orders.deliveryDate')}</th>
                    <th className="p-3 text-center">{t('orders.garments')}</th>
                    <th className="p-3">{t('orders.status')}</th>
                    <th className="p-3 text-right">{t('orders.balance')}</th>
                    <th className="p-3 text-center w-28">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {orders.map((ord) => {
                    const dInfo = getDeliveryInfo(ord.deliveryDate);
                    const isOverdue = dInfo.key === 'overdue';
                    const isToday = dInfo.key === 'today';
                    const isIn3Days = dInfo.key === 'in3days';

                    return (
                      <tr key={ord._id} className="hover:bg-gray-50/80 transition font-medium">
                        
                        {/* Order ID */}
                        <td className="p-3 font-black text-[#0F172A]">
                          #BT-{ord.orderNumber}
                        </td>

                        {/* Customer */}
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div>
                              <span className="font-bold text-gray-900 block">
                                {ord.customer?.name || 'Customer'}
                              </span>
                              <span className="text-[10px] text-gray-500">
                                {formatPhone(ord.customer?.phone)}
                              </span>
                            </div>
                            {ord.customer?.phone && (
                              <button
                                onClick={() => handleOpenWhatsApp(ord.customer)}
                                title="Chat on WhatsApp"
                                className="p-1 text-green-600 hover:text-green-700 bg-green-50 rounded transition cursor-pointer"
                              >
                                <FiPhone className="text-xs" />
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Delivery Due Badge */}
                        <td className="p-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-gray-800">
                              {ord.deliveryDate ? new Date(ord.deliveryDate).toLocaleDateString() : 'N/A'}
                            </span>
                            
                            {/* Colorful relative badge */}
                            <span className={`text-[9px] px-2 py-0.5 rounded font-black uppercase ${
                              isOverdue 
                                ? 'bg-red-100 text-red-800 border border-red-200' 
                                : isToday 
                                ? 'bg-gold text-[#0F172A] font-black shadow-xs' 
                                : isIn3Days 
                                ? 'bg-amber-100 text-amber-900 border border-amber-200' 
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              {dInfo.label}
                            </span>
                          </div>
                        </td>

                        {/* Suits Count */}
                        <td className="p-3 text-center font-bold text-gray-800">
                          {ord.suits?.length || 0}
                        </td>

                        {/* Status */}
                        <td className="p-3 whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${
                            ord.orderStatus === 'In Progress' ? 'bg-amber-50 text-amber-900 border border-amber-200' :
                            ord.orderStatus === 'Pending' ? 'bg-gray-100 text-gray-800 border border-gray-200' :
                            ord.orderStatus === 'Ready' ? 'bg-green-50 text-green-800 border border-green-200' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {ord.orderStatus}
                          </span>
                        </td>

                        {/* Balance Due */}
                        <td className="p-3 text-right font-black font-sans text-gray-900">
                          {ord.balanceAmount > 0 ? (
                            <span className="text-red-700 font-bold">Rs {ord.balanceAmount.toLocaleString()}</span>
                          ) : (
                            <span className="text-green-700 font-bold">Paid</span>
                          )}
                        </td>

                        {/* Action */}
                        <td className="p-3 text-center">
                          <button
                            onClick={() => navigate(`/admin/allorders?viewOrderId=${ord._id}`)}
                            className="bg-[#0F172A] hover:bg-gold text-white hover:text-[#0F172A] font-black px-3 py-1.5 rounded text-[10px] uppercase transition shadow-sm cursor-pointer"
                          >
                            {t('common.view')}
                          </button>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. MOBILE VIEW (TABLE-TO-CARD PATTERN) */}
          <div className="xl:hidden grid md:grid-cols-2 gap-3 items-start">
            {orders.map((ord) => {
              const dInfo = getDeliveryInfo(ord.deliveryDate);
              const isOverdue = dInfo.key === 'overdue';
              const isToday = dInfo.key === 'today';
              const isIn3Days = dInfo.key === 'in3days';

              return (
                <div 
                  key={ord._id} 
                  className="bg-white rounded border border-gray-200 shadow-2xs p-4 space-y-3 transition hover:border-gray-300"
                >
                  {/* Header: Order ID & Status */}
                  <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                    <span className="font-black text-[#0F172A] text-sm uppercase">
                      #BT-{ord.orderNumber}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                      ord.orderStatus === 'In Progress' ? 'bg-amber-50 text-amber-900 border border-amber-200' :
                      ord.orderStatus === 'Pending' ? 'bg-gray-100 text-gray-800 border border-gray-200' :
                      ord.orderStatus === 'Ready' ? 'bg-green-50 text-green-800 border border-green-200' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {ord.orderStatus}
                    </span>
                  </div>

                  {/* Customer & Phone */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 text-sm truncate">{ord.customer?.name || 'Customer'}</p>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">{formatPhone(ord.customer?.phone)}</p>
                    </div>
                    {ord.customer?.phone && (
                      <button
                        onClick={() => handleOpenWhatsApp(ord.customer)}
                        title="Chat on WhatsApp"
                        className="p-2 text-green-600 hover:text-green-700 bg-green-50 rounded transition shrink-0 cursor-pointer"
                      >
                        <FiPhone className="text-sm" />
                      </button>
                    )}
                  </div>

                  {/* Due Date & Financial Details */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50/70 p-2.5 rounded border border-gray-150">
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">{t('orders.deliveryDate')}</span>
                      <div className="flex flex-wrap items-center gap-1 mt-0.5">
                        <span className="font-bold text-gray-800 text-[11px]">
                          {ord.deliveryDate ? new Date(ord.deliveryDate).toLocaleDateString() : 'N/A'}
                        </span>
                        <span className={`text-[8px] px-1 py-0.2 rounded font-black uppercase ${
                          isOverdue ? 'bg-red-100 text-red-800' :
                          isToday ? 'bg-gold text-[#0F172A]' :
                          isIn3Days ? 'bg-amber-100 text-amber-900' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {dInfo.label}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">{t('orders.balance')} ({ord.suits?.length || 0} Suits)</span>
                      <span className="font-black text-xs block mt-0.5 font-sans">
                        {ord.balanceAmount > 0 ? (
                          <span className="text-red-600">Rs {ord.balanceAmount.toLocaleString()}</span>
                        ) : (
                          <span className="text-green-700">Paid</span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Action */}
                  <button
                    onClick={() => navigate(`/admin/allorders?viewOrderId=${ord._id}`)}
                    className="w-full bg-[#0F172A] hover:bg-gold text-white hover:text-[#0F172A] font-black py-2 rounded text-xs uppercase transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FiEye className="text-xs" /> {t('common.view')}
                  </button>

                </div>
              );
            })}
          </div>
          
          <Pagination
            currentPage={currentPage}
            totalItems={pagination.totalRecords || 0}
            pageSize={pagination.pageSize}
            onPageChange={onPageChange}
          />
        </div>
      )}

    </section>
  );
};

export default DashboardDeliveries;
