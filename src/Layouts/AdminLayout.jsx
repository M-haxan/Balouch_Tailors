import React, { Suspense, useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import AdminNavbar from './AdminNavbar';
import AdminSidebar from './AdminSidebar';
import Breadcrumbs from '../components/Breadcrumbs';
import Preloader from '../components/Preloader';
import useAuthStore from '../Store/authStore';

const AdminLayout = () => {
  // Zustand persistence hydrate hone ka wait karna zaroori hai
  const hasHydrated = useAuthStore.persist.hasHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated && state.user?.role === 'admin');
 // Tablets and small laptops start with the narrow menu, so the tables get the room
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1280);
const [mobileOpen, setMobileOpen] = useState(false);
  if (!hasHydrated) {
    return null; // Ya loading spinner dikhayen agar chahein
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

 

  const handleToggle = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMobileOpen((v) => !v);
    } else {
      setCollapsed((c) => !c);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Top Navbar */}
      <AdminNavbar onToggle={handleToggle} collapsed={collapsed} mobileOpen={mobileOpen} />

      <div className="flex flex-1">
        {/* Left Sidebar */}
        <AdminSidebar collapsed={collapsed && !mobileOpen} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

        {/* Mobile overlay when sidebar is open */}
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-40 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Main Content Area (Jahan forms aur tables aayenge) */}
        <main id="admin-content" className="flex-1 min-w-0 overflow-y-auto h-[calc(100vh-5rem)]">
          {/* padding is on the inside so that sticky bars touch the top edge */}
          <div className="p-3 sm:p-4 md:p-5 print:!p-0">
          <Breadcrumbs />
          {/* Outlet ka matlab hai yahan andar wale routes (pages) render honge */}
          <Suspense fallback={<Preloader size="page" />}>
            <Outlet />
          </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;