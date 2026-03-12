import { AppState, PlayerEntry, Transaction, DEFAULT_SETTINGS } from './types';

const STORAGE_KEY = 'lucky5_app_state';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getInitialState(): AppState {
  if (typeof window === 'undefined') {
    return {
      entries: [],
      transactions: [],
      settings: DEFAULT_SETTINGS,
    };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Error reading from localStorage:', e);
  }

  return {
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
    type: 'deposit',
    amount: entry.amount,
    date: new Date().toISOString(),
    entryId: entry.id,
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
  const entries = state.entries.map((entry) =>
    entry.id === entryId ? { ...entry, status, prize } : entry
  );

  let transactions = state.transactions;
  
  // If winner, add a prize transaction
  if (status === 'winner' && prize && prize > 0) {
    transactions = [
      {
        id: generateId(),
        type: 'withdrawal',
        amount: prize,
        date: new Date().toISOString(),
        entryId,
      },
      ...transactions,
    ];
  }

  const newState = {
    ...state,
    entries,
    transactions,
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

// Generate random 5 digits for player
export function generateRandomDigits(): string {
  let digits = '';
  for (let i = 0; i < 5; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  return digits;
}

// Calculate profit (total deposits - total payouts)
export function getProfit(state: AppState): number {
  const totalDeposits = getTotalDeposits(state);
  const totalPayouts = getTotalWithdrawals(state);
  return totalDeposits - totalPayouts;
}
