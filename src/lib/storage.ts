import { AppState, Player, PlayerEntry, Transaction, DEFAULT_SETTINGS } from './types';

const STORAGE_KEY = 'lucky5_app_state';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getInitialState(): AppState {
  if (typeof window === 'undefined') {
    return {
      players: [],
      entries: [],
      transactions: [],
      settings: DEFAULT_SETTINGS,
    };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Ensure players array exists for backwards compatibility
      if (!parsed.players) {
        parsed.players = [];
      }
      return parsed;
    }
  } catch (e) {
    console.error('Error reading from localStorage:', e);
  }

  return {
    players: [],
    entries: [],
    transactions: [],
    settings: DEFAULT_SETTINGS,
  };
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
}

export function addEntry(entry: PlayerEntry, state: AppState): AppState {
  const newTransaction: Transaction = {
    id: generateId(),
    type: 'bet',
    amount: entry.amount,
    date: new Date().toISOString(),
    entryId: entry.id,
    playerId: entry.playerId,
  };

  const newState: AppState = {
    ...state,
    entries: [entry, ...state.entries],
    transactions: [newTransaction, ...state.transactions],
  };
  saveState(newState);
  return newState;
}

export function updateEntryStatus(
  entryId: string,
  status: 'winner' | 'lost',
  prize: number | undefined,
  state: AppState
): AppState {
  const entry = state.entries.find((e) => e.id === entryId);
  if (!entry) return state;

  const entries = state.entries.map((e) =>
    e.id === entryId ? { ...e, status, prize } : e
  );

  let transactions = state.transactions;
  let players = state.players;
  
  // If winner, add winnings to player balance and create win transaction
  if (status === 'winner' && prize && prize > 0 && entry.playerId) {
    const playerIndex = players.findIndex((p) => p.id === entry.playerId);
    if (playerIndex !== -1) {
      players = [...players];
      players[playerIndex] = {
        ...players[playerIndex],
        balance: players[playerIndex].balance + prize,
      };
    }
    
    transactions = [
      {
        id: generateId(),
        type: 'win',
        amount: prize,
        date: new Date().toISOString(),
        entryId,
        playerId: entry.playerId,
      },
      ...transactions,
    ];
  }

  const newState = {
    ...state,
    entries,
    transactions,
    players,
  };
  
  saveState(newState);
  return newState;
}

export function addWithdrawal(
  amount: number,
  phone: string,
  state: AppState
): AppState {
  const newTransaction: Transaction = {
    id: generateId(),
    type: 'withdrawal',
    amount,
    phone,
    date: new Date().toISOString(),
  };

  const newState = {
    ...state,
    transactions: [newTransaction, ...state.transactions],
  };
  
  saveState(newState);
  return newState;
}

