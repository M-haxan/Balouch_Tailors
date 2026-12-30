import React, { useState } from 'react';
import { useUrlState } from '../hooks/useNavigationState';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetOrdersDashboard } from '../hooks/useOrder';
import { useGetShopSettings } from '../hooks/useShopSettings';
import { FiUsers, FiClock, FiPlus } from 'react-icons/fi';
import { FaMoneyBillWave } from 'react-icons/fa';
import Preloader from '../components/Preloader';
import DashboardDeliveries from '../components/DashboardDeliveries';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [deliveryFilter, setDeliveryFilter] = useUrlState('deliveries', ['today', 'in3days', 'nextWeek', 'overdue', 'all'], 'today');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  
  const { data, isLoading, isPlaceholderData } = useGetOrdersDashboard({
    deliveries: deliveryFilter,
    page: currentPage,
    limit: PAGE_SIZE
  });
  const { data: shopSettings } = useGetShopSettings();
  const shopName = shopSettings?.shopName || 'Balouch Tailors';

  if (isLoading) {
    return (
      <Preloader size="page" />
    );
  }

  const { totalOrders = 0, suits = {}, deliveryCounts = {}, orders = [], pagination = {} } = data || {};

  // Delivering the last order of a page empties it: go back to a page that exists
  if (data && !isPlaceholderData && currentPage > pagination.totalPages) setCurrentPage(pagination.totalPages);

  const handleDeliveryFilterChange = (filterKey) => {
    setDeliveryFilter(filterKey);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 font-sans">
      
      {/* 1. EXECUTIVE WELCOME BANNER & QUICK ACTIONS */}
      <section className="bg-[#0F172A] text-white rounded p-4 sm:p-6 md:p-8 border border-gray-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5 sm:gap-6">
          <div className="w-full xl:w-auto">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded bg-gold animate-pulse"></span>
              <span className="text-[11px] sm:text-xs text-gray-400 font-medium">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
              {shopName}
            </h1>
            <p className="text-xs md:text-sm text-gray-400 mt-1 max-w-xl font-medium leading-relaxed">
              {t('dashboard.subtitle')}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 w-full xl:w-auto shrink-0">
            <button
              onClick={() => navigate('/admin/customers')}
              className="min-h-[40px] sm:min-h-[44px] py-2 bg-gold hover:bg-white text-[#0F172A] font-black px-2 sm:px-3 rounded text-[11px] sm:text-xs transition shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FiPlus className="text-xs sm:text-sm shrink-0" /> 
              <span>{t('dashboard.bookNewOrder')}</span>
            </button>
            <button
              onClick={() => navigate('/admin/allorders?status=PendingQC')}
              className={`min-h-[40px] sm:min-h-[44px] py-2 px-2 sm:px-3 rounded text-[11px] sm:text-xs font-black transition border flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                suits.inspection > 0 
                  ? 'bg-gold text-[#0F172A] border-gold shadow-md animate-pulse' 
                  : 'bg-[#1E293B] hover:bg-gray-800 text-white border-gray-700'
              }`}
            >
              <FiClock className="text-xs shrink-0" /> 
              <span>{t('orders.qcInspection')} ({suits.inspection || 0})</span>
            </button>
            <button
              onClick={() => navigate('/admin/financial-reports')}
              className="min-h-[40px] sm:min-h-[44px] py-2 bg-[#1E293B] hover:bg-gray-800 text-gray-200 hover:text-white font-bold px-2 sm:px-3 rounded text-[11px] sm:text-xs transition border border-gray-700 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FaMoneyBillWave className="text-xs shrink-0" /> 
              <span>{t('admin.reports')}</span>
            </button>
            <button
              onClick={() => navigate('/admin/customers')}
              className="min-h-[40px] sm:min-h-[44px] py-2 bg-[#1E293B] hover:bg-gray-800 text-gray-200 hover:text-white font-bold px-2 sm:px-3 rounded text-[11px] sm:text-xs transition border border-gray-700 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FiUsers className="text-xs shrink-0" /> 
              <span>{t('admin.customers')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. SUITS WORKFLOW & STAGE BREAKDOWN (6 STAGE CARDS) */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-1 gap-1 sm:gap-2">
          <h2 className="text-xs sm:text-sm font-black uppercase text-gray-800 tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-gold rounded shrink-0"></span>
            <span>{t('dashboard.overview')}</span>
          </h2>
          <span className="text-[11px] sm:text-xs text-gray-500 font-bold">Total {suits.total || 0} Suits ({deliveryCounts.all || 0} {t('dashboard.activeOrders')})</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-3">
          
          {/* Stage 1: Booked Total */}
          <div className="bg-white p-3 sm:p-4 rounded border border-gray-200 text-center space-y-1 hover:border-gray-300 transition shadow-2xs">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block truncate">{t('orders.garments')}</span>
            <p className="text-xl sm:text-2xl font-black text-[#0F172A]">{suits.total || 0}</p>
            <span className="text-[10px] text-gray-500 font-semibold block truncate">{totalOrders} {t('admin.allOrders')}</span>
          </div>

          {/* Stage 2: Cutting */}
          <div className="bg-white p-3 sm:p-4 rounded border border-gray-200 text-center space-y-1 bg-slate-50/50 hover:border-gray-300 transition shadow-2xs">
            <span className="text-[10px] font-black text-gray-600 uppercase tracking-wider block truncate">{t('dashboard.cuttingPending')}</span>
            <p className="text-xl sm:text-2xl font-black text-gray-900">{suits.cuttingPending || 0}</p>
            <span className="text-[10px] text-gray-500 font-semibold block truncate">{t('orders.cutting')}</span>
          </div>

          {/* Stage 3: In Stitching */}
          <div className="bg-white p-3 sm:p-4 rounded border border-gray-200 text-center space-y-1 bg-slate-50/50 hover:border-gray-300 transition shadow-2xs">
            <span className="text-[10px] font-black text-gray-600 uppercase tracking-wider block truncate">{t('dashboard.stitchingActive')}</span>
            <p className="text-xl sm:text-2xl font-black text-gray-900">{suits.stitching || 0}</p>
            <span className="text-[10px] text-gray-500 font-semibold block truncate">{t('admin.workers')}</span>
          </div>

          {/* Stage 4: In QC Inspection */}
          <div className={`p-3 sm:p-4 rounded border text-center space-y-1 transition shadow-2xs ${
            suits.inspection > 0 
              ? 'bg-amber-50 border-gold text-amber-950 shadow-sm' 
              : 'bg-white border-gray-200 text-gray-700'
          }`}>
            <span className="text-[10px] font-black uppercase tracking-wider block text-gray-600 truncate">{t('orders.qcInspection')}</span>
            <p className={`text-xl sm:text-2xl font-black ${suits.inspection > 0 ? 'text-gold' : 'text-gray-900'}`}>
              {suits.inspection || 0}
            </p>
            <span className="text-[10px] font-bold text-gray-500 block truncate">{t('workers.qcStatus')}</span>
          </div>

          {/* Stage 5: Rework / Alteration */}
          <div className={`p-3 sm:p-4 rounded border text-center space-y-1 transition shadow-2xs ${
            suits.rework > 0 
              ? 'bg-red-50 border-red-300 text-red-900' 
              : 'bg-white border-gray-200 text-gray-600'
          }`}>
            <span className="text-[10px] font-black uppercase tracking-wider block text-gray-500 truncate">{t('orders.rework')}</span>
            <p className={`text-xl sm:text-2xl font-black ${suits.rework > 0 ? 'text-red-600' : 'text-gray-800'}`}>
              {suits.rework || 0}
            </p>
            <span className="text-[10px] font-bold text-gray-400 block truncate">{t('orders.rework')}</span>
          </div>

          {/* Stage 6: Stitched & Ready */}
          <div className="bg-white p-3 sm:p-4 rounded border border-gold/40 text-center space-y-1 bg-amber-50/20 hover:border-gold transition shadow-2xs">
            <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider block truncate">{t('dashboard.readyForDelivery')}</span>
            <p className="text-xl sm:text-2xl font-black text-gold">{suits.ready || 0}</p>
            <span className="text-[10px] text-gray-500 font-semibold block truncate">{t('orders.ready')}</span>
          </div>

        </div>
      </section>

      {/* 3. UPCOMING DELIVERIES */}
      <DashboardDeliveries
        orders={orders}
        counts={deliveryCounts}
        pagination={pagination}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        deliveryFilter={deliveryFilter}
        onFilterChange={handleDeliveryFilterChange}
        isLoadingRows={isPlaceholderData}
        shopName={shopName}
      />

    </div>
  );
};

export default AdminDashboard;
