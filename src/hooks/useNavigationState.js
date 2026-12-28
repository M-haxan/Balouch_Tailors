import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';

// Keeps the open tab or filter in the page address (?tab=orders), so refresh, Back and
// shared links open the same tab. An unknown value falls back to `fallback`.
export const useUrlState = (name, options, fallback) => {
  const [params, setParams] = useSearchParams();
  const raw = params.get(name);
  const value = options.includes(raw) ? raw : fallback;

  const setValue = useCallback((next) => {
    setParams((prev) => {
      const updated = new URLSearchParams(prev);
      if (next === fallback) updated.delete(name);
      else updated.set(name, next);
      return updated;
    }, { replace: true });
  }, [name, fallback, setParams]);

  return [value, setValue];
};

// Back to the previous page, or to `fallback` when this page was opened directly
export const useGoBack = (fallback) => {
  const navigate = useNavigate();
  const { key } = useLocation();
  return () => (key === 'default' ? navigate(fallback) : navigate(-1));
};

// A newly opened page starts at the top
export const useScrollToTop = () => {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    document.getElementById('admin-content')?.scrollTo(0, 0);
    if (type !== 'POP') window.scrollTo(0, 0); // on Back the browser restores the place itself
  }, [pathname, type]);
};
