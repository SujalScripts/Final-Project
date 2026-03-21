/**
 * TagInput — Multi-value input for lists like allergies, conditions, medications.
 * Press Enter or comma to add a tag. Click × to remove.
 */

import { useState } from 'react';

export default function TagInput({ label, hint, values = [], onChange, color = 'default' }) {
  const [inputVal, setInputVal] = useState('');

  const addTag = (raw) => {
    const val = raw.trim();
    if (val && !values.includes(val)) {
      onChange([...values, val]);
    }
    setInputVal('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputVal);
    } else if (e.key === 'Backspace' && !inputVal && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  };

  const removeTag = (index) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const tagClass = color === 'red' ? 'tag tag--red' : color === 'teal' ? 'tag tag--teal' : 'tag tag--amber';

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <div style={{
        border: '1.5px solid var(--slate-300)',
        borderRadius: 'var(--radius-md)',
        padding: '0.5rem 0.75rem',
        background: 'var(--white)',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.375rem',
        alignItems: 'center',
        transition: 'border-color 150ms',
        cursor: 'text',
      }}
        onClick={(e) => e.currentTarget.querySelector('input')?.focus()}
        onFocus={(e) => e.currentTarget.style.borderColor = 'var(--teal)'}
        onBlur={(e) => e.currentTarget.style.borderColor = 'var(--slate-300)'}
      >
        {values.map((v, i) => (
          <span key={i} className={tagClass} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            {v}
            <button
              type="button"
              onClick={() => removeTag(i)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '0 2px', lineHeight: 1, fontSize: '0.85rem',
                color: 'inherit', opacity: 0.7,
              }}
            >×</button>
          </span>
        ))}
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => inputVal.trim() && addTag(inputVal)}
          placeholder={values.length === 0 ? (hint || 'Type and press Enter…') : ''}
          style={{
            border: 'none', outline: 'none', background: 'transparent',
            fontFamily: 'var(--font-sans)', fontSize: '0.9375rem',
            color: 'var(--slate-900)', minWidth: 120, flex: 1,
            padding: '0.125rem 0',
          }}
        />
      </div>
      <span className="form-hint">Press Enter or comma to add each item</span>
    </div>
  );
}
