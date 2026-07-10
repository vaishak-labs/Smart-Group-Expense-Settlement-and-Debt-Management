const expenseService = require('../services/expenseService');
const Group = require('../models/Group');

/**
 * @desc    Create new expense
 * @route   POST /api/v1/expenses
 * @access  Private
 */
const addExpense = async (req, res, next) => {
  try {
    const { groupId } = req.body;
    const group = await Group.findById(groupId);
    
    if (!group) {
      res.status(404);
      throw new Error('Group not found');
    }

    // Check if user is a member of the group
    if (!group.members.some(member => member.toString() === req.user._id.toString())) {
      res.status(403);
      throw new Error('Not authorized to access this group');
    }

    // Override paidBy with authenticated user
    req.body.paidBy = req.user._id;

    // If participants array is missing or empty, split equally among all members
    if (!req.body.participants || req.body.participants.length === 0) {
      const splitAmount = req.body.amount / group.members.length;
      req.body.participants = group.members.map(memberId => ({
        user: memberId,
        share: splitAmount
      }));
    }

    const expense = await expenseService.createExpense(req.body);
    res.status(201).json({
      success: true,
      data: expense,
    });
  } catch (error) {
    next(error); // Pass to global error handler
  }
};

/**
 * @desc    Get all expenses for a group
 * @route   GET /api/v1/expenses/group/:groupId
 * @access  Private
 */
const getGroupExpenses = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const group = await Group.findById(groupId);
    
    if (!group) {
      res.status(404);
      throw new Error('Group not found');
    }

    // Check if user is a member of the group
    if (!group.members.some(member => member.toString() === req.user._id.toString())) {
      res.status(403);
      throw new Error('Not authorized to access this group');
    }

    const expenses = await expenseService.getExpensesByGroupId(groupId);

    res.status(200).json({
      success: true,
      data: expenses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an expense
 * @route   DELETE /api/v1/expenses/:id
 * @access  Private
 */
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await expenseService.getExpenseById(req.params.id);

    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }

    const group = await Group.findById(expense.groupId);

    if (!group) {
      res.status(404);
      throw new Error('Group not found');
    }

    const isMember = group.members.some((member) => member.toString() === req.user._id.toString());
    if (!isMember) {
      res.status(403);
      throw new Error('Not authorized to access this group');
    }

    const isGroupCreator = group.createdBy && group.createdBy.toString() === req.user._id.toString();
    const isExpensePayer = expense.paidBy && expense.paidBy._id.toString() === req.user._id.toString();

    if (!isGroupCreator && !isExpensePayer) {
      res.status(403);
      throw new Error('Only the group creator or expense payer can delete this expense');
    }

    await expenseService.deleteExpenseById(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Expense deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Record a settlement payment between two users
 * @route   POST /api/v1/expenses/settle
 * @access  Private
 */
const recordSettlement = async (req, res, next) => {
  try {
    const { groupId, from, to, amount } = req.body;
    
    const group = await Group.findById(groupId);
    if (!group) {
      res.status(404);
      throw new Error('Group not found');
    }

    // Check if user is a member of the group
    if (!group.members.some(member => member.toString() === req.user._id.toString())) {
      res.status(403);
      throw new Error('Not authorized to access this group');
    }

    // Ensure the authenticated user is either the sender or the receiver
    if (req.user._id.toString() !== from && req.user._id.toString() !== to) {
      res.status(403);
      throw new Error('You can only record settlements that you are a part of');
    }

    // Create a special expense to balance the debt
    // "from" pays the "amount", and "to" consumes the entire "amount"
    const settlementData = {
      title: 'Settlement Payment',
      amount: Number(amount),
      paidBy: from,
      groupId: groupId,
      participants: [{ user: to, share: Number(amount) }],
      createdFor: req.user._id // Track who created it if needed
    };

    const expense = await expenseService.createExpense(settlementData);
    
    res.status(201).json({
      success: true,
      data: expense,
      message: 'Settlement recorded successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addExpense,
  getGroupExpenses,
  deleteExpense,
  recordSettlement,
};
