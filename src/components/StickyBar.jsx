import { useEffect, useRef, useState } from 'react';

// Keeps the tabs of a page visible while it scrolls. When `active` changes, the new tab's
// content is shown from its beginning and the selected button is moved into view.
const StickyBar = ({ active, underHeader = false, className = '', children }) => {
  const anchorRef = useRef(null);
  const barRef = useRef(null);
  const previous = useRef(active);
  const [top, setTop] = useState(0);

  // Pages with their own sticky header: stay below it, whatever its height is
  useEffect(() => {
    const header = underHeader && document.querySelector('header');
    if (!header) return undefined;
    const observer = new ResizeObserver(() => setTop(header.offsetHeight));
    observer.observe(header);
    return () => observer.disconnect();
  }, [underHeader]);

  useEffect(() => {
    const selected = barRef.current?.querySelector('[aria-current="true"]');
    const row = selected?.parentElement;
    if (row && row.scrollWidth > row.clientWidth) {
      const offset = selected.getBoundingClientRect().left - row.getBoundingClientRect().left;
      row.scrollBy({ left: offset - (row.clientWidth - selected.offsetWidth) / 2, behavior: 'smooth' });
    }
    if (previous.current === active) return;
    previous.current = active;
    const isStuck = anchorRef.current.getBoundingClientRect().top < barRef.current.getBoundingClientRect().top - 1;
    if (isStuck) anchorRef.current.scrollIntoView();
  }, [active]);

  return (
    <>
      <div ref={anchorRef} aria-hidden="true" className="!m-0 h-0" style={{ scrollMarginTop: top }} />
      <div ref={barRef} style={{ top }} className={`sticky z-20 ${className}`}>{children}</div>
    </>
  );
};

export default StickyBar;
