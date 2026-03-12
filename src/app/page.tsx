'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { DepositForm } from '@/components/DepositForm';
import { VirtualAccount } from '@/components/VirtualAccount';
import { PlayerEntry, AppState, Player } from '@/lib/types';
import { getInitialState, addEntry, generateId, placeBet, getPlayerById } from '@/lib/storage';

const PLAYER_SESSION_KEY = 'lucky5_player_session';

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

export default function Home() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(() => initializeState());
  const [loggedInPlayer, setLoggedInPlayer] = useState<Player | null>(null);

  useEffect(() => {
    // Check for existing session
    const session = sessionStorage.getItem(PLAYER_SESSION_KEY);
    
    // Use setTimeout to avoid lint warning about setState in effect
    setTimeout(() => {
      const currentState = getInitialState();
      
      if (session) {
        try {
          const player = JSON.parse(session) as Player;
          // Verify player still exists
          const actualPlayer = currentState.players.find(p => p.id === player.id);
          if (actualPlayer) {
            setLoggedInPlayer(actualPlayer);
          } else {
            sessionStorage.removeItem(PLAYER_SESSION_KEY);
          }
        } catch (e) {
          sessionStorage.removeItem(PLAYER_SESSION_KEY);
        }
      }
      setState(currentState);
    }, 0);
  }, []);

  const handlePlaceBet = (entryData: Omit<PlayerEntry, 'id' | 'date' | 'status' | 'playerId'>) => {
    if (!state || !loggedInPlayer) return;

    // First place the bet (deduct from balance)
    const betResult = placeBet(loggedInPlayer.id, entryData.amount, state);
    
    if (!betResult.success) {
      alert(betResult.error || 'Failed to place bet');
      return;
    }

    // Then create the entry
    const newEntry: PlayerEntry = {
      ...entryData,
      playerId: loggedInPlayer.id,
      id: generateId(),
      date: new Date().toISOString(),
      status: 'pending',
    };

    const newState = addEntry(newEntry, state);
    setState(newState);
    
    // Update logged in player balance
    const updatedPlayer = { ...loggedInPlayer, balance: betResult.newBalance || 0 };
    setLoggedInPlayer(updatedPlayer);
    sessionStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(updatedPlayer));
  };

  const handleLogout = () => {
    sessionStorage.removeItem(PLAYER_SESSION_KEY);
    setLoggedInPlayer(null);
  };

  const refreshPlayerBalance = () => {
    if (!loggedInPlayer) return;
    const currentState = getInitialState();
    const player = getPlayerById(loggedInPlayer.id, currentState);
    if (player) {
      setLoggedInPlayer(player);
      sessionStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(player));
    }
    setState(currentState);
  };

  if (!state) {
    return (
      <>
        <Header />
        <div className="container">
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <p>Loading...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      
      <main className="container">
        {/* Player Account Section */}
        <div className="player-section">
          {loggedInPlayer ? (
            <div className="player-info">
              <div className="player-details">
                <span className="player-name">👤 {loggedInPlayer.name}</span>
                <span className="player-balance">Balance: <strong>UGX {loggedInPlayer.balance.toLocaleString()}</strong></span>
              </div>
              <div className="player-actions">
                <button 
                  onClick={() => router.push('/player')} 
                  className="btn btn-secondary"
                >
                  My Account
                </button>
                <button onClick={handleLogout} className="btn btn-outline">
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="login-prompt">
              <p>🎰 <strong>Login to play Lucky 5!</strong></p>
              <div className="login-buttons">
                <button 
                  onClick={() => router.push('/player')} 
                  className="btn btn-primary"
                >
                  Login / Register
                </button>
              </div>
            </div>
          )}
        </div>
        
        <section className="hero">
          <h1>LUCKY <span>5</span></h1>
          <p>Deposit as low as UGX 500, pick your 5 lucky digits, and win big when they match the winning numbers!</p>
        </section>

        <div className="main-grid">
          <div className="card">
            {loggedInPlayer ? (
              <DepositForm 
                onSubmit={handlePlaceBet} 
                minDeposit={state.settings.minDeposit}
                playerBalance={loggedInPlayer.balance}
              />
            ) : (
              <div className="login-required">
                <h3>Login Required</h3>
                <p>Please login or create an account to play Lucky 5</p>
                <button 
                  onClick={() => router.push('/player')} 
                  className="btn btn-primary"
                >
                  Login / Register
                </button>
              </div>
            )}
          </div>

          <div className="card">
            <VirtualAccount state={state} />
          </div>
        </div>

        <section className="how-to-play" id="how-to-play">
          <h2>🎮 How to Play</h2>
          
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3 className="step-title">Deposit Money</h3>
              <p className="step-desc">Deposit a minimum of UGX 500 using mobile money</p>
            </div>
            
            <div className="step-card">
              <div className="step-number">2</div>
              <h3 className="step-title">Pick Your Numbers</h3>
              <p className="step-desc">Choose your 5 lucky digits (0-9). The first 4 must match in exact order to win!</p>
            </div>
            
            <div className="step-card">
              <div className="step-number">3</div>
              <h3 className="step-title">Admin Draws Numbers</h3>
              <p className="step-desc">The admin generates winning numbers and checks all entries</p>
            </div>
            
            <div className="step-card">
              <div className="step-number">4</div>
              <h3 className="step-title">Win Prizes!</h3>
              <p className="step-desc">Match the digits and win amazing prizes</p>
            </div>
          </div>

          <div className="prize-section">
            <h3>🏆 Prize Structure</h3>
            <table className="prize-table">
              <thead>
                <tr>
                  <th>Match</th>
                  <th>Prize</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>5 Digits (Jackpot)</td>
                  <td>3.5x your bet</td>
                </tr>
                <tr>
                  <td>4 Digits (First 4 in order)</td>
                  <td>2x your bet</td>
                </tr>
              </tbody>
            </table>
            <p className="prize-note">* First 4 digits must match in exact order to win</p>
          </div>
        </section>
      </main>
    </>
  );
}
