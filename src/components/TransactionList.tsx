import { formatDate } from '../lib/date';
import { formatMoney } from '../lib/money';
import { dangerButtonClass, secondaryButtonClass } from '../lib/styles';
import type { TransactionWithCategory } from '../lib/types';

interface TransactionListProps {
  transactions: TransactionWithCategory[];
  currency: string;
  onEdit: (transaction: TransactionWithCategory) => void;
  onDelete: (transaction: TransactionWithCategory) => void;
  deletingId: string | null;
}

export function TransactionList({
  transactions,
  currency,
  onEdit,
  onDelete,
  deletingId,
}: TransactionListProps) {
  return (
    <ul className="space-y-3">
      {transactions.map((transaction) => (
        <li
          key={transaction.id}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full border border-slate-200"
                  style={{
                    backgroundColor: transaction.category?.color ?? '#94a3b8',
                  }}
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-slate-900">
                  {transaction.category?.name ?? 'Uncategorised'}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    transaction.type === 'income'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {transaction.type === 'income' ? 'Income' : 'Expense'}
                </span>
              </div>
              {transaction.note && (
                <p className="break-words text-sm text-slate-600">
                  {transaction.note}
                </p>
              )}
              <p className="text-xs text-slate-500">
                {formatDate(transaction.date)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
              <p
                className={`font-semibold ${
                  transaction.type === 'income'
                    ? 'text-emerald-700'
                    : 'text-slate-900'
                }`}
              >
                {formatMoney(transaction.amount_cents, currency)}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(transaction)}
                  className={`${secondaryButtonClass} px-2 py-1 text-xs`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(transaction)}
                  disabled={deletingId === transaction.id}
                  className={`${dangerButtonClass} px-2 py-1 text-xs`}
                >
                  {deletingId === transaction.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
