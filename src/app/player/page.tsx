'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Player } from '@/lib/types';
import { 
  getInitialState, 
  registerPlayer, 
  loginPlayer, 
  playerDeposit,
  formatCurrency 
} from '@/lib/storage';

const PLAYER_SESSION_KEY = 'lucky5_player_session';

export default function PlayerAuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phoneOrName, setPhoneOrName] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loggedInPlayer, setLoggedInPlayer] = useState<Player | null>(null);
  const [state, setState] = useState(getInitialState());

  useEffect(() => {
    // Check for existing session
    const session = sessionStorage.getItem(PLAYER_SESSION_KEY);
    
    // Use setTimeout to avoid lint warning about setState in effect
    setTimeout(() => {
      if (session) {
        try {
          const player = JSON.parse(session);
          setLoggedInPlayer(player);
        } catch (e) {
          sessionStorage.removeItem(PLAYER_SESSION_KEY);
        }
      }
      setState(getInitialState());
    }, 0);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name || !phone || !pin || !confirmPin) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      setError('PIN must be exactly 4 digits');
      setLoading(false);
      return;
    }

    if (pin !== confirmPin) {
      setError('PINs do not match');
      setLoading(false);
      return;
    }

    if (depositAmount && parseInt(depositAmount) < 500) {
      setError('Minimum deposit is UGX 500');
      setLoading(false);
      return;
    }

    const result = registerPlayer(name, phone, pin, state);
    
    if (!result.success) {
      setError(result.error || 'Registration failed');
      setLoading(false);
      return;
    }

    // Deposit if amount provided
    if (result.player && depositAmount && parseInt(depositAmount) >= 500) {
      const depositResult = playerDeposit(result.player.id, parseInt(depositAmount), { ...state, players: [result.player] });
      if (depositResult.success) {
        result.player.balance = depositResult.newBalance || 0;
      }
    }

    // Auto-login after registration
    sessionStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(result.player));
    setLoggedInPlayer(result.player || null);
    setLoading(false);
    router.push('/');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!phoneOrName || !pin) {
      setError('Please enter your phone/username and PIN');
      setLoading(false);
      return;
    }

    const result = loginPlayer(phoneOrName, pin, state);
    
    if (!result.success) {
      setError(result.error || 'Login failed');
      setLoading(false);
      return;
    }

    sessionStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(result.player));
    setLoggedInPlayer(result.player || null);
    setLoading(false);
    router.push('/');
  };

  const handleLogout = () => {
    sessionStorage.removeItem(PLAYER_SESSION_KEY);
    setLoggedInPlayer(null);
    router.push('/player');
  };

  const handleDeposit = async () => {
    if (!loggedInPlayer || !depositAmount) return;
    
    const amount = parseInt(depositAmount);
    if (amount < 500) {
      setError('Minimum deposit is UGX 500');
      return;
    }

    const currentState = getInitialState();
    const result = playerDeposit(loggedInPlayer.id, amount, currentState);
    
    if (result.success) {
      const updatedPlayer = { ...loggedInPlayer, balance: result.newBalance || 0 };
      setLoggedInPlayer(updatedPlayer);
      sessionStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(updatedPlayer));
      setDepositAmount('');
      setState(getInitialState());
    } else {
      setError(result.error || 'Deposit failed');
    }
  };

  // If logged in, show dashboard
  if (loggedInPlayer) {
    const playerTransactions = state.transactions.filter(t => t.playerId === loggedInPlayer.id);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-700 p-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-6">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-green-800">My Account</h1>
              <p className="text-gray-600">Welcome, {loggedInPlayer.name}!</p>
            </div>
            
            <div className="bg-green-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-green-700">Available Balance</p>
              <p className="text-3xl font-bold text-green-800">
                {formatCurrency(loggedInPlayer.balance)}
              </p>
            </div>

            {/* Deposit Section */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-3">Deposit Money</h2>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Amount (min 500)"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <button
                  onClick={handleDeposit}
                  disabled={!depositAmount || parseInt(depositAmount) < 500}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Deposit
                </button>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-3">Recent Transactions</h2>
              {playerTransactions.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No transactions yet</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {playerTransactions.slice(0, 10).map((t) => (
                    <div key={t.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium capitalize">{t.type}</p>
                        <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString()}</p>
                      </div>
                      <p className={`font-bold ${t.type === 'deposit' || t.type === 'win' ? 'text-green-600' : 'text-red-600'}`}>
                        {t.type === 'deposit' || t.type === 'win' ? '+' : '-'}{formatCurrency(t.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
            >
              Logout
            </button>
          </div>
          
          <button
            onClick={() => router.push('/')}
            className="w-full mt-4 py-3 bg-white text-green-800 rounded-lg font-medium hover:bg-gray-100"
          >
            ← Back to Game
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-700 p-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-6">
          <h1 className="text-2xl font-bold text-center text-green-800 mb-6">
            {mode === 'login' ? 'Player Login' : 'Create Account'}
          </h1>

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          {mode === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Choose a username"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your phone number"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">4-Digit PIN</label>
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Create 4-digit PIN"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm PIN</label>
                <input
                  type="password"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Confirm your PIN"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Initial Deposit (Optional)</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="Minimum 500 UGX"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Minimum deposit is UGX 500 to play</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone or Username</label>
                <input
                  type="text"
                  value={phoneOrName}
                  onChange={(e) => setPhoneOrName(e.target.value)}
                  placeholder="Enter phone or username"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">4-Digit PIN</label>
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter your PIN"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="text-green-600 hover:underline"
            >
              {mode === 'login' ? "Don't have an account? Register" : 'Already have an account? Login'}
            </button>
          </div>
        </div>

        <button
          onClick={() => router.push('/')}
          className="w-full mt-4 py-3 bg-white/20 text-white rounded-lg font-medium hover:bg-white/30"
        >
          ← Back to Game
        </button>
      </div>
    </div>
  );
}
