import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { expenseService } from '../services/api';

const getErrorMessage = (error) => {
  const apiMessage = error.response?.data?.message;
  if (apiMessage) {
    return apiMessage;
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Cannot reach the backend API. Check that the server is running on port 5000.';
  }

  return 'Failed to add expense';
};

const ExpenseForm = ({ groupId, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!title.trim()) {
      setSubmitError('Expense title is required.');
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setSubmitError('Enter an amount greater than 0.');
      return;
    }

    setLoading(true);

    try {
      await expenseService.addExpense({
        groupId,
        title: title.trim(),
        amount: Number(amount),
        participants: [],
      });
      toast.success('Expense added');
      setTitle('');
      setAmount('');
      onSuccess();
    } catch (error) {
      console.error('Failed to add expense', error);
      const message = getErrorMessage(error);
      setSubmitError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-[1fr_180px_auto] md:items-end">
      <div className="flex-1">
        <label className="mb-2 block text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Expense Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Dinner, Taxi"
          className="field"
          required
        />
      </div>
      <div className="w-full md:w-auto">
        <label className="mb-2 block text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Amount (INR)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          className="field"
          min="0"
          step="0.01"
          required
        />
      </div>
      {submitError && (
        <div className="md:col-span-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {submitError}
        </div>
      )}
      <button type="submit" disabled={loading} className="btn-primary h-[54px]">
        {loading ? 'Adding...' : 'Submit'}
      </button>
    </form>
  );
};

export default ExpenseForm;
