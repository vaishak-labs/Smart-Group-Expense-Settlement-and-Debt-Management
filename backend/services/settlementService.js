const Expense = require('../models/Expense');

/**
 * Service to handle debt optimization algorithms for a group
 */
const calculateOptimizedSettlement = async (groupId) => {
  // Fetch all expenses for the group
  const expenses = await Expense.find({ groupId });

  if (!expenses || expenses.length === 0) {
    return [];
  }

  // Step 1: Calculate Net Balances for each user
  const balances = {}; // { userId: netBalance }

  expenses.forEach(expense => {
    const paidByStr = expense.paidBy.toString();
    
    // Payer gets back the amount they paid
    balances[paidByStr] = (balances[paidByStr] || 0) + expense.amount;

    // Participants owe their specific share
    expense.participants.forEach(p => {
      const participantStr = p.user.toString();
      balances[participantStr] = (balances[participantStr] || 0) - p.share;
    });
  });

  // Step 2: Separate users into Debtors (negative balance) and Creditors (positive balance)
  let debtors = [];
  let creditors = [];

  for (const [user, balance] of Object.entries(balances)) {
    // Round to 2 decimal places to avoid floating point issues
    const roundedBalance = Math.round(balance * 100) / 100;
    
    if (roundedBalance < 0) {
      debtors.push({ user, amount: Math.abs(roundedBalance) }); // Store as positive amount they owe
    } else if (roundedBalance > 0) {
      creditors.push({ user, amount: roundedBalance }); // Amount they are owed
    }
  }

  // Step 3: Optimize transactions (Greedy Approach)
  // Sort descending to match largest debtors with largest creditors first
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let i = 0; // Debtors pointer
  let j = 0; // Creditors pointer

  // Step 4: Settle balances greedily
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    // Find the maximum amount we can settle between these two users
    const settledAmount = Math.min(debtor.amount, creditor.amount);

    transactions.push({
      from: debtor.user,
      to: creditor.user,
      amount: Math.round(settledAmount * 100) / 100
    });

    // Update the remaining balances
    debtor.amount -= settledAmount;
    creditor.amount -= settledAmount;

    // If a user's balance is settled (close to 0 due to float math), move to the next person
    if (Math.abs(debtor.amount) < 0.01) i++;
    if (Math.abs(creditor.amount) < 0.01) j++;
  }

  return transactions;
};

module.exports = {
  calculateOptimizedSettlement,
};
