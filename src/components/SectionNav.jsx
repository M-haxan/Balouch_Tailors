import { useEffect, useRef, useState } from 'react';

const scrollParent = (element) => {
  let node = element?.parentElement;
  while (node && node !== document.body) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return document.scrollingElement;
};

// Links to the sections of a long page; the section on the screen is highlighted.
// sections: [{ id, label }], where id is the HTML id of the section.
const SectionNav = ({ sections, className = '' }) => {
  const navRef = useRef(null);
  const clickedAt = useRef(0);
  const [active, setActive] = useState(sections[0]?.id);
  const ids = sections.map((s) => s.id).join('|');

  useEffect(() => {
    const update = () => {
      if (Date.now() - clickedAt.current < 900) return; // the smooth scroll after a click is still running
      const elements = ids.split('|').map((id) => document.getElementById(id)).filter(Boolean);
      if (!elements.length) return;
      const box = scrollParent(elements[0]);
      const line = navRef.current.getBoundingClientRect().bottom + 40;
      const atEnd = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 4;
      const current = atEnd ? elements.at(-1) : elements.findLast((el, i) => {
        const top = el.getBoundingClientRect().top;
        const besidePrevious = i > 0 && Math.abs(top - elements[i - 1].getBoundingClientRect().top) < 4;
        return top <= line && !besidePrevious; // two sections in one row: the first counts
      });
      setActive((current || elements[0]).id);
    };
    document.addEventListener('scroll', update, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', update, { capture: true });
  }, [ids]);

  useEffect(() => {
    const row = navRef.current;
    const button = row.querySelector('[aria-current="true"]');
    if (button && row.scrollWidth > row.clientWidth) {
      row.scrollBy({ left: button.getBoundingClientRect().left - row.getBoundingClientRect().left - 12, behavior: 'smooth' });
    }
  }, [active]);

  const goTo = (id) => {
    const section = document.getElementById(id);
    if (!section) return;
    clickedAt.current = Date.now();
    setActive(id);
    const navCovers = scrollParent(section).contains(navRef.current);
    section.style.scrollMarginTop = `${(navCovers ? navRef.current.offsetHeight : 0) + 12}px`;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      ref={navRef}
      role="navigation"
      aria-label="Page sections"
      className={`no-print flex gap-1.5 overflow-x-auto no-scrollbar bg-white border border-gray-200 rounded p-1.5 ${className}`}
    >
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          aria-current={active === section.id}
          onClick={() => goTo(section.id)}
          className={`flex-1 px-3 py-2 rounded text-xs font-black whitespace-nowrap transition cursor-pointer ${
            active === section.id ? 'bg-[#0F172A] text-[#DFAC43]' : 'text-gray-600 hover:bg-gray-100 hover:text-black'
          }`}
        >
          {section.label}
        </button>
      ))}
    </div>
  );
};

export default SectionNav;
