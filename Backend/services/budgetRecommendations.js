const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const Budget = require('../models/Budget');
const { startOfMonth, endOfMonth, subMonths } = require('date-fns');

/**
 * Calculate average spending for a category over the last N months
 */
const calculateAverageSpending = async (userId, categoryId, months = 3) => {
  try {
    const monthlyTotals = [];

    // Get spending for each of the last N months
    for (let i = 0; i < months; i++) {
      const targetDate = subMonths(new Date(), i);
      const startDate = startOfMonth(targetDate);
      const endDate = endOfMonth(targetDate);

      const transactions = await Transaction.find({
        user: userId,
        category: categoryId,
        type: 'expense',
        date: {
          $gte: startDate,
          $lte: endDate
        }
      });

      const total = transactions.reduce((sum, t) => sum + t.amount, 0);
      monthlyTotals.push(total);
    }

    // Calculate average
    const average = monthlyTotals.reduce((sum, val) => sum + val, 0) / months;
    return average;
  } catch (error) {
    console.error('Error calculating average spending:', error);
    return 0;
  }
};

/**
 * Generate budget recommendations for all categories
 * Recommendation = Average of last 3 months + 10% buffer
 */
const generateBudgetRecommendations = async (userId) => {
  try {
    // Get all user's categories
    const categories = await Category.find({ user: userId });

    if (!categories || categories.length === 0) {
      return {
        message: 'No categories found. Create categories first to get recommendations.',
        recommendations: []
      };
    }

    const recommendations = [];

    for (const category of categories) {
      // Calculate 3-month average spending
      const avgSpending = await calculateAverageSpending(userId, category._id, 3);

      // Add 10% buffer
      const recommendedBudget = Math.round(avgSpending * 1.10);

      // Get current budget if exists
      const existingBudget = await Budget.findOne({
        user: userId,
        category: category._id,
        period: 'monthly'
      });

      // Check if user has any spending in this category
      const hasActivity = avgSpending > 0;

      recommendations.push({
        categoryId: category._id,
        categoryName: category.name,
        categoryIcon: category.icon,
        categoryColor: category.color,
        averageSpending: Math.round(avgSpending),
        recommendedBudget: recommendedBudget,
        currentBudget: existingBudget ? existingBudget.amount : 0,
        hasExistingBudget: !!existingBudget,
        hasActivity: hasActivity,
        insight: hasActivity 
          ? `You usually spend ₹${Math.round(avgSpending).toLocaleString()} on ${category.name}. We recommend ₹${recommendedBudget.toLocaleString()}.`
          : `No spending activity in ${category.name} for the last 3 months.`,
        variance: existingBudget 
          ? Math.round(((existingBudget.amount - avgSpending) / avgSpending) * 100)
          : null
      });
    }

    // Sort by average spending (highest first)
    recommendations.sort((a, b) => b.averageSpending - a.averageSpending);

    return {
      message: 'Budget recommendations generated successfully',
      recommendations: recommendations,
      summary: {
        totalCategories: categories.length,
        categoriesWithActivity: recommendations.filter(r => r.hasActivity).length,
        categoriesWithBudgets: recommendations.filter(r => r.hasExistingBudget).length,
        totalRecommendedBudget: recommendations.reduce((sum, r) => sum + r.recommendedBudget, 0)
      }
    };
  } catch (error) {
    console.error('Error generating budget recommendations:', error);
    throw error;
  }
};

/**
 * Check budget adherence - whether user is following the budget
 */
const checkBudgetAdherence = async (userId, categoryId, budgetAmount) => {
  try {
    const currentMonthStart = startOfMonth(new Date());
    const currentMonthEnd = endOfMonth(new Date());

    const transactions = await Transaction.find({
      user: userId,
      category: categoryId,
      type: 'expense',
      date: {
        $gte: currentMonthStart,
        $lte: currentMonthEnd
      }
    });

    const currentSpending = transactions.reduce((sum, t) => sum + t.amount, 0);
    const isFollowing = currentSpending <= budgetAmount;
    const utilizationPercentage = budgetAmount > 0 ? (currentSpending / budgetAmount) * 100 : 0;

    return {
      isFollowing,
      currentSpending: Math.round(currentSpending),
      budgetAmount,
      utilizationPercentage: Math.round(utilizationPercentage),
      remaining: Math.round(budgetAmount - currentSpending),
      status: utilizationPercentage > 100 ? 'exceeded' : utilizationPercentage > 80 ? 'warning' : 'safe'
    };
  } catch (error) {
    console.error('Error checking budget adherence:', error);
    throw error;
  }
};

module.exports = {
  calculateAverageSpending,
  generateBudgetRecommendations,
  checkBudgetAdherence
};
