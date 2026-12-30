import { useState } from 'react';
import Pagination from '../components/Pagination';
import { formatPhone } from '../utils/formatters';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGetWorkers, useDeleteWorker } from '../hooks/useWorkers';
import { FiPlus, FiSearch, FiX, FiUser, FiPhone } from 'react-icons/fi';
import { FaMoneyBillWave } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import Preloader from '../components/Preloader';
import WorkerProfileModal from '../components/workers/WorkerProfileModal';
import WorkerFormModal from '../components/workers/WorkerFormModal';
import WorkerAdvanceModal from '../components/workers/WorkerAdvanceModal';
import WorkerLedgerModal from '../components/workers/WorkerLedgerModal';

const AdminWorkers = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const { data: workersResponse, isLoading, isPlaceholderData } = useGetWorkers({
    page: currentPage,
    limit: PAGE_SIZE,
    search: useDebouncedValue(searchTerm)
  }, { placeholderData: (previous) => previous });
  const { mutate: deleteWorker, isPending: isDeleting } = useDeleteWorker();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);

  // State for viewing worker full profile
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileWorker, setProfileWorker] = useState(null);
  const [profileInitialEdit, setProfileInitialEdit] = useState(false);
  
  // State for recording advance money separately
  const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
  const [targetWorker, setTargetWorker] = useState(null);

  // State for worker ledger modal
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
  const [ledgerWorker, setLedgerWorker] = useState(null);

  const workers = Array.isArray(workersResponse) 
    ? workersResponse 
    : (workersResponse?.data || []);

  const pagination = workersResponse?.pagination || {
    totalRecords: workers.length,
    currentPage: 1,
    totalPages: 1,
    pageSize: PAGE_SIZE
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const paginatedWorkers = workers;
  const filteredWorkers = workers;

  const openFormModal = (worker = null) => {
    if (worker) {
      openProfileModal(worker, true);
    } else {
      setEditingWorker(null);
      setIsModalOpen(true);
    }
  };

  const openProfileModal = (worker, editMode = false) => {
    setProfileWorker(worker);
    setProfileInitialEdit(editMode);
    setIsProfileModalOpen(true);
  };

  const openAdvanceModal = (worker) => {
    setTargetWorker(worker);
    setIsAdvanceModalOpen(true);
  };

  const openLedgerModal = (worker) => {
    setLedgerWorker(worker);
    setIsLedgerModalOpen(true);
  };

  const handleDelete = (id) => {
    deleteWorker(id);
  };

  return (
    <div className="bg-white shadow-sm p-6 relative min-h-[80vh]">
      
      {/* HEADER & SEARCH */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center border-b pb-4 mb-6 gap-4">
        <div className="w-full xl:w-auto">
          <h2 className="text-xl sm:text-2xl font-black text-gray-900">{t('workers.title')}</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">{t('workers.subtitle')}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row w-full xl:w-auto gap-2.5">
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder={t('workers.searchWorker')} 
              className="w-full pl-10 pr-8 py-2 border-2 border-gray-100 focus:border-black rounded outline-none transition text-xs sm:text-sm"
              value={searchTerm}
              onChange={handleSearchChange}
            />
            {searchTerm && (
              <button 
                onClick={() => { setSearchTerm(''); setCurrentPage(1); }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black p-0.5 rounded cursor-pointer"
                title={t('common.clear')}
              >
                <FiX className="text-xs" />
              </button>
            )}
          </div>
          <button 
            onClick={() => openFormModal()}
            className="bg-gold text-[#0F172A] hover:bg-[#0F172A] hover:text-gold px-4 py-2 text-xs sm:text-sm font-black rounded transition shadow-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <FiPlus className="text-lg" /> {t('workers.addWorker')}
          </button>
        </div>
      </div>

      {/* WORKERS LIST (TABLE ON MD+, CARDS ON MOBILE) */}
      {isLoading ? (
        <Preloader label={t('common.loading')} />
      ) : filteredWorkers.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 border-2 border-dashed border-gray-200 rounded">
          <p className="text-gray-500 mb-2">{t('workers.noWorkersFound')}</p>
        </div>
      ) : (
        <div className={`space-y-4 transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}>
          
          {/* 1. DESKTOP & TABLET VIEW (TABLE) */}
          <div className="hidden xl:block overflow-x-auto rounded border border-gray-200 shadow-2xs bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0F172A] text-gold text-xs uppercase tracking-wider whitespace-nowrap">
                  <th className="p-3.5 sm:p-4 rounded-tl">{t('workers.workerName')}</th>
                  <th className="p-3.5 sm:p-4">{t('common.phone')}</th>
                  <th className="p-3.5 sm:p-4">{t('workers.specialization')}</th>
                  <th className="p-3.5 sm:p-4">{t('workers.advanceTaken')}</th>
                  <th className="p-3.5 sm:p-4 rounded-tr text-right">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedWorkers.map((worker) => (
                  <tr key={worker._id} className="hover:bg-gray-50/80 transition text-sm font-medium">
                    
                    {/* Karigar Name & Avatar */}
                    <td className="p-3.5 sm:p-4 font-bold text-gray-900">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        {worker.profileImage?.url ? (
                          <img
                            src={worker.profileImage.url} 
                            alt={worker.name} 
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded object-cover border border-gray-200 shadow-xs shrink-0" 
                          />
                        ) : (
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded bg-[#0F172A] text-gold flex items-center justify-center text-xs sm:text-sm font-black uppercase shadow-xs shrink-0">
                            {worker.name ? worker.name[0] : 'W'}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            <span className="font-bold text-gray-900 text-sm">{worker.name}</span>
                            {!worker.isActive ? (
                              <span className="bg-red-100 text-red-700 text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0">
                                Disabled
                              </span>
                            ) : (
                              <span className="bg-green-100 text-green-800 text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0">
                                Active
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="p-3.5 sm:p-4 text-gray-700 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <FiPhone className="text-gray-400 text-xs shrink-0" />
                        <span className="font-mono font-bold text-gray-800 text-xs sm:text-sm">{formatPhone(worker.phone)}</span>
                      </div>
                    </td>

                    {/* Specialization */}
                    <td className="p-3.5 sm:p-4 whitespace-nowrap">
                      <span className="bg-slate-100 text-gray-800 text-xs px-2.5 py-1 rounded border border-gray-200 font-bold uppercase tracking-wider inline-block">
                        {worker.specialization || 'Complete Suit Stitcher'}
                      </span>
                    </td>

                    {/* Advance Taken */}
                    <td className="p-3.5 sm:p-4 text-red-600 font-black whitespace-nowrap text-sm">
                      Rs {(worker.advanceAmount || 0).toLocaleString()}
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 sm:p-4 text-right whitespace-nowrap">
                      <div className="flex justify-end gap-1.5 items-center">
                        {/* View & Edit Profile Button */}
                        <button 
                          onClick={() => openProfileModal(worker, false)} 
                          className="bg-gray-100 hover:bg-[#0F172A] text-gray-800 hover:text-gold font-bold px-2.5 py-1.5 rounded text-xs transition border border-gray-300 flex items-center gap-1 cursor-pointer shadow-xs"
                          title="View Full Profile"
                        >
                          <FiUser className="text-xs shrink-0" /> {t('common.details')}
                        </button>

                        {/* Advance Manage button */}
                        <button 
                          onClick={() => openAdvanceModal(worker)} 
                          className="bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold px-2.5 py-1.5 rounded text-xs transition border border-amber-200 inline-flex items-center gap-1 cursor-pointer"
                          title="Manage Advance Amount"
                        >
                          <FaMoneyBillWave className="shrink-0" /> {t('workers.advanceTaken')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 2. MOBILE VIEW (TABLE-TO-CARD PATTERN) */}
          <div className="xl:hidden grid md:grid-cols-2 gap-3 items-start">
            {paginatedWorkers.map((worker) => (
              <div 
                key={worker._id} 
                className="bg-white rounded border border-gray-200 shadow-2xs p-4 space-y-3 transition hover:border-gray-300"
              >
                {/* Card Header: Avatar, Name & Status */}
                <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {worker.profileImage?.url ? (
                      <img
                        src={worker.profileImage.url} 
                        alt={worker.name} 
                        className="w-11 h-11 rounded object-cover border border-gray-200 shadow-xs shrink-0" 
                      />
                    ) : (
                      <div className="w-11 h-11 rounded bg-[#0F172A] text-gold flex items-center justify-center text-sm font-black uppercase shadow-xs shrink-0">
                        {worker.name ? worker.name[0] : 'W'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="font-black text-gray-900 text-base truncate">{worker.name}</h4>
                      <p className="text-xs text-gray-500 font-mono flex items-center gap-1 mt-0.5">
                        <FiPhone className="text-gray-400 text-[10px]" /> {formatPhone(worker.phone)}
                      </p>
                    </div>
                  </div>

                  {!worker.isActive ? (
                    <span className="bg-red-100 text-red-700 text-[10px] px-2 py-0.5 rounded font-black uppercase shrink-0 border border-red-200">
                      Disabled
                    </span>
                  ) : (
                    <span className="bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-black uppercase shrink-0 border border-green-200">
                      Active
                    </span>
                  )}
                </div>

                {/* Card Info Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50/70 p-2.5 rounded border border-gray-150">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Specialization</span>
                    <span className="font-bold text-gray-800 text-[11px] block truncate mt-0.5">
                      {worker.specialization || 'General Stitcher'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Advance Taken</span>
                    <span className="font-black text-red-600 text-xs block mt-0.5 font-sans">
                      Rs {(worker.advanceAmount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="flex gap-2 pt-1">
                  <button 
                    onClick={() => openProfileModal(worker, false)} 
                    className="flex-1 bg-[#0F172A] hover:bg-gray-800 text-gold font-black py-2 rounded text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <FiUser className="text-xs" /> Profile
                  </button>
                  <button 
                    onClick={() => openAdvanceModal(worker)} 
                    className="flex-1 bg-amber-50 hover:bg-amber-100 text-amber-950 font-bold py-2 rounded text-xs transition border border-amber-200 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <FaMoneyBillWave className="shrink-0" /> Advance
                  </button>
                </div>

              </div>
            ))}
          </div>

          {/* PAGINATION */}
          <Pagination 
            currentPage={currentPage}
            totalItems={filteredWorkers.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* VIEW & EDIT WORKER PROFILE MODAL */}
      {isProfileModalOpen && (
        <WorkerProfileModal
          worker={profileWorker}
          initialEdit={profileInitialEdit}
          closeModal={() => setIsProfileModalOpen(false)}
          openLedgerModal={openLedgerModal}
          openAdvanceModal={openAdvanceModal}
        />
      )}

      {/* ADD/EDIT FORM MODAL */}
      {isModalOpen && (
        <WorkerFormModal 
          worker={editingWorker} 
          closeModal={() => setIsModalOpen(false)} 
        />
      )}

      {/* MANAGE ADVANCE MODAL */}
      {isAdvanceModalOpen && (
        <WorkerAdvanceModal 
          worker={targetWorker}
          closeModal={() => setIsAdvanceModalOpen(false)}
        />
      )}

      {/* LEDGER & SALARY MODAL */}
      {isLedgerModalOpen && (
        <WorkerLedgerModal 
          worker={ledgerWorker}
          closeModal={() => setIsLedgerModalOpen(false)}
        />
      )}

    </div>
  );
};

export default AdminWorkers;
