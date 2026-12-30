import { useState } from 'react';

const RELATIONS = ['Son', 'Brother', 'Other'];

// Relation of a family member. "Other" opens a box to type any relation; left empty it is saved as "Other".
// A saved relation that is not in the list (e.g. Daughter) opens as "Other" with its text.
const RelationSelect = ({ value, onChange, options = RELATIONS, className = '' }) => {
  const [isOther, setIsOther] = useState(value === 'Other' || Boolean(value && !options.includes(value)));
  const [text, setText] = useState(value && !options.includes(value) ? value : '');

  const handleSelect = (e) => {
    const choice = e.target.value;
    setIsOther(choice === 'Other');
    onChange(choice === 'Other' ? text.trim() || 'Other' : choice);
  };

  const handleText = (e) => {
    setText(e.target.value);
    onChange(e.target.value.trim() || 'Other');
  };

  return (
    <>
      <select value={isOther ? 'Other' : value} onChange={handleSelect} className={`theme-select ${className}`}>
        {!value && <option value="">-</option>}
        {options.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      {isOther && (
        <input
          autoFocus={!text}
          maxLength={50}
          value={text}
          onChange={handleText}
          placeholder="Type the relation, e.g. Nephew"
          aria-label="Type the relation, e.g. Nephew"
          className={`${className} mt-2`}
        />
      )}
    </>
  );
};

export default RelationSelect;
