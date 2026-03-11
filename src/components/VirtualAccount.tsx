'use client';

import { AppState, Transaction } from '@/lib/types';
import { formatCurrency, formatDate, getAvailableBalance, getTotalDeposits, getTotalWithdrawals } from '@/lib/storage';

interface VirtualAccountProps {
  state: AppState;
}

export function VirtualAccount({ state }: VirtualAccountProps) {
  const totalDeposits = getTotalDeposits(state);
  const totalWithdrawals = getTotalWithdrawals(state);
  const availableBalance = getAvailableBalance(state);

  const recentTransactions = state.transactions.slice(0, 5);

  return (
    <div className="virtual-account">
      <div className="account-header">
        <h3 className="account-title">💳 Virtual Account</h3>
      </div>

      <div className="balance-cards">
        <div className="balance-card total">
          <span className="balance-label">Total Deposits</span>
          <span className="balance-value">{formatCurrency(totalDeposits)}</span>
        </div>
        <div className="balance-card withdrawn">
          <span className="balance-label">Total Paid Out</span>
          <span className="balance-value">{formatCurrency(totalWithdrawals)}</span>
        </div>
        <div className="balance-card available">
          <span className="balance-label">Available Balance</span>
          <span className="balance-value">{formatCurrency(availableBalance)}</span>
        </div>
      </div>

      {recentTransactions.length > 0 && (
        <div className="recent-transactions">
          <h4 className="transactions-title">Recent Transactions</h4>
          <div className="transactions-list">
            {recentTransactions.map((t) => (
              <TransactionItem key={t.id} transaction={t} />
            ))}
          </div>
        </div>
      )}

      {recentTransactions.length === 0 && (
        <div className="no-transactions">
          <p>No transactions yet</p>
        </div>
      )}
    </div>
  );
}

function TransactionItem({ transaction }: { transaction: Transaction }) {
  const isDeposit = transaction.type === 'deposit';
  
  return (
    <div className={`transaction-item ${transaction.type}`}>
      <div className="transaction-info">
        <span className="transaction-type">
          {isDeposit ? '📥' : '📤'} {isDeposit ? 'Deposit' : 'Withdrawal'}
        </span>
        <span className="transaction-date">{formatDate(transaction.date)}</span>
      </div>
      <span className={`transaction-amount ${transaction.type}`}>
        {isDeposit ? '+' : '-'}{formatCurrency(transaction.amount)}
      </span>
    </div>
  );
}
