'use client';

import { useState } from 'react';
import { LuckyDigits } from './LuckyDigits';
import { PlayerEntry } from '@/lib/types';
import { formatCurrency } from '@/lib/storage';

interface DepositFormProps {
  onSubmit: (entry: Omit<PlayerEntry, 'id' | 'date' | 'status'>) => void;
  minDeposit: number;
}

export function DepositForm({ onSubmit, minDeposit }: DepositFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [digits, setDigits] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10,12}$/.test(phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Enter a valid phone number';
    }

    const amountNum = parseInt(amount);
    if (!amount || amountNum < minDeposit) {
      newErrors.amount = `Minimum deposit is ${formatCurrency(minDeposit)}`;
    }

    if (digits.length !== 5) {
      newErrors.digits = 'Please enter all 5 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsSubmitting(true);

    // Simulate processing
    await new Promise((resolve) => setTimeout(resolve, 500));

    onSubmit({
      name: name.trim(),
      phone: phone.trim(),
      digits,
      amount: amountNum,
    });

    // Reset form
    setName('');
    setPhone('');
    setAmount('');
    setDigits('');
    setIsSubmitting(false);
    setShowSuccess(true);

    setTimeout(() => setShowSuccess(false), 3000);
  };

  const amountNum = parseInt(amount);

  return (
    <div className="deposit-form-container">
      {showSuccess && (
        <div className="success-banner">
          🎉 Deposit successful! Good luck!
        </div>
      )}

      <form onSubmit={handleSubmit} className="deposit-form">
        <h2 className="form-title">🎯 Place Your Bet</h2>
        
        <div className="form-group">
          <label className="input-label">Your Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`input ${errors.name ? 'error' : ''}`}
            placeholder="Enter your full name"
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label className="input-label">Mobile Money Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`input ${errors.phone ? 'error' : ''}`}
            placeholder="e.g., 0772123456"
          />
          {errors.phone && <span className="error-text">{errors.phone}</span>}
        </div>

        <div className="form-group">
          <label className="input-label">Deposit Amount (UGX)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`input ${errors.amount ? 'error' : ''}`}
            placeholder={`Minimum ${minDeposit}`}
            min={minDeposit}
          />
          {errors.amount && <span className="error-text">{errors.amount}</span>}
          <span className="input-hint">Minimum: {formatCurrency(minDeposit)}</span>
        </div>

        <LuckyDigits
          value={digits}
          onChange={setDigits}
          error={!!errors.digits}
        />
        {errors.digits && <span className="error-text digits-error">{errors.digits}</span>}

        {amountNum >= minDeposit && digits.length === 5 && (
          <div className="bet-preview">
            <span className="bet-label">Your Bet:</span>
            <span className="bet-amount">{formatCurrency(amountNum)}</span>
          </div>
        )}

        <button
          type="submit"
          className="submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="loading">Processing...</span>
          ) : (
            <>💰 Deposit & Play</>
          )}
        </button>
      </form>
    </div>
  );
}
