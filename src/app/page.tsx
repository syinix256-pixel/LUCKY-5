'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { DepositForm } from '@/components/DepositForm';
import { VirtualAccount } from '@/components/VirtualAccount';
import { PlayerEntry, AppState } from '@/lib/types';
import { getInitialState, addEntry, generateId } from '@/lib/storage';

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

export default function Home() {
  const [state, setState] = useState<AppState | null>(() => initializeState());

  const handleDeposit = (entryData: Omit<PlayerEntry, 'id' | 'date' | 'status'>) => {
    if (!state) return;

    const newEntry: PlayerEntry = {
      ...entryData,
      id: generateId(),
      date: new Date().toISOString(),
      status: 'pending',
    };

    setState(addEntry(newEntry, state));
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
        <section className="hero">
          <h1>LUCKY <span>5</span></h1>
          <p>Deposit as low as UGX 500 and get auto-generated lucky 5 digits. Win big when you match the numbers!</p>
        </section>

        <div className="main-grid">
          <div className="card">
            <DepositForm 
              onSubmit={handleDeposit} 
              minDeposit={state.settings.minDeposit}
            />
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
              <h3 className="step-title">Auto-Generated Numbers</h3>
              <p className="step-desc">Your lucky 5 digits will be generated automatically after deposit</p>
            </div>
            
            <div className="step-card">
              <div className="step-number">3</div>
              <h3 className="step-title">Wait for Results</h3>
              <p className="step-desc">Check the admin dashboard for winning numbers</p>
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
