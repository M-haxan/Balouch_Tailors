import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { FiCopy, FiSearch } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useGetCustomers } from '../hooks/useCustomers';
import Pagination from '../components/Pagination';
import { formatPhone, getCleanPhoneForWA, isValidWANumber } from '../utils/formatters';
import Preloader from '../components/Preloader';

const PAGE_SIZE = 25;

const AdminContactDiary = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const { data: customers, isLoading, isError } = useGetCustomers({ view: 'contacts' });

  // One contact per family: members are reached through the head
  const contacts = useMemo(() => (customers || [])
    .filter((c) => !c.familyHead)
    .map((c) => {
      // Customers without a separate WhatsApp number are reached on their phone number
      const whatsapp = String(c.whatsapp || '').trim() || c.phone;
      const waNumber = getCleanPhoneForWA(whatsapp);
      return {
        id: c._id,
        name: String(c.name || '').trim(),
        phone: formatPhone(c.phone),
        whatsapp: formatPhone(whatsapp),
        waNumber: isValidWANumber(waNumber) ? waNumber : null
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name)), [customers]);

  const query = search.trim().toLowerCase();
  const digits = query.replace(/\D/g, '');
  const filtered = !query ? contacts : contacts.filter((c) =>
    c.name.toLowerCase().includes(query) ||
    (digits && [c.phone, c.whatsapp].some((n) => n.replace(/\D/g, '').includes(digits))));
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Two customers can share a number, so each number is copied only once
  const numbers = [...new Set(filtered.map((c) => c.waNumber).filter(Boolean))];
  const invalidCount = filtered.filter((c) => !c.waNumber).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(numbers.map((n) => `+${n}`).join('\n'));
      toast.success(t('contacts.copied', { total: numbers.length }));
    } catch {
      toast.error(t('contacts.copyFailed'));
    }
  };

  return (
    <div className="bg-white shadow-sm p-3.5 sm:p-6 min-h-[80vh] rounded">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center border-b pb-4 mb-4 gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900">{t('contacts.title')}</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">{t('contacts.subtitle')}</p>
        </div>
        <div className="flex flex-col sm:flex-row w-full xl:w-auto gap-2.5">
          <div className="relative w-full sm:w-72">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('contacts.search')}
              className="w-full pl-10 pr-3 py-2 border-2 border-gray-100 focus:border-black rounded outline-none text-xs sm:text-sm transition"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <button
            onClick={handleCopy}
            disabled={numbers.length === 0}
            className="bg-gold text-[#0F172A] hover:bg-[#0F172A] hover:text-gold disabled:opacity-50 disabled:pointer-events-none px-4 py-2 text-xs sm:text-sm font-black rounded transition shadow-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <FiCopy /> {t('contacts.copyAll', { total: numbers.length })}
          </button>
        </div>
      </div>

      {invalidCount > 0 && (
        <p className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 rounded p-2.5 text-xs font-semibold">
          {t('contacts.invalidNotice', { total: invalidCount })}
        </p>
      )}

      {isLoading ? (
        <Preloader label={t('common.loading')} />
      ) : isError ? (
        <div className="text-center py-20 text-red-600 font-bold text-sm">{t('contacts.loadFailed')}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-500 font-bold text-sm">{t('customers.noCustomersFound')}</div>
      ) : (
        <>
          <div className="overflow-x-auto border border-gray-200 rounded">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#0F172A] text-gold text-[10px] sm:text-xs uppercase">
                <tr>
                  <th className="p-3">{t('contacts.name')}</th>
                  <th className="p-3 hidden sm:table-cell">{t('contacts.phone')}</th>
                  <th className="p-3">{t('contacts.whatsapp')}</th>
                  <th className="p-3 text-right">{t('contacts.message')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-gray-900">
                      <Link to={`/admin/customers/${c.id}`} className="hover:underline">{c.name}</Link>
                      {/* phones: the number is below the name instead of in its own column */}
                      <a href={`tel:${c.phone}`} dir="ltr" className="sm:hidden block font-semibold text-gray-500 mt-0.5">{c.phone}</a>
                    </td>
                    <td className="p-3 whitespace-nowrap hidden sm:table-cell">
                      <a href={`tel:${c.phone}`} dir="ltr" className="hover:underline">{c.phone}</a>
                    </td>
                    <td className="p-3 whitespace-nowrap" dir="ltr">{c.whatsapp}</td>
                    <td className="p-3 text-right">
                      {c.waNumber ? (
                        <a
                          href={`https://wa.me/${c.waNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t('contacts.whatsapp')}
                          className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white font-bold px-2.5 py-1.5 rounded text-xs"
                        >
                          <FaWhatsapp /> <span className="hidden sm:inline">{t('contacts.whatsapp')}</span>
                        </a>
                      ) : (
                        <span className="text-red-600 font-bold text-xs">{t('contacts.invalid')}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            className="mt-4"
          />
        </>
      )}
    </div>
  );
};

export default AdminContactDiary;
