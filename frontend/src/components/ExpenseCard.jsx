import React from 'react';
import { ReceiptText, Trash2, UserRound } from 'lucide-react';
import { formatCurrency, formatDate, getPersonLabel } from '../utils/format';

const ExpenseCard = ({ expense, canDelete = false, isDeleting = false, onDelete }) => {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white/85 p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-[var(--color-accent)]">
            <ReceiptText size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{expense.title}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <UserRound size={14} />
                Paid by {getPersonLabel(expense.paidBy, 'Unknown member')}
              </span>
              <span>{formatDate(expense.createdAt)}</span>
            </div>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="section-title">Amount</p>
          <strong className="mt-2 block text-2xl font-black text-slate-900">{formatCurrency(expense.amount)}</strong>
          {canDelete ? (
            <button
              type="button"
              onClick={() => onDelete?.(expense)}
              disabled={isDeleting}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 size={14} />
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ExpenseCard;
