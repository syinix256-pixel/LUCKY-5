'use client';

import { useState } from 'react';
import { formatCurrency, getAvailableBalance } from '@/lib/storage';
import { AppState } from '@/lib/types';

interface WithdrawalFormProps {
  state: AppState;
  onWithdraw: (amount: number, phone: string) => void;
}

export function WithdrawalForm({ state, onWithdraw }: WithdrawalFormProps) {
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const availableBalance = getAvailableBalance(state);
  const amountNum = parseInt(amount);

  const validate = (): boolean => {
    setError('');

    if (!amount || amountNum <= 0) {
      setError('Please enter a valid amount');
      return false;
    }

    if (amountNum > availableBalance) {
      setError('Insufficient balance');
      return false;
    }

    if (!phone.trim()) {
      setError('Please enter mobile money number');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    // Simulate processing
    await new Promise((resolve) => setTimeout(resolve, 500));

    onWithdraw(amountNum, phone);

    setAmount('');
    setPhone('');
    setIsSubmitting(false);
    setShowSuccess(true);

    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleMaxClick = () => {
    setAmount(availableBalance.toString());
  };

  return (
    <div className="withdrawal-form-container">
      {showSuccess && (
        <div className="success-banner">
          ✅ Withdrawal processed successfully!
        </div>
      )}

      <div className="withdrawal-header">
        <h3 className="withdrawal-title">📤 Withdraw Funds</h3>
        <div className="available-withdrawal">
          <span className="available-label">Available Balance:</span>
          <span className="available-value">{formatCurrency(availableBalance)}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="withdrawal-form">
        <div className="form-group">
          <label className="input-label">Amount (UGX)</label>
          <div className="amount-input-group">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`input ${error && error.includes('amount') ? 'error' : ''}`}
              placeholder="Enter amount"
              max={availableBalance}
            />
            <button
              type="button"
              onClick={handleMaxClick}
              className="max-btn"
              disabled={availableBalance <= 0}
            >
              MAX
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="input-label">Mobile Money Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`input ${error && error.includes('phone') ? 'error' : ''}`}
            placeholder="e.g., 0772123456"
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button
          type="submit"
          className="withdraw-btn"
          disabled={isSubmitting || availableBalance <= 0}
        >
          {isSubmitting ? (
            <span className="loading">Processing...</span>
          ) : (
            <>💸 Withdraw to Mobile Money</>
          )}
        </button>

        {availableBalance <= 0 && (
          <p className="no-balance-notice">
            No funds available for withdrawal
          </p>
        )}
      </form>
    </div>
  );
}
