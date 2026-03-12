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
          <p>Deposit as low as UGX 500, pick your 5 lucky digits, and win big when they match the winning numbers!</p>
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
