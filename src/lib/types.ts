// Types for Lucky 7 App

export interface PlayerEntry {
  id: string;
  name: string;
  phone: string;
  digits: string; // 7 digits as string e.g. "1234567"
  amount: number;
  date: string; // ISO date string
  status: 'pending' | 'winner' | 'lost';
  prize?: number;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  phone?: string; // For withdrawals
  date: string;
  entryId?: string; // Link to player entry for wins
}

export interface AppState {
  entries: PlayerEntry[];
  transactions: Transaction[];
  settings: AppSettings;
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
  { match: 7, multiplier: 10000, label: 'JACKPOT - 7 Digits!' },
  { match: 6, multiplier: 1000, label: '6 Digits Match' },
  { match: 5, multiplier: 100, label: '5 Digits Match' },
  { match: 4, multiplier: 10, label: '4 Digits Match' },
  { match: 3, multiplier: 2, label: '3 Digits Match' },
];
