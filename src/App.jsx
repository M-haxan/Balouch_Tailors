import { useTranslation } from 'react-i18next';
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import Header from './components/Header';
import Hero from './components/Hero';
import Offers from './components/Offers';
import Catalogue from './components/Catalogue';
import Pricing from './components/Pricing';
import VisitTailor from './components/VisitTailor';
import Footer from './components/Footer';
// import PublicSuitTrack from './pages/PublicSuitTrack';
import Preloader from './components/Preloader';
import WorkerGate from './Layouts/WorkerGate';
import { useScrollToTop } from './hooks/useNavigationState';

// Each page is downloaded when it is first opened, so visitors of the website do not download the admin panel
const AdminLayout = lazy(() => import('./Layouts/AdminLayout'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const WorkerLogin = lazy(() => import('./pages/WorkerLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminCatalogue = lazy(() => import('./pages/AdminCatalogue'));
const AdminPricing = lazy(() => import('./pages/AdminPricing'));
const AdminServices = lazy(() => import('./pages/AdminServices'));
const AdminSettings = lazy(() => import('./pages/AdminSettings'));
const AdminProfile = lazy(() => import('./pages/AdminProfile'));
const AdminCustomers = lazy(() => import('./pages/AdminCustomers'));
const CustomerProfile = lazy(() => import('./pages/CustomerProfile'));
const AdminCapacity = lazy(() => import('./pages/AdminCapacity'));
const AdminContactDiary = lazy(() => import('./pages/AdminContactDiary'));
const AdminMeasurements = lazy(() => import('./pages/AdminMeasurements'));
const CreateOrder = lazy(() => import('./pages/AdminOrder'));
const Allorders = lazy(() => import('./pages/Allorders'));
const InvoicePrint = lazy(() => import('./pages/InvoicePrinnt'));
const AdminWorkers = lazy(() => import('./pages/AdminWorkers'));
const WorkerDashboard = lazy(() => import('./pages/WorkerDashboard'));
const PublicOrderTrack = lazy(() => import('./pages/PublicOrderTrack'));
const AdminExpenses = lazy(() => import('./pages/AdminExpenses'));
const AdminFinancialReports = lazy(() => import('./pages/AdminFinancialReports'));
const AdminPayments = lazy(() => import('./pages/AdminPayments'));

function Home() {
  return (
    <>
      <Hero />
      <Offers />
      <Catalogue />
      <Pricing />
      <VisitTailor />
    </>
  );
}

function App() {
  useTranslation(); // draws every page again when the language changes
  useScrollToTop();
  const location = useLocation();
  // Check if current route should hide public website header and footer
  const hideHeaderAndFooter = 
    location.pathname.startsWith('/admin') || 
    location.pathname.startsWith('/worker') || 
    location.pathname.startsWith('/print') ||
    location.pathname === '/login' ||
    location.pathname === '/admin-register' ||
    location.pathname.startsWith('/reset-password');

  // These pages already end with the map section (address, phone, email), so only the copyright line comes under it
  const endsWithMapSection = ['/', '/contact'].includes(location.pathname.replace(/\/+$/, '') || '/');

  return (
    <>
      {/* 1. Header sirf tab dikhayega jab admin route NAHI hoga */}
      {!hideHeaderAndFooter && <Header />}
      
      <main>
        <Suspense fallback={<Preloader size="page" />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Offers />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<VisitTailor />} />
          
          {/* Public Tracking Routes */}
          <Route path="/track/:orderNumber" element={<PublicOrderTrack />} />
          {/* <Route path="/track/suit/:suitId" element={<PublicSuitTrack />} /> */}

          {/* Admin Login & Authentication */}
          <Route path="/admin/login" element={<Login />} />
          {/* <Route path="/login" element={<Navigate to="/admin/login" replace />} /> */}
          
          {/* Admin Registration Route */}
          <Route path="/admin-register" element={<Register />} />

          {/* Password Reset Confirmation */}
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Worker Login */}
          <Route path="/worker/login" element={<WorkerLogin />} />
          {/* <Route path="/worker-login" element={<Navigate to="/worker/login" replace />} /> */}

          {/* Worker Protected Routes */}
          <Route element={<WorkerGate />}>
            <Route path="/worker/dashboard" element={<WorkerDashboard />} />
            <Route path="/worker/orders/create" element={<CreateOrder />} />
            <Route path="/worker/orders/edit/:id" element={<CreateOrder />} />
            <Route path="/worker/print/:id" element={<InvoicePrint />} />
          </Route>
          <Route path="/print/:id" element={<InvoicePrint />} />

          {/* Admin Protected Routes */}
          <Route element={<AdminLayout />}>
            {/* <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} /> */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/catalogue" element={<AdminCatalogue />} />
            <Route path="/admin/services" element={<AdminServices />} />
            <Route path="/admin/offers" element={<AdminServices />} />
            <Route path="/admin/pricing" element={<AdminPricing />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
            <Route path="/admin/customers" element={<AdminCustomers />} />
            <Route path="/admin/customers/:id" element={<CustomerProfile />} />
            <Route path="/admin/capacity" element={<AdminCapacity />} />
            <Route path="/admin/contacts" element={<AdminContactDiary />} />
            <Route path="/admin/measurements" element={<AdminMeasurements />} />
            <Route path="/admin/workers" element={<AdminWorkers />} />
            <Route path="/admin/expenses" element={<AdminExpenses />} />
            <Route path="/admin/financial-reports" element={<AdminFinancialReports />} />
            <Route path="/admin/payments" element={<AdminPayments />} />
            <Route path="/admin/orders/create" element={<CreateOrder />} />
            <Route path="/admin/orders/edit/:id" element={<CreateOrder />} />
            <Route path="/admin/allorders" element={<Allorders />} />
            <Route path="/admin/print/:id" element={<InvoicePrint />} />
          </Route>
        </Routes>
        </Suspense>
      </main>
       
      {/* 2. Footer sirf tab dikhayega jab admin route NAHI hoga */}
      {!hideHeaderAndFooter && <Footer copyrightOnly={endsWithMapSection} />}
    </>
  );
}

export default App;