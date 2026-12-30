import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Admin panel and karigar portal each keep their own login, so both can be open in one browser.
// A tab belongs to one of them; /print is used by both and stays with the tab it was opened from.
const STORAGE_KEYS = { admin: 'admin-ui-state', worker: 'worker-ui-state' };

const findPortal = () => {
  const { pathname } = window.location;
  const portal = pathname.startsWith('/worker') ? 'worker'
    : pathname.startsWith('/admin') ? 'admin'
    : sessionStorage.getItem('bt_portal') || 'admin';
  sessionStorage.setItem('bt_portal', portal);
  return portal;
};
export const PORTAL = findPortal();
export const LOGIN_PATH = PORTAL === 'worker' ? '/worker/login' : '/admin/login';

// Before this, a karigar's login was saved under the admin's name: move it once
try {
  const saved = localStorage.getItem(STORAGE_KEYS.admin);
  if (JSON.parse(saved)?.state?.user?.role === 'worker') {
    localStorage.setItem(STORAGE_KEYS.worker, saved);
    localStorage.removeItem(STORAGE_KEYS.admin);
  }
} catch (error) {
  console.warn('Unable to read the saved login:', error);
}

const clearPersistedAuthState = () => {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('admin-token');
    localStorage.removeItem(STORAGE_KEYS[PORTAL]);
  } catch (error) {
    console.warn('Unable to clear persisted auth state:', error);
  }
};

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      loginSuccess: (userData, token = null) => {
        set({
          user: userData || null,
          token: token || null,
          isAuthenticated: true,
        });
      },
      setToken: (token) => set({ token }),
      logout: () => {
        clearPersistedAuthState();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: STORAGE_KEYS[PORTAL],
    }
  )
);

export default useAuthStore;