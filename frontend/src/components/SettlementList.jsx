import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { formatCurrency, getPersonLabel } from '../utils/format';
import { expenseService } from '../services/api';
import toast from 'react-hot-toast';

const SettlementList = ({ settlements, groupId, currentUser, onSettled }) => {
  const [settlingIndex, setSettlingIndex] = useState(null);

  if (!settlements || settlements.length === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center">
        <h3 className="text-xl font-bold text-slate-900">Everyone is settled up</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">No transfers are needed right now.</p>
      </div>
    );
  }

  const handleRecordPayment = async (idx, settlement) => {
    setSettlingIndex(idx);
    try {
      await expenseService.settle({
        groupId,
        from: settlement.from,
        to: settlement.to,
        amount: settlement.amount
      });
      toast.success('Payment recorded successfully');
      if (onSettled) onSettled();
    } catch (error) {
      console.error('Failed to record settlement', error);
      toast.error(error.response?.data?.message || 'Failed to record payment');
    } finally {
      setSettlingIndex(null);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">Optimized Transactions</h3>
      {settlements.map((settlement, idx) => {
        const canSettle = currentUser && (currentUser._id === settlement.from || currentUser._id === settlement.to);
        const isSettling = settlingIndex === idx;

        return (
          <div key={idx} className="flex flex-col justify-between gap-4 rounded-[24px] border border-slate-200 bg-white/85 p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                {getPersonLabel(settlement.from)}
              </span>
              <ArrowRight size={16} className="text-slate-400" />
              <span className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                {getPersonLabel(settlement.to)}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-lg font-bold text-[var(--color-accent)]">{formatCurrency(settlement.amount)}</div>
              {canSettle && (
                <button 
                  onClick={() => handleRecordPayment(idx, settlement)}
                  disabled={isSettling}
                  className="btn-secondary !px-3 !py-2 !text-xs whitespace-nowrap"
                >
                  <Check size={14} className="mr-1 inline" />
                  {isSettling ? 'Recording...' : 'Record Payment'}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SettlementList;
