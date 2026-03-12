'use client';

import { useState } from 'react';
import { PlayerEntry } from '@/lib/types';
import { formatCurrency, formatDate, countMatchingDigits } from '@/lib/storage';

interface PlayerTableProps {
  entries: PlayerEntry[];
  winningDigits?: string;
  onMarkWinner: (entryId: string) => void;
  onMarkLost: (entryId: string) => void;
}

export function PlayerTable({ entries, winningDigits, onMarkWinner, onMarkLost }: PlayerTableProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'winner' | 'lost'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEntries = entries.filter((entry) => {
    const matchesFilter = filter === 'all' || entry.status === filter;
    const matchesSearch = 
      entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.phone.includes(searchTerm) ||
      entry.digits.includes(searchTerm);
    return matchesFilter && matchesSearch;
  });

  const formatDigits = (digits: string) => {
    if (digits.length >= 4) {
      return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    }
    return digits;
  };

  // Get match info for highlighting
  const getMatchInfo = (playerDigits: string) => {
    if (!winningDigits || winningDigits.length !== 5) return null;
    const matches = countMatchingDigits(playerDigits, winningDigits);
    if (matches >= 4) {
      return matches;
    }
    return null;
  };

  return (
    <div className="player-table-container">
      <div className="table-header">
        <h3 className="table-title">🎯 Player Entries</h3>
        
        <div className="table-controls">
          <input
            type="text"
            placeholder="Search name, phone, digits..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="filter-select"
          >
            <option value="all">All Entries</option>
            <option value="pending">Pending</option>
            <option value="winner">Winners</option>
            <option value="lost">Lost</option>
          </select>
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="no-entries">
          <p>No entries found</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="player-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Digits</th>
                {winningDigits && <th>Match</th>}
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
                <th>Prize</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map((entry, index) => {
                const matchInfo = getMatchInfo(entry.digits);
                return (
                  <tr key={entry.id} className={`status-${entry.status} ${matchInfo ? 'potential-win' : ''}`}>
                    <td className="row-number">{index + 1}</td>
                    <td className="player-name">{entry.name}</td>
                    <td className="player-phone">{entry.phone}</td>
                    <td className="player-digits">
                      <span className={`digits-badge ${matchInfo ? 'matched' : ''}`}>
                        {formatDigits(entry.digits)}
                      </span>
                    </td>
                    {winningDigits && (
                      <td className="match-info">
                        {matchInfo ? (
                          <span className="match-badge">{matchInfo}/5</span>
                        ) : entry.status === 'pending' ? (
                          <span className="no-match">-</span>
                        ) : (
                          <span className="no-match">-</span>
                        )}
                      </td>
                    )}
                    <td className="player-amount">{formatCurrency(entry.amount)}</td>
                    <td className="player-date">{formatDate(entry.date)}</td>
                    <td>
                      <span className={`status-badge ${entry.status}`}>
                        {entry.status === 'pending' && '⏳'}
                        {entry.status === 'winner' && '🏆'}
                        {entry.status === 'lost' && '❌'}
                        {' '}{entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                      </span>
                    </td>
                    <td className="player-prize">
                      {entry.prize ? formatCurrency(entry.prize) : '-'}
                    </td>
                    <td className="actions-cell">
                      {entry.status === 'pending' && (
                        <div className="action-buttons">
                          <button
                            onClick={() => onMarkWinner(entry.id)}
                            className="btn-win"
                            title="Mark as Winner"
                          >
                            🏆 Win
                          </button>
                          <button
                            onClick={() => onMarkLost(entry.id)}
                            className="btn-lose"
                            title="Mark as Lost"
                          >
                            ❌ Lose
                          </button>
                        </div>
                      )}
                      {entry.status !== 'pending' && (
                        <span className="completed-text">Completed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="table-footer">
        <span className="entry-count">
          Showing {filteredEntries.length} of {entries.length} entries
        </span>
      </div>
    </div>
  );
}
