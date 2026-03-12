'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminStats } from '@/components/AdminStats';
import { PlayerTable } from '@/components/PlayerTable';
import { WithdrawalForm } from '@/components/WithdrawalForm';
import { WinnerModal } from '@/components/WinnerModal';
import { AppState, PlayerEntry } from '@/lib/types';
import { getInitialState, addEntry, updateEntryStatus, addWithdrawal, getAvailableBalance, getProfit } from '@/lib/storage';

function initializeState(): AppState {
  if (typeof window === 'undefined') {
    return {
      entries: [],
      transactions: [],
      settings: { minDeposit: 500, prizeMultiplier: 10, adminPhone: '' },
    };
  }
  return getInitialState();
}

export default function AdminPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(() => initializeState());
  const [selectedWinner, setSelectedWinner] = useState<PlayerEntry | null>(null);
  const [prizeInput, setPrizeInput] = useState('');

  useEffect(() => {
    // Check if admin is authenticated
    const isAuthenticated = sessionStorage.getItem('admin_auth');
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [router]);

  // Auto-win logic: when profit reaches 50000 UGX, automatically select a winner
  const checkAutoWin = () => {
    if (!state) return;
    
    const profit = getProfit(state);
    const PROFIT_TARGET = 50000;
    
    // Check if profit has reached target and there are pending entries
    if (profit >= PROFIT_TARGET) {
      const pendingEntries = state.entries.filter(e => e.status === 'pending');
      
      if (pendingEntries.length > 0) {
        // Auto-select a random pending entry as winner
        const randomIndex = Math.floor(Math.random() * pendingEntries.length);
        const winner = pendingEntries[randomIndex];
        
        // Calculate prize (less than profit - e.g., 40% of profit)
        const prizeAmount = Math.floor(profit * 0.4);
        
        // Mark as winner automatically
        const newState = updateEntryStatus(winner.id, 'winner', prizeAmount, state);
        setState(newState);
        
        // Show auto-win notification
        alert(`🎉 AUTO-WIN TRIGGERED!\n\nPlayer: ${winner.name}\nPrize: ${prizeAmount.toLocaleString()} UGX\n\nProfit after payout: ${(profit - prizeAmount).toLocaleString()} UGX`);
      }
    }
  };

  // Check for auto-win after state changes
  useEffect(() => {
    // Small delay to ensure state is fully updated
    const timer = setTimeout(() => {
      checkAutoWin();
    }, 100);
    return () => clearTimeout(timer);
  }, [state]);

  const handleMarkWinner = (entryId: string) => {
    if (!state) return;
    
    const entry = state.entries.find(e => e.id === entryId);
    if (!entry) return;
    
    // Set the entry and show prize input modal
    const defaultPrize = entry.amount * 10; // Default 10x multiplier
    setSelectedWinner(entry);
    setPrizeInput(defaultPrize.toString());
  };

  const confirmWinner = () => {
    if (!state || !selectedWinner) return;
    
    const prize = parseInt(prizeInput) || 0;
    
    setState(updateEntryStatus(selectedWinner.id, 'winner', prize, state));
    setSelectedWinner(null);
    setPrizeInput('');
  };

  const handleMarkLost = (entryId: string) => {
    if (!state) return;
    
    setState(updateEntryStatus(entryId, 'lost', undefined, state));
  };

  const handleWithdraw = (amount: number, phone: string) => {
    if (!state) return;
    
    setState(addWithdrawal(amount, phone, state));
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_auth');
    router.push('/admin/login');
  };

  if (!state) {
    return (
      <div className="admin-container">
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  const availableBalance = getAvailableBalance(state);

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="admin-title">🎰 Lucky 5 Admin Dashboard</h1>
            <p className="admin-subtitle">Manage players and pick winners</p>
          </div>
          <Link href="/" className="nav-link" style={{ background: 'var(--primary)', color: 'white' }}>
            ← Back to Game
          </Link>
          <button onClick={handleLogout} className="nav-link" style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>

      <AdminStats state={state} />

      <div className="admin-grid">
        <PlayerTable 
          entries={state.entries}
          onMarkWinner={handleMarkWinner}
          onMarkLost={handleMarkLost}
        />

        <div>
          <WithdrawalForm 
            state={state}
            onWithdraw={handleWithdraw}
          />
          
          {availableBalance > 0 && (
            <div className="card" style={{ marginTop: '1rem' }}>
              <h3 style={{ marginBottom: '1rem', fontWeight: '600' }}>💡 Quick Tips</h3>
              <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <li style={{ marginBottom: '0.5rem' }}>Review all player entries in the table</li>
                <li style={{ marginBottom: '0.5rem' }}>Click &quot;Win&quot; to mark a player as winner</li>
                <li style={{ marginBottom: '0.5rem' }}>Set the prize amount based on digit matches</li>
                <li style={{ marginBottom: '0.5rem' }}>Use &quot;Lose&quot; for non-winning entries</li>
                <li>Withdraw available balance to your mobile money</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Winner Modal with Prize Input */}
      {selectedWinner && (
        <div className="modal-overlay" onClick={() => setSelectedWinner(null)}>
          <div className="winner-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedWinner(null)}>×</button>
            
            <div className="winner-content">
              <h2 className="winner-title">🏆 Declare Winner</h2>
              
              <div className="winner-details">
                <div className="winner-field">
                  <span className="field-label">Player Name</span>
                  <span className="field-value name">{selectedWinner.name}</span>
                </div>
                
                <div className="winner-field">
                  <span className="field-label">Phone Number</span>
                  <span className="field-value">{selectedWinner.phone}</span>
                </div>
                
                <div className="winner-field">
                  <span className="field-label">Lucky Digits</span>
                  <span className="field-value digits">
                    {selectedWinner.digits.slice(0, 3)} {selectedWinner.digits.slice(3)}
                  </span>
                </div>
                
                <div className="winner-field">
                  <span className="field-label">Bet Amount</span>
                  <span className="field-value">{selectedWinner.amount.toLocaleString()} UGX</span>
                </div>
                
                <div className="winner-field" style={{ flexDirection: 'column', gap: '0.5rem' }}>
                  <span className="field-label">Prize Amount (UGX)</span>
                  <input
                    type="number"
                    value={prizeInput}
                    onChange={(e) => setPrizeInput(e.target.value)}
                    className="input"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button 
                  className="celebrate-btn" 
                  onClick={confirmWinner}
                >
                  ✅ Confirm Winner
                </button>
                <button 
                  className="btn-lose" 
                  onClick={() => setSelectedWinner(null)}
                  style={{ padding: '1rem 1.5rem', fontSize: '1rem' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
