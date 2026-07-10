const express = require('express');
const router = express.Router();
const { addExpense, getGroupExpenses, deleteExpense, recordSettlement } = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

// Route: /api/v1/expenses
router.post('/', protect, addExpense);
router.post('/settle', protect, recordSettlement);
router.get('/group/:groupId', protect, getGroupExpenses);
router.delete('/:id', protect, deleteExpense);

module.exports = router;
