import { useEffect, useState } from 'react';

// Follows `value` only after the typing stops, so a search asks the server once per word, not per letter
export const useDebouncedValue = (value, delay = 350) => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return value === '' ? '' : settled; // clearing the box works at once
};
