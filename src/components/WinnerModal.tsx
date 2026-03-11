'use client';

import { useEffect } from 'react';
import { PlayerEntry } from '@/lib/types';
import { formatCurrency } from '@/lib/storage';

interface WinnerModalProps {
  entry: PlayerEntry;
  onClose: () => void;
}

export function WinnerModal({ entry, onClose }: WinnerModalProps) {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="winner-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        
        <div className="confetti">🎊</div>
        
        <div className="winner-content">
          <h2 className="winner-title">🎉 WINNER! 🎉</h2>
          
          <div className="winner-details">
            <div className="winner-field">
              <span className="field-label">Player Name</span>
              <span className="field-value name">{entry.name}</span>
            </div>
            
            <div className="winner-field">
              <span className="field-label">Phone Number</span>
              <span className="field-value">{entry.phone}</span>
            </div>
            
            <div className="winner-field">
              <span className="field-label">Lucky Digits</span>
              <span className="field-value digits">
                {entry.digits.slice(0, 3)} {entry.digits.slice(3)}
              </span>
            </div>
            
            <div className="winner-field">
              <span className="field-label">Bet Amount</span>
              <span className="field-value">{formatCurrency(entry.amount)}</span>
            </div>
            
            <div className="winner-prize">
              <span className="prize-label">PRIZE WON</span>
              <span className="prize-value">{formatCurrency(entry.prize || 0)}</span>
            </div>
          </div>

          <button className="celebrate-btn" onClick={onClose}>
            🎊 Celebrate!
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes confetti-fall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100px) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
