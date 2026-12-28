import { Link, matchPath, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiChevronRight, FiHome } from 'react-icons/fi';

const DETAIL_PAGES = [
  { path: '/admin/customers/:id', parent: 'customers', label: 'Customer Profile' },
  { path: '/admin/orders/create', parent: 'allorders', label: 'New Order' },
  { path: '/admin/orders/edit/:id', parent: 'allorders', label: 'Edit Order' },
  { path: '/admin/print/:id', parent: 'allorders', label: 'Print Invoice' }
];

const PAGES = {
  allorders: 'admin.allOrders', catalogue: 'admin.catalogue', services: 'admin.services', offers: 'admin.services',
  pricing: 'admin.rates', customers: 'admin.customers', contacts: 'admin.contactDiary', workers: 'admin.workers',
  expenses: 'admin.expenses', 'financial-reports': 'admin.reports', payments: 'admin.payments',
  capacity: 'admin.capacity', measurements: 'admin.measurements', settings: 'admin.settings', profile: 'admin.profile'
};

// Dashboard > Customers > Customer Profile
const Breadcrumbs = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const detail = DETAIL_PAGES.find((page) => matchPath(page.path, pathname));
  const page = detail?.parent || pathname.split('/')[2];
  if (!PAGES[page]) return null;

  const linkStyle = 'text-gray-500 hover:text-black hover:underline whitespace-nowrap';
  const currentStyle = 'text-[#0F172A] font-black whitespace-nowrap';
  return (
    <nav aria-label="Breadcrumb" className="no-print mb-3 overflow-x-auto no-scrollbar">
      <ol className="flex items-center gap-1.5 text-xs font-bold">
        <li>
          <Link to="/admin/dashboard" className={`${linkStyle} flex items-center gap-1`}>
            <FiHome className="shrink-0" /> {t('admin.dashboard')}
          </Link>
        </li>
        <li aria-hidden="true"><FiChevronRight className="text-gray-300" /></li>
        <li>
          {detail
            ? <Link to={`/admin/${page}`} className={linkStyle}>{t(PAGES[page])}</Link>
            : <span aria-current="page" className={currentStyle}>{t(PAGES[page])}</span>}
        </li>
        {detail && (
          <>
            <li aria-hidden="true"><FiChevronRight className="text-gray-300" /></li>
            <li><span aria-current="page" className={currentStyle}>{detail.label}</span></li>
          </>
        )}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
