// Types for Lucky 5 App

export interface Player {
  id: string;
  name: string;
  phone: string;
  pin: string; // 4-digit PIN for account security
  balance: number; // Virtual account balance
  createdAt: string;
}

export interface PlayerEntry {
  id: string;
  playerId: string; // Link to player account
  name: string;
  phone: string;
  digits: string; // 5 digits as string e.g. "12345"
  amount: number;
  date: string; // ISO date string
  status: 'pending' | 'winner' | 'lost';
  prize?: number;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'bet' | 'win';
  amount: number;
  phone?: string; // For withdrawals
  date: string;
  playerId?: string; // Link to player account
  entryId?: string; // Link to player entry for wins
}

export interface AppState {
  players: Player[]; // All registered players
  entries: PlayerEntry[];
  transactions: Transaction[];
  settings: AppSettings;
  winningDigits?: string; // The winning numbers for the current draw
  lastDrawDate?: string;   // When the winning numbers were generated
}

export interface AppSettings {
  minDeposit: number;
  prizeMultiplier: number;
  adminPhone: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  minDeposit: 500,
  prizeMultiplier: 10,
  adminPhone: '',
};

export const PRIZE_TIERS = [
  { match: 5, multiplier: 3.5, label: '5 Digits Match' },
  { match: 4, multiplier: 2, label: '4 Digits Match' },
];
