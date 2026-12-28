import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetFinancialSummary } from '../hooks/useWorkers';
import { 
  FiTrendingUp, 
  FiScissors, 
  FiCreditCard, 
  FiUsers, 
  FiArrowRight, 
  FiCalendar,
  FiFilter,
  FiChevronLeft,
  FiChevronRight,
  FiRotateCcw,
  FiClock
} from 'react-icons/fi';
import { FaMoneyBillWave } from 'react-icons/fa';
import Preloader from '../components/Preloader';
import SectionNav from '../components/SectionNav';

const SECTIONS = [
  { id: 'report-period', label: 'Report Period' },
  { id: 'report-profit', label: 'Sales & Profit' },
  { id: 'report-cash', label: 'Cash Flow & Debts' },
  { id: 'report-orders', label: 'Active Orders' }
];

const toKarachiDateStr = (d = new Date()) => {
  const k = new Date(d.getTime() + 5 * 60 * 60 * 1000);
  return `${k.getUTCFullYear()}-${String(k.getUTCMonth() + 1).padStart(2, '0')}-${String(k.getUTCDate()).padStart(2, '0')}`;
};

const AdminFinancialReports = () => {
  const navigate = useNavigate();

  // Current date baselines (Asia/Karachi UTC+5)
  const now = new Date();
  const todayKarachiStr = toKarachiDateStr(now);
  const [currentYear, currentMonth] = todayKarachiStr.split('-').map(Number);
  const currentMonthStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;

  // Filter state (Default: month wise)
  const [filterType, setFilterType] = useState('month'); // 'month' | 'year' | 'custom' | 'all'
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [customStartDate, setCustomStartDate] = useState(() => `${currentMonthStr}-01`);
  const [customEndDate, setCustomEndDate] = useState(() => toKarachiDateStr(new Date()));

  // Calculate startDate, endDate, and friendly label
  const { startDate, endDate, periodLabel } = useMemo(() => {
    if (filterType === 'today') {
      const todayStr = toKarachiDateStr(new Date());
      const [ty, tm, td] = todayStr.split('-').map(Number);
      const todayFormatted = new Date(ty, tm - 1, td).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
      return {
        startDate: todayStr,
        endDate: todayStr,
        periodLabel: `Today (${todayFormatted})`
      };
    } else if (filterType === 'month') {
      if (!selectedMonth) return { startDate: '', endDate: '', periodLabel: 'All Months' };
      const [y, m] = selectedMonth.split('-').map(Number);
      const lastDay = new Date(y, m, 0).getDate();
      const start = `${selectedMonth}-01`;
      const end = `${selectedMonth}-${String(lastDay).padStart(2, '0')}`;
      const monthObj = new Date(y, m - 1, 1);
      const monthName = monthObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return {
        startDate: start,
        endDate: end,
        periodLabel: `${monthName} (01 ${monthObj.toLocaleDateString('en-US', { month: 'short' })} – ${lastDay} ${monthObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })})`
      };
    } else if (filterType === 'year') {
      const start = `${selectedYear}-01-01`;
      const end = `${selectedYear}-12-31`;
      return {
        startDate: start,
        endDate: end,
        periodLabel: `Full Year ${selectedYear} (01 Jan ${selectedYear} – 31 Dec ${selectedYear})`
      };
    } else if (filterType === 'custom') {
      const label = (customStartDate && customEndDate)
        ? `${customStartDate} to ${customEndDate}`
        : customStartDate
          ? `From ${customStartDate}`
          : customEndDate
            ? `Until ${customEndDate}`
            : 'Custom Date Range';
      return {
        startDate: customStartDate,
        endDate: customEndDate,
        periodLabel: label
      };
    } else {
      return {
        startDate: '',
        endDate: '',
        periodLabel: 'All Time (Lifetime Summary)'
      };
    }
  }, [filterType, selectedMonth, selectedYear, customStartDate, customEndDate]);

  // Query parameters for financial summary API
  const queryParams = useMemo(() => {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return params;
  }, [startDate, endDate]);

  const { data: financialData = {}, isLoading: loadingFinancial, isFetching } = useGetFinancialSummary(queryParams);

  // Month navigation helpers
  const handlePrevMonth = () => {
    if (!selectedMonth) return;
    const [y, m] = selectedMonth.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    const newMonthStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(newMonthStr);
  };

  const handleNextMonth = () => {
    if (!selectedMonth) return;
    const [y, m] = selectedMonth.split('-').map(Number);
    const nextDate = new Date(y, m, 1);
    const newMonthStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(newMonthStr);
  };

  const handleResetToCurrentMonth = () => {
    setFilterType('month');
    setSelectedMonth(currentMonthStr);
  };

  if (loadingFinancial && !financialData.totalRevenue) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Preloader />
      </div>
    );
  }

  const {
    totalRevenue = 0,
    totalAdvanceReceived = 0,
    totalBalanceReceivable = 0,
    totalKharcha = 0,
    totalShopExpenses = 0,
    ordersCount = 0,
    activePipeline = {},
    workerExpenses = {},
    supplierExpenses = {},
    netShopBusinessProfit = 0
  } = financialData;

  // Available year options (e.g. current year - 3 to current year + 1)
  const availableYears = [currentYear + 1, currentYear, currentYear - 1, currentYear - 2];

  return (
    <div className="space-y-6 pb-12 font-sans">
      
      {/* 1. EXECUTIVE FINANCIAL HEADER */}
      <section className="bg-[#0F172A] text-white rounded p-4 sm:p-6 md:p-8 border border-gray-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5 sm:gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded bg-[#DFAC43] animate-pulse"></span>
              <span className="text-xs text-gray-400 font-medium">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl md:text-3xl font-black text-white tracking-tight flex items-start sm:items-center gap-2 sm:gap-2.5 leading-snug sm:leading-tight">
              <FaMoneyBillWave className="text-[#DFAC43] shrink-0 text-lg sm:text-2xl mt-0.5 sm:mt-0" /> 
              <span>Financial Reports & Accounting</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-xl font-medium leading-relaxed">
              Live automated financial matrix, net business profit, cash flow collections, receivables, and Karigar & material liabilities.
            </p>
          </div>

          {/* Equal Width Responsive Buttons on Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 w-full xl:w-auto shrink-0">
            <button
              onClick={() => navigate('/admin/expenses')}
              className="w-full sm:w-auto bg-[#DFAC43] hover:bg-white text-[#0F172A] font-black px-4 py-2.5 rounded text-xs sm:text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <FiCreditCard className="text-sm shrink-0" /> 
              <span>Manage Shop Expenses</span>
            </button>
            <button
              onClick={() => navigate('/admin/workers')}
              className="w-full sm:w-auto bg-[#1E293B] hover:bg-gray-800 text-white font-bold px-4 py-2.5 rounded text-xs sm:text-sm transition border border-gray-700 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <FiUsers className="text-sm shrink-0 text-[#DFAC43]" /> 
              <span>Karigar Wages</span>
            </button>
          </div>
        </div>
      </section>

      <SectionNav sections={SECTIONS} className="sticky top-0 z-20 shadow-sm" />

      {/* 2. DATE FILTER CONTROL BAR (DEFAULT: MONTH WISE, YEARLY, CUSTOM, ALL TIME) */}
      <section id="report-period" className="bg-white rounded border border-gray-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-amber-50 text-[#DFAC43] flex items-center justify-center font-bold">
              <FiFilter className="text-base" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-gray-900 tracking-tight flex items-center gap-2">
                Report Period & Date Filter
                {isFetching && (
                  <span className="text-[10px] text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded animate-pulse border border-amber-200">
                    Updating...
                  </span>
                )}
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                Showing data for: <strong className="text-gray-900 font-bold">{periodLabel}</strong>
              </p>
            </div>
          </div>

          {/* Preset Mode Tabs */}
          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded w-full md:w-auto overflow-x-auto">
            <button
              type="button"
              onClick={() => setFilterType('today')}
              className={`px-3 py-1.5 rounded text-xs font-black transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'today'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-gray-600 hover:text-black hover:bg-gray-200'
              }`}
            >
              <FiClock className="text-xs" />
              <span>Today (آج)</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterType('month')}
              className={`px-3 py-1.5 rounded text-xs font-black transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'month'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-gray-600 hover:text-black hover:bg-gray-200'
              }`}
            >
              <FiCalendar className="text-xs" />
              <span>Month Wise (Default)</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterType('year')}
              className={`px-3 py-1.5 rounded text-xs font-black transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'year'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-gray-600 hover:text-black hover:bg-gray-200'
              }`}
            >
              <span>Yearly</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterType('custom')}
              className={`px-3 py-1.5 rounded text-xs font-black transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'custom'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-gray-600 hover:text-black hover:bg-gray-200'
              }`}
            >
              <span>Custom Date</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded text-xs font-black transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'all'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-gray-600 hover:text-black hover:bg-gray-200'
              }`}
            >
              <span>All Time</span>
            </button>
          </div>
        </div>

        {/* Dynamic Contextual Controls per Filter Type */}
        <div className="pt-1">
          {filterType === 'today' && (
            <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
              <span>Showing all orders booked, cash collections & expenses for <strong>{periodLabel}</strong></span>
              <button
                type="button"
                onClick={handleResetToCurrentMonth}
                className="text-xs text-[#DFAC43] hover:text-amber-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                <FiRotateCcw className="text-xs" />
                <span>Switch to Month Wise</span>
              </button>
            </div>
          )}

          {filterType === 'month' && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  title="Previous Month"
                  className="p-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 transition cursor-pointer border border-gray-200"
                >
                  <FiChevronLeft className="text-sm" />
                </button>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-gray-50 border border-gray-300 rounded px-3 py-1.5 text-xs sm:text-sm font-bold text-gray-900 focus:outline-none focus:border-[#DFAC43] focus:ring-1 focus:ring-[#DFAC43]"
                />
                <button
                  type="button"
                  onClick={handleNextMonth}
                  title="Next Month"
                  className="p-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 transition cursor-pointer border border-gray-200"
                >
                  <FiChevronRight className="text-sm" />
                </button>
              </div>

              {selectedMonth !== currentMonthStr && (
                <button
                  type="button"
                  onClick={handleResetToCurrentMonth}
                  className="text-xs text-[#DFAC43] hover:text-amber-600 font-bold flex items-center gap-1 px-2.5 py-1.5 rounded border border-amber-300 bg-amber-50 cursor-pointer transition"
                >
                  <FiRotateCcw className="text-xs" />
                  <span>Back to Current Month</span>
                </button>
              )}

              <span className="text-xs text-gray-500 font-medium ml-auto">
                Showing all orders booked, wages & shop expenses for the month of <strong>{periodLabel}</strong>
              </span>
            </div>
          )}

          {filterType === 'year' && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <span>Select Year:</span>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="bg-gray-50 border border-gray-300 rounded px-3 py-1.5 text-xs sm:text-sm font-black text-gray-900 focus:outline-none focus:border-[#DFAC43] cursor-pointer"
                >
                  {availableYears.map(yr => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
              </label>

              <span className="text-xs text-gray-500 font-medium ml-auto">
                Full year report: <strong>01 Jan {selectedYear} – 31 Dec {selectedYear}</strong>
              </span>
            </div>
          )}

          {filterType === 'custom' && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-600">From:</span>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="bg-gray-50 border border-gray-300 rounded px-3 py-1.5 text-xs sm:text-sm font-bold text-gray-900 focus:outline-none focus:border-[#DFAC43]"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-600">To:</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="bg-gray-50 border border-gray-300 rounded px-3 py-1.5 text-xs sm:text-sm font-bold text-gray-900 focus:outline-none focus:border-[#DFAC43]"
                />
              </div>

              <span className="text-xs text-gray-500 font-medium ml-auto">
                Custom reporting period selected
              </span>
            </div>
          )}

          {filterType === 'all' && (
            <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
              <span>Displaying complete all-time historical accounting matrix without date boundaries.</span>
              <button
                type="button"
                onClick={handleResetToCurrentMonth}
                className="text-xs text-[#DFAC43] hover:text-amber-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                <FiRotateCcw className="text-xs" />
                <span>Switch back to Current Month</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. PRIMARY 3-METRIC FINANCIAL ROW */}
      <section id="report-profit" className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xs sm:text-sm font-black uppercase text-gray-800 tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-[#DFAC43] rounded-sm"></span>
            Primary Financial Matrix
          </h2>
          <span className="text-[11px] sm:text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded font-bold">
            {periodLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          
          {/* 1. Total Kaam (Sales / Revenue) */}
          <div className="bg-white p-4 sm:p-5 rounded border border-gray-200 shadow-sm space-y-3 hover:border-[#DFAC43]/40 transition">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total Work / Sales</span>
              <span className="p-2 bg-amber-50 text-[#DFAC43] rounded text-sm shrink-0"><FiCreditCard /></span>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-[#0F172A] font-sans">Rs {totalRevenue.toLocaleString()}</p>
              <p className="text-[11px] font-bold text-gray-500 mt-2 pt-2 border-t border-gray-100">
                Sum of delivered order bills ({ordersCount} orders delivered in this period)
              </p>
            </div>
          </div>

          {/* 2. Total Kharcha */}
          <div className="bg-white p-4 sm:p-5 rounded border border-gray-200 shadow-sm space-y-3 hover:border-gray-400 transition">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total Expenses</span>
              <span className="p-2 bg-gray-100 text-gray-700 rounded text-sm shrink-0"><FiScissors /></span>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-gray-900 font-sans">
                Rs {((workerExpenses.totalWorkerWagesIncurred || 0) + (totalShopExpenses || 0)).toLocaleString()}
              </p>
              <div className="flex justify-between text-[11px] font-bold text-gray-500 mt-2 pt-2 border-t border-gray-100">
                <span>Karigar: Rs {(workerExpenses.totalWorkerWagesIncurred || 0).toLocaleString()}</span>
                <span>Shop Exp: Rs {(totalShopExpenses || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* 3. Pure Net Business Profit */}
          <div className="bg-[#0F172A] text-white p-4 sm:p-5 rounded border border-gray-800 shadow-sm space-y-3 hover:border-[#DFAC43]/40 transition relative overflow-hidden sm:col-span-2 lg:col-span-1">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-wider">Net Business Profit</span>
              <span className="p-2 bg-[#DFAC43]/10 text-[#DFAC43] border border-[#DFAC43]/20 rounded text-sm shrink-0"><FiTrendingUp /></span>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-[#DFAC43] font-sans">
                Rs {netShopBusinessProfit.toLocaleString()}
              </p>
              <p className="text-[10px] text-gray-400 font-medium mt-2 pt-2 border-t border-gray-800">
                Total Sales minus Total Shop & Labor Expenses in this period
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 4. CASH FLOW & BALANCE RECEIVABLE / PAYABLE MATRIX */}
      <section id="report-cash" className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xs sm:text-sm font-black uppercase text-gray-800 tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-[#DFAC43] rounded-sm"></span>
            Cash Flow & Debts Breakdown
          </h2>
          <span className="text-[11px] text-gray-400 font-medium">Period: {periodLabel}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          
          {/* 4. Total Advance / Cash Collected */}
          <div className="bg-white p-4 rounded border border-gray-200 shadow-sm space-y-2 hover:border-gray-300 transition">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total Receiving</span>
              <span className="text-xs text-green-600 font-black">Cash In-Hand</span>
            </div>
            <p className="text-xl font-black text-gray-900 font-sans">Rs {totalAdvanceReceived.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400 font-medium">Customer advances & settlements in this period</p>
          </div>

          {/* 5. Customer Balance Receivable (Udhar) */}
          <div className="bg-white p-4 rounded border border-gray-200 shadow-sm space-y-2 hover:border-amber-300 transition">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-amber-900 uppercase tracking-wider">Amount Receivable</span>
              <span className="text-[10px] bg-amber-50 text-amber-900 px-1.5 py-0.5 rounded font-black border border-amber-200">Customer Credits</span>
            </div>
            <p className="text-xl font-black text-[#DFAC43] font-sans">Rs {totalBalanceReceivable.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400 font-medium">Live customer khata dues (delivered orders + legacy opening dues)</p>
          </div>

          {/* 6. Karigar Wages Payable */}
          <div className="bg-white p-4 rounded border border-gray-200 shadow-sm space-y-2 hover:border-gray-300 transition">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-wider">Amount Payable</span>
              <span className="text-[10px] bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded font-black">Karigar Wages</span>
            </div>
            <p className="text-xl font-black text-gray-900 font-sans">Rs {(workerExpenses.totalWorkerNetPayable || 0).toLocaleString()}</p>
            <p className="text-[10px] text-gray-400 font-medium">Live unpaid wages after deducting advances</p>
            {workerExpenses.totalWorkerAdvanceOutstanding > 0 && (
              <p className="text-[10px] text-red-600 font-bold">
                Karigars owe shop (extra advance): Rs {workerExpenses.totalWorkerAdvanceOutstanding.toLocaleString()}
              </p>
            )}
          </div>

          {/* 7. Material Supplier Payable */}
          <div className="bg-white p-4 rounded border border-[#DFAC43]/30 shadow-sm space-y-2 hover:border-[#DFAC43] transition bg-gradient-to-br from-white to-amber-50/20">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-amber-900 uppercase tracking-wider">Amount Payable</span>
              <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-black border border-amber-300">Material</span>
            </div>
            <p className="text-xl font-black text-[#DFAC43] font-sans">
              Rs {(supplierExpenses.totalSupplierPayable || 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-gray-500 font-medium">Bukram, Kaj, Button & Thread supplier dues</p>
          </div>

        </div>
      </section>

      {/* 4b. ACTIVE ORDERS PIPELINE (UNDELIVERED - INFORMATIONAL) */}
      <section id="report-orders" className="bg-slate-50 border border-slate-200 rounded p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 border-b border-slate-200 pb-2.5">
          <h2 className="text-xs sm:text-sm font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-[#0F172A] rounded-sm"></span>
            Active Orders Pipeline (Undelivered)
          </h2>
          <span className="text-[11px] text-slate-500 font-semibold">
            Excluded from Sales & Customer Receivables until delivered
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white p-3 rounded border border-slate-200">
            <span className="text-[10px] font-black text-gray-400 uppercase block">Active Orders</span>
            <p className="text-lg font-black text-gray-900 mt-0.5">{activePipeline.ordersCount || 0}</p>
          </div>
          <div className="bg-white p-3 rounded border border-slate-200">
            <span className="text-[10px] font-black text-gray-400 uppercase block">Total Bill Value</span>
            <p className="text-lg font-black text-gray-900 font-sans mt-0.5">Rs {(activePipeline.totalValue || 0).toLocaleString()}</p>
          </div>
          <div className="bg-white p-3 rounded border border-slate-200">
            <span className="text-[10px] font-black text-gray-400 uppercase block">Advance Received</span>
            <p className="text-lg font-black text-emerald-700 font-sans mt-0.5">Rs {(activePipeline.advancePaid || 0).toLocaleString()}</p>
          </div>
          <div className="bg-white p-3 rounded border border-slate-200">
            <span className="text-[10px] font-black text-gray-400 uppercase block">Pending at Delivery</span>
            <p className="text-lg font-black text-amber-700 font-sans mt-0.5">Rs {(activePipeline.remainingBalance || 0).toLocaleString()}</p>
          </div>
        </div>
      </section>

      {/* 5. QUICK ACCESS LINKS */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        <div 
          onClick={() => navigate('/admin/expenses')}
          className="bg-white p-4 sm:p-5 rounded border border-gray-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-[#DFAC43] transition group"
        >
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded bg-amber-50 text-[#DFAC43] flex items-center justify-center text-xl font-black group-hover:scale-105 transition shrink-0">
              <FiCreditCard />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Daily Expenses Ledger</p>
              <h3 className="text-base sm:text-lg font-black text-gray-900 mt-0.5">Shop Expenses & Material Bills</h3>
              <p className="text-[11px] text-gray-400 font-semibold">Record rent, bills, supplies & kharcha</p>
            </div>
          </div>
          <FiArrowRight className="text-gray-400 group-hover:text-black group-hover:translate-x-1 transition shrink-0 ml-2" />
        </div>

        <div 
          onClick={() => navigate('/admin/workers')}
          className="bg-white p-4 sm:p-5 rounded border border-gray-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-[#0F172A] transition group"
        >
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded bg-gray-100 text-gray-800 flex items-center justify-center text-xl font-black group-hover:scale-105 transition shrink-0">
              <FiUsers />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Worker Payouts & Advances</p>
              <h3 className="text-base sm:text-lg font-black text-gray-900 mt-0.5">Karigar Khata & Wage Settlements</h3>
              <p className="text-[11px] text-gray-400 font-semibold">Manage per-suit rates, payments & advances</p>
            </div>
          </div>
          <FiArrowRight className="text-gray-400 group-hover:text-black group-hover:translate-x-1 transition shrink-0 ml-2" />
        </div>
      </section>

    </div>
  );
};

export default AdminFinancialReports;
