'use client';

import { useState, useEffect } from 'react';
import { PlayerEntry, Player } from '@/lib/types';
import { formatCurrency, getInitialState } from '@/lib/storage';
import { LuckyDigits } from './LuckyDigits';

interface DepositFormProps {
  onSubmit: (entry: Omit<PlayerEntry, 'id' | 'date' | 'status' | 'playerId'>) => void;
  minDeposit: number;
  playerBalance?: number;
}

export function DepositForm({ onSubmit, minDeposit, playerBalance = 0 }: DepositFormProps) {
  const [amount, setAmount] = useState('');
  const [digits, setDigits] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [currentBalance, setCurrentBalance] = useState(playerBalance);

  useEffect(() => {
    // Refresh balance from storage - use setTimeout to avoid lint warning
    setTimeout(() => {
      const state = getInitialState();
      const session = sessionStorage.getItem('lucky5_player_session');
      if (session) {
        try {
          const player = JSON.parse(session) as Player;
          const actualPlayer = state.players.find(p => p.id === player.id);
          if (actualPlayer) {
            setCurrentBalance(actualPlayer.balance);
          }
        } catch (e) {
          // Ignore
        }
      }
    }, 0);
  }, []);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const amountNum = parseInt(amount);
    if (!amount || amountNum < minDeposit) {
      newErrors.amount = `Minimum bet is ${formatCurrency(minDeposit)}`;
    }

    if (amountNum > currentBalance) {
      newErrors.amount = `Insufficient balance. You have ${formatCurrency(currentBalance)}`;
    }

    if (!digits || digits.length !== 5) {
      newErrors.digits = 'Please select all 5 lucky digits';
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

    const amountNum = parseInt(amount);

    onSubmit({
      name: '', // Will be filled from player account
      phone: '', // Will be filled from player account
      digits,
      amount: amountNum,
    });

    // Reset form
    setAmount('');
    setDigits('');
    setIsSubmitting(false);
    setShowSuccess(true);

    // Refresh balance
    const state = getInitialState();
    const session = sessionStorage.getItem('lucky5_player_session');
    if (session) {
      try {
        const player = JSON.parse(session) as Player;
        const actualPlayer = state.players.find(p => p.id === player.id);
        if (actualPlayer) {
          setCurrentBalance(actualPlayer.balance - amountNum);
        }
      } catch (e) {
        // Ignore
      }
    }

    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  const amountNum = parseInt(amount);
  const canPlaceBet = currentBalance >= minDeposit;

  return (
    <div className="deposit-form-container">
      {showSuccess && (
        <div className="success-banner">
          🎉 Bet placed! Your lucky numbers: <strong>{digits.slice(0, 2)} {digits.slice(2)}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit} className="deposit-form">
        <h2 className="form-title">🎯 Place Your Bet</h2>
        
        {/* Balance Display */}
        <div className="balance-display">
          <span>Your Balance:</span>
          <strong>{formatCurrency(currentBalance)}</strong>
        </div>

        <div className="form-group">
          <label className="input-label">Bet Amount (UGX)</label>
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

        <div className="form-group">
          <LuckyDigits 
            value={digits} 
            onChange={setDigits}
            error={!!errors.digits}
          />
          {errors.digits && <span className="error-text">{errors.digits}</span>}
        </div>

        {amountNum >= minDeposit && digits.length === 5 && (
          <div className="bet-preview">
            <span className="bet-label">Your Bet:</span>
            <span className="bet-amount">{formatCurrency(amountNum)}</span>
            <span className="bet-numbers">Numbers: {digits}</span>
            {amountNum <= currentBalance && (
              <span className="bet-after">Balance after: {formatCurrency(currentBalance - amountNum)}</span>
            )}
          </div>
        )}

        <button
          type="submit"
          className="submit-btn"
          disabled={isSubmitting || !canPlaceBet}
        >
          {isSubmitting ? (
            <span className="loading">Processing...</span>
          ) : !canPlaceBet ? (
            <>❌ Insufficient Balance</>
          ) : (
            <>🎰 Place Bet</>
          )}
        </button>

        {!canPlaceBet && (
          <p className="deposit-hint">
            💡 Need more funds? <a href="/player">Deposit to your account</a>
          </p>
        )}
      </form>
    </div>
  );
}
