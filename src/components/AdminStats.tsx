'use client';

import { AppState } from '@/lib/types';
import { formatCurrency, getAvailableBalance, getTotalDeposits, getTotalWithdrawals } from '@/lib/storage';

interface AdminStatsProps {
  state: AppState;
}

export function AdminStats({ state }: AdminStatsProps) {
  const totalDeposits = getTotalDeposits(state);
  const totalWithdrawals = getTotalWithdrawals(state);
  const availableBalance = getAvailableBalance(state);
  
  const totalPlayers = state.entries.length;
  const totalWinners = state.entries.filter((e) => e.status === 'winner').length;
  const pendingEntries = state.entries.filter((e) => e.status === 'pending').length;

  const stats = [
    {
      label: 'Total Deposits',
      value: formatCurrency(totalDeposits),
      icon: '💰',
      color: 'green',
    },
    {
      label: 'Total Players',
      value: totalPlayers.toString(),
      icon: '👥',
      color: 'blue',
    },
    {
      label: 'Pending Entries',
      value: pendingEntries.toString(),
      icon: '⏳',
      color: 'yellow',
    },
    {
      label: 'Winners Picked',
      value: totalWinners.toString(),
      icon: '🏆',
      color: 'gold',
    },
    {
      label: 'Total Paid Out',
      value: formatCurrency(totalWithdrawals),
      icon: '📤',
      color: 'red',
    },
    {
      label: 'Available Balance',
      value: formatCurrency(availableBalance),
      icon: '💳',
      color: 'emerald',
    },
  ];

  return (
    <div className="admin-stats">
      {stats.map((stat, index) => (
        <div key={index} className={`stat-card ${stat.color}`}>
          <div className="stat-icon">{stat.icon}</div>
          <div className="stat-content">
            <span className="stat-value">{stat.value}</span>
            <span className="stat-label">{stat.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
