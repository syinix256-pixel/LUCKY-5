'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminStats } from '@/components/AdminStats';
import { PlayerTable } from '@/components/PlayerTable';
import { WithdrawalForm } from '@/components/WithdrawalForm';
import { WinnerModal } from '@/components/WinnerModal';
import { AppState, PlayerEntry } from '@/lib/types';
import { getInitialState, addEntry, updateEntryStatus, addWithdrawal, getAvailableBalance, generateWinningDigits, setWinningDigits, countMatchingDigits, calculatePrize, checkEntriesAgainstWinningDigits } from '@/lib/storage';

function initializeState(): AppState {
  if (typeof window === 'undefined') {
    return {
      players: [],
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
  const [showDrawSection, setShowDrawSection] = useState(false);
  const [winningDigits, setWinningDigitsInput] = useState(state?.winningDigits || '');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Check if admin is authenticated
    const isAuthenticated = sessionStorage.getItem('admin_auth');
    if (!isAuthenticated) {
      router.push('/admin/login');
    }
  }, [router]);

  // Initialize winning digits from state
  useEffect(() => {
    if (state?.winningDigits) {
      // Use a timeout to avoid calling setState during render
      const timer = setTimeout(() => {
        setWinningDigitsInput(state.winningDigits || '');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [state?.winningDigits]);

  const handleGenerateWinningNumbers = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newWinningDigits = generateWinningDigits();
    setWinningDigitsInput(newWinningDigits);
    
    if (state) {
      setState(setWinningDigits(newWinningDigits, state));
    }
    
    setIsGenerating(false);
    setShowDrawSection(false);
  };

  const handleCheckEntries = () => {
    if (!state || !winningDigits || winningDigits.length !== 5) {
      alert('Please generate winning numbers first!');
      return;
    }

    // Check entries against winning numbers
    const newState = checkEntriesAgainstWinningDigits(state);
    setState(newState);

    // Count results
    const winners = newState.entries.filter(e => e.status === 'winner');
    const losers = newState.entries.filter(e => e.status === 'lost');
    
    alert(`✅ Results Checked!\n\nWinning Numbers: ${winningDigits.slice(0, 2)} ${winningDigits.slice(2)}\n\nWinners: ${winners.length}\nLost: ${losers.length}`);
  };

  const handleManualWinner = (entryId: string) => {
    if (!state) return;
    
    const entry = state.entries.find(e => e.id === entryId);
    if (!entry) return;
    
    // If we have winning digits, auto-calculate the prize
    let defaultPrize = entry.amount * 10;
    if (winningDigits && winningDigits.length === 5) {
      const matches = countMatchingDigits(entry.digits, winningDigits);
      defaultPrize = calculatePrize(matches, entry.amount);
    }
    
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
  const pendingCount = state.entries.filter(e => e.status === 'pending').length;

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

      {/* Draw Section - Generate Winning Numbers */}
      <div className="card" style={{ marginBottom: '1.5rem', background: winningDigits ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'var(--card-bg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ margin: 0, fontWeight: '600' }}>🎲 Lottery Draw</h3>
            <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Generate winning numbers and check all entries
            </p>
          </div>
          
          {winningDigits && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="winning-digits-display">
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Winning Numbers:</span>
                <span className="winning-digits">{winningDigits.slice(0, 2)} {winningDigits.slice(2)}</span>
              </div>
            </div>
          )}
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {!winningDigits ? (
              <button 
                onClick={() => setShowDrawSection(!showDrawSection)}
                className="submit-btn"
                style={{ padding: '0.75rem 1.5rem', fontSize: '0.875rem' }}
              >
                🎯 Generate Winning Numbers
              </button>
            ) : (
              <>
                <button 
                  onClick={handleGenerateWinningNumbers}
                  disabled={isGenerating}
                  className="nav-link"
                  style={{ background: 'var(--accent)', color: 'white', border: 'none', cursor: 'pointer' }}
                >
                  🔄 Regenerate
                </button>
                {pendingCount > 0 && (
                  <button 
                    onClick={handleCheckEntries}
                    className="submit-btn"
                    style={{ padding: '0.75rem 1.5rem', fontSize: '0.875rem' }}
                  >
                    ✅ Check All Entries ({pendingCount} pending)
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {showDrawSection && !winningDigits && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
            <p style={{ margin: '0 0 1rem', fontSize: '0.875rem' }}>
              Click generate to create random winning numbers for this draw. 
              All pending entries will be checked against these numbers.
            </p>
            <button 
              onClick={handleGenerateWinningNumbers}
              disabled={isGenerating}
              className="submit-btn"
              style={{ width: '100%' }}
            >
              {isGenerating ? 'Generating...' : '🎲 Generate 5 Winning Digits'}
            </button>
          </div>
        )}
      </div>

      <AdminStats state={state} />

      <div className="admin-grid">
        <PlayerTable 
          entries={state.entries}
          winningDigits={winningDigits}
          onMarkWinner={handleManualWinner}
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
                <li style={{ marginBottom: '0.5rem' }}>Generate winning numbers first</li>
                <li style={{ marginBottom: '0.5rem' }}>Click &quot;Check All Entries&quot; to auto-verify winners</li>
                <li style={{ marginBottom: '0.5rem' }}>5 digits match = 3.5x prize</li>
                <li style={{ marginBottom: '0.5rem' }}>4 digits match = 2x prize</li>
                <li>Or manually mark winners/losers</li>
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

                {winningDigits && winningDigits.length === 5 && (
                  <div className="winner-field">
                    <span className="field-label">Winning Digits</span>
                    <span className="field-value digits" style={{ color: '#4ade80' }}>
                      {winningDigits.slice(0, 3)} {winningDigits.slice(3)}
                    </span>
                  </div>
                )}
                
                <div className="winner-field">
                  <span className="field-label">Bet Amount</span>
                  <span className="field-value">{selectedWinner.amount.toLocaleString()} UGX</span>
                </div>
                
                {winningDigits && winningDigits.length === 5 && (
                  <div className="winner-field">
                    <span className="field-label">Auto-Calculated Prize</span>
                    <span className="field-value" style={{ color: '#4ade80' }}>
                      {calculatePrize(countMatchingDigits(selectedWinner.digits, winningDigits), selectedWinner.amount).toLocaleString()} UGX
                      ({countMatchingDigits(selectedWinner.digits, winningDigits)} digits match)
                    </span>
                  </div>
                )}
                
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
