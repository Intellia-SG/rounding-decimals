// src/components/NumberPad.jsx
// Adapted NumberPad with decimal-point key + full physical keyboard support.
import React, { useEffect } from 'react';
import { sounds } from '../utils/audio.js';

export default function NumberPad({ value, onChange, onSubmit, maxLength = 7, disabled = false }) {
  const handleKey = (key) => {
    if (disabled) return;
    sounds.click();
    if (key === '⌫') {
      onChange(value.slice(0, -1));
    } else if (key === '✓') {
      if (value) onSubmit();
    } else if (key === '.') {
      if (!value.includes('.') && value.length < maxLength) {
        onChange(value === '' ? '0.' : value + '.');
      }
    } else {
      if (value.length < maxLength) onChange(value + key);
    }
  };

  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleKey(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        handleKey('.');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('⌫');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('✓');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫', '✓'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%', maxWidth: 260 }}>
      <div className="num-display">{value || '?'}</div>
      <div className="number-pad with-decimal">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            disabled={disabled}
            className={`num-key${k === '⌫' ? ' del' : ''}${k === '✓' ? ' submit submit-full' : ''}`}
            onClick={() => handleKey(k)}
            aria-label={k === '⌫' ? 'delete' : k === '✓' ? 'submit' : k === '.' ? 'decimal point' : k}
          >
            {k === '✓' ? 'Check Answer ✓' : k}
          </button>
        ))}
      </div>
    </div>
  );
}
