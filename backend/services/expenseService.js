const Expense = require('../models/Expense');
const debtCalculator = require('../utils/debtCalculator');

/**
 * Service to handle expense creation and debt calculation
 */
const createExpense = async (expenseData) => {
  // 1. Validate data
  if (!expenseData.amount || !expenseData.paidBy) {
    throw new Error('Invalid expense data');
  }

  // 2. Save the expense
  const expense = await Expense.create(expenseData);

  // 3. (Optional) Trigger recalculation of group debts here
  // const groupDebts = await debtCalculator.recalculate(expenseData.groupId);

  return expense;
};

const getExpensesByGroupId = async (groupId) => {
  return await Expense.find({ groupId })
    .populate('paidBy', 'name email')
    .sort({ createdAt: -1 });
};

const getExpenseById = async (expenseId) => {
  return Expense.findById(expenseId).populate('paidBy', 'name email');
};

const deleteExpenseById = async (expenseId) => {
  return Expense.findByIdAndDelete(expenseId);
};

module.exports = {
  createExpense,
  getExpensesByGroupId,
  getExpenseById,
  deleteExpenseById,
};
