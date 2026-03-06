import React, { useRef, useState } from 'react';

const PinInput = ({ length = 5, value = '', onChange, label = 'Enter PIN', autoFocus = false }) => {
  const inputs = useRef([]);
  const pins = value.split('').concat(Array(length).fill('')).slice(0, length);

  const handleChange = (e, idx) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1);
    const newPins = [...pins];
    newPins[idx] = val;
    onChange(newPins.join(''));
    if (val && idx < length - 1) {
      inputs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !pins[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
      const newPins = [...pins];
      newPins[idx - 1] = '';
      onChange(newPins.join(''));
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (pasted) {
      onChange(pasted.padEnd(length, '').slice(0, length));
      inputs.current[Math.min(pasted.length, length - 1)]?.focus();
    }
    e.preventDefault();
  };

  return (
    <div className="input-group" style={{ alignItems: 'center' }}>
      {label && <label className="input-label">{label}</label>}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
        {Array.from({ length }).map((_, idx) => (
          <input
            key={idx}
            ref={(el) => (inputs.current[idx] = el)}
            type="password"
            inputMode="numeric"
            maxLength={1}
            value={pins[idx] || ''}
            onChange={(e) => handleChange(e, idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onPaste={handlePaste}
            autoFocus={autoFocus && idx === 0}
            style={{
              width: '52px',
              height: '60px',
              textAlign: 'center',
              fontFamily: 'var(--font-display)',
              fontSize: '1.5rem',
              fontWeight: '700',
              background: 'var(--bg-card)',
              border: `1.5px solid ${pins[idx] ? 'var(--orange)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              outline: 'none',
              transition: 'all 0.2s',
              caretColor: 'transparent',
              boxShadow: pins[idx] ? '0 0 0 3px rgba(255,122,47,0.12)' : 'none'
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default PinInput;
