'use client';

import { useRef, useEffect } from 'react';

interface LuckyDigitsProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
}

export function LuckyDigits({ value, onChange, error }: LuckyDigitsProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Initialize value with empty digits if needed
  const digits = value.padEnd(5, '').split('');

  const handleChange = (index: number, digit: string) => {
    if (!/^\d*$/.test(digit)) return;
    
    const newDigits = [...digits];
    newDigits[index] = digit.slice(-1); // Take only last digit
    const newValue = newDigits.join('');
    
    onChange(newValue);

    // Auto-advance to next input
    if (digit && index < 4) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 5);
    if (pasted) {
      onChange(padded);
    }
  };

  // Ensure we have exactly 5 characters
  const padded = value.padEnd(5, ' ').slice(0, 5);

  return (
    <div className="lucky-digits-container">
      <label className="input-label">Your Lucky 5 Digits</label>
      <div className="digits-display">
        {padded.split('').map((digit, index) => (
          <div
            key={index}
            className={`digit-box ${digit !== ' ' ? 'filled' : ''} ${error ? 'error' : ''}`}
          >
            {digit !== ' ' ? digit : ''}
          </div>
        ))}
      </div>
      <div className="digits-input-row">
        {Array.from({ length: 5 }).map((_, index) => (
          <input
            key={index}
            ref={(el) => { inputRefs.current[index] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digits[index] || ''}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={index === 0 ? handlePaste : undefined}
            className={`digit-input ${error ? 'error' : ''}`}
            placeholder={String(index + 1)}
            aria-label={`Digit ${index + 1}`}
          />
        ))}
      </div>
      <p className="input-hint">Enter 5 digits (0-9). Auto-advances on input.</p>
    </div>
  );
}