export function getTotalDeposits(state: AppState): number {
  return state.transactions
    .filter((t) => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getTotalWithdrawals(state: AppState): number {
  return state.transactions
    .filter((t) => t.type === 'withdrawal')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getAvailableBalance(state: AppState): number {
  return getTotalDeposits(state) - getTotalWithdrawals(state);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-UG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Player account functions

// Register a new player
export function registerPlayer(
  name: string,
  phone: string,
  pin: string,
  state: AppState
): { success: boolean; player?: Player; error?: string } {
  // Check if phone already exists
  const existingPlayer = state.players.find((p) => p.phone === phone);
  if (existingPlayer) {
    return { success: false, error: 'Phone number already registered' };
  }

  // Check if name already exists
  const existingName = state.players.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (existingName) {
    return { success: false, error: 'Username already taken' };
  }

  const newPlayer: Player = {
    id: generateId(),
    name,
    phone,
    pin,
    balance: 0,
    createdAt: new Date().toISOString(),
  };

  const newState: AppState = {
    ...state,
    players: [...state.players, newPlayer],
  };

  saveState(newState);
  return { success: true, player: newPlayer };
}

// Login a player
export function loginPlayer(
  phoneOrName: string,
  pin: string,
  state: AppState
): { success: boolean; player?: Player; error?: string } {
  const player = state.players.find(
    (p) => (p.phone === phoneOrName || p.name.toLowerCase() === phoneOrName.toLowerCase()) && p.pin === pin
  );

  if (!player) {
    return { success: false, error: 'Invalid phone/username or PIN' };
  }

  return { success: true, player };
}

// Get player by ID
export function getPlayerById(playerId: string, state: AppState): Player | undefined {
  return state.players.find((p) => p.id === playerId);
}

// Deposit money to player account
export function playerDeposit(
  playerId: string,
  amount: number,
  state: AppState
): { success: boolean; newBalance?: number; error?: string } {
  const playerIndex = state.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1) {
    return { success: false, error: 'Player not found' };
  }

  const newBalance = state.players[playerIndex].balance + amount;
  const updatedPlayers = [...state.players];
  updatedPlayers[playerIndex] = { ...updatedPlayers[playerIndex], balance: newBalance };

  const newTransaction: Transaction = {
    id: generateId(),
    type: 'deposit',
    amount,
    date: new Date().toISOString(),
    playerId,
  };

  const newState: AppState = {
    ...state,
    players: updatedPlayers,
    transactions: [newTransaction, ...state.transactions],
  };

  saveState(newState);
  return { success: true, newBalance };
}

// Withdraw money from player account
export function playerWithdraw(
  playerId: string,
  amount: number,
  phone: string,
  state: AppState
): { success: boolean; newBalance?: number; error?: string } {
  const playerIndex = state.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1) {
    return { success: false, error: 'Player not found' };
  }

  if (state.players[playerIndex].balance < amount) {
    return { success: false, error: 'Insufficient balance' };
  }

  const newBalance = state.players[playerIndex].balance - amount;
  const updatedPlayers = [...state.players];
  updatedPlayers[playerIndex] = { ...updatedPlayers[playerIndex], balance: newBalance };

  const newTransaction: Transaction = {
    id: generateId(),
    type: 'withdrawal',
    amount,
    phone,
    date: new Date().toISOString(),
    playerId,
  };

  const newState: AppState = {
    ...state,
    players: updatedPlayers,
    transactions: [newTransaction, ...state.transactions],
  };

  saveState(newState);
  return { success: true, newBalance };
}

// Deduct bet amount from player balance
export function placeBet(
  playerId: string,
  amount: number,
  state: AppState
): { success: boolean; newBalance?: number; error?: string } {
  const playerIndex = state.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1) {
    return { success: false, error: 'Player not found' };
  }

  if (state.players[playerIndex].balance < amount) {
    return { success: false, error: 'Insufficient balance' };
  }

  const newBalance = state.players[playerIndex].balance - amount;
  const updatedPlayers = [...state.players];
  updatedPlayers[playerIndex] = { ...updatedPlayers[playerIndex], balance: newBalance };

  const newTransaction: Transaction = {
    id: generateId(),
    type: 'bet',
    amount,
    date: new Date().toISOString(),
    playerId,
  };

  const newState: AppState = {
    ...state,
    players: updatedPlayers,
    transactions: [newTransaction, ...state.transactions],
  };

  saveState(newState);
  return { success: true, newBalance };
}

// Add winnings to player balance
export function addWinnings(
  playerId: string,
  amount: number,
  entryId: string,
  state: AppState
): { success: boolean; newBalance?: number; error?: string } {
  const playerIndex = state.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1) {
    return { success: false, error: 'Player not found' };
  }

  const newBalance = state.players[playerIndex].balance + amount;
  const updatedPlayers = [...state.players];
  updatedPlayers[playerIndex] = { ...updatedPlayers[playerIndex], balance: newBalance };

  const newTransaction: Transaction = {
    id: generateId(),
    type: 'win',
    amount,
    date: new Date().toISOString(),
    playerId,
    entryId,
  };

  const newState: AppState = {
    ...state,
    players: updatedPlayers,
    transactions: [newTransaction, ...state.transactions],
  };

  saveState(newState);
  return { success: true, newBalance };
}

// Get player transactions
export function getPlayerTransactions(playerId: string, state: AppState): Transaction[] {
  return state.transactions.filter((t) => t.playerId === playerId);
}

// Get player entries
export function getPlayerEntries(playerId: string, state: AppState): PlayerEntry[] {
  return state.entries.filter((entry) => entry.playerId === playerId);
}
export function getProfit(state: AppState): number {
  const totalDeposits = getTotalDeposits(state);
  const totalPayouts = getTotalWithdrawals(state);
  return totalDeposits - totalPayouts;
}

// Set winning digits for the draw
export function setWinningDigits(digits: string, state: AppState): AppState {
  const newState: AppState = {
    ...state,
    winningDigits: digits,
    lastDrawDate: new Date().toISOString(),
  };
  saveState(newState);
  return newState;
}

// Generate random winning digits
export function generateWinningDigits(): string {
  let digits = '';
  for (let i = 0; i < 5; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  return digits;
}

// Count matching digits (from the beginning - e.g., first 5, first 4, etc.)
export function countMatchingDigits(playerDigits: string, winningDigits: string): number {
  let matches = 0;
  const minLength = Math.min(playerDigits.length, winningDigits.length);
  for (let i = 0; i < minLength; i++) {
    if (playerDigits[i] === winningDigits[i]) {
      matches++;
    } else {
      break; // Stop at first non-match (must be consecutive from start)
    }
  }
  return matches;
}

// Calculate prize based on matching digits
export function calculatePrize(matches: number, stake: number): number {
  if (matches === 5) {
    return stake * 3.5; // 5 digits = 3.5x
  } else if (matches === 4) {
    return stake * 2;   // 4 digits = 2x
  }
  return 0; // Less than 4 digits = no win
}

// Check all pending entries against winning digits and auto-determine winners
export function checkEntriesAgainstWinningDigits(state: AppState): AppState {
  if (!state.winningDigits) {
    return state;
  }

  let newState = state;
  
  // Check each pending entry
  for (const entry of state.entries) {
    if (entry.status === 'pending') {
      const matches = countMatchingDigits(entry.digits, state.winningDigits);
      const prize = calculatePrize(matches, entry.amount);
      
      if (prize > 0) {
        // Auto-win!
        newState = updateEntryStatus(entry.id, 'winner', prize, newState);
      } else {
        // No win - mark as lost
        newState = updateEntryStatus(entry.id, 'lost', undefined, newState);
      }
    }
  }
  
  return newState;
}
