const Expense = require('../models/Expense');
const mongoose = require('mongoose');

/**
 * Get overall summary of user's spending habits
 */
const getUserAnalyticsSummary = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  // 1. Total Spending (Where user paid)
  const totalSpendingAgg = await Expense.aggregate([
    { $match: { paidBy: userObjectId } },
    { $group: { _id: null, totalAmount: { $sum: "$amount" } } }
  ]);
  const totalSpending = totalSpendingAgg.length > 0 ? totalSpendingAgg[0].totalAmount : 0;

  // 2. Monthly Spending (Bar Chart Data)
  const monthlySpending = await Expense.aggregate([
    { $match: { paidBy: userObjectId } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        amount: { $sum: "$amount" }
      }
    },
    { $sort: { _id: 1 } }, // Sort chronologically
    {
      $project: {
        month: "$_id",
        amount: 1,
        _id: 0
      }
    }
  ]);

  // 3. Spending by Group (Pie Chart Data)
  const groupSpending = await Expense.aggregate([
    { $match: { paidBy: userObjectId } },
    {
      $group: {
        _id: "$groupId",
        amount: { $sum: "$amount" }
      }
    },
    {
      $lookup: {
        from: "groups",
        localField: "_id",
        foreignField: "_id",
        as: "groupDetails"
      }
    },
    { $unwind: "$groupDetails" },
    {
      $project: {
        groupName: "$groupDetails.name",
        amount: 1,
        _id: 0
      }
    }
  ]);

  return {
    totalSpending,
    monthlySpending,
    groupSpending
  };
};

module.exports = {
  getUserAnalyticsSummary,
};
