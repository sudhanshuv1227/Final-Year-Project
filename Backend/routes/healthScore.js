const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');
const { subMonths } = require('date-fns');

// @route   GET /api/health-score
// @desc    Calculate user's financial health score
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get date ranges
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const threeMonthsAgo = subMonths(new Date(), 3);

    // Fetch all required data
    const [currentMonthTransactions, lastMonthTransactions, recentTransactions, budgets, goals] = await Promise.all([
      Transaction.find({ user: userId, date: { $gte: startOfMonth } }),
      Transaction.find({ user: userId, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
      Transaction.find({ user: userId, date: { $gte: threeMonthsAgo } }),
      Budget.find({ user: userId }).populate('category'),
      Goal.find({ user: userId, status: 'active' })
    ]);

    // 1. SAVINGS RATE (20 points)
    // Formula: (Income - Expenses) / Income * 100
    const currentIncome = currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const currentExpenses = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    let savingsRateScore = 0;
    if (currentIncome > 0) {
      const savingsRate = ((currentIncome - currentExpenses) / currentIncome) * 100;
      // 30% or more savings = 20 points
      // 20-29% = 15 points
      // 10-19% = 10 points
      // 1-9% = 5 points
      // 0 or negative = 0 points
      if (savingsRate >= 30) savingsRateScore = 20;
      else if (savingsRate >= 20) savingsRateScore = 15;
      else if (savingsRate >= 10) savingsRateScore = 10;
      else if (savingsRate > 0) savingsRateScore = 5;
    }

    // 2. BUDGET DISCIPLINE (20 points)
    // Formula: Average of budgets not exceeded
    let budgetDisciplineScore = 0;
    if (budgets.length > 0) {
      let budgetsWithinLimit = 0;
      
      for (const budget of budgets) {
        const spent = currentMonthTransactions
          .filter(t => t.type === 'expense' && t.category && t.category.toString() === budget.category._id.toString())
          .reduce((sum, t) => sum + t.amount, 0);
        
        const percentageUsed = (spent / budget.amount) * 100;
        
        if (percentageUsed <= 100) budgetsWithinLimit++;
      }
      
      const disciplineRate = (budgetsWithinLimit / budgets.length) * 100;
      budgetDisciplineScore = Math.round((disciplineRate / 100) * 20);
    } else {
      // No budgets set = 10 points (neutral)
      budgetDisciplineScore = 10;
    }

    // 3. EXPENSE STABILITY (20 points)
    // Compare current month to last month - less variance is better
    const lastMonthExpenses = lastMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    let expenseStabilityScore = 0;
    if (lastMonthExpenses > 0 && currentExpenses > 0) {
      const variance = Math.abs(currentExpenses - lastMonthExpenses) / lastMonthExpenses * 100;
      // Less than 10% variance = 20 points
      // 10-20% variance = 15 points
      // 20-30% variance = 10 points
      // 30-50% variance = 5 points
      // More than 50% variance = 0 points
      if (variance < 10) expenseStabilityScore = 20;
      else if (variance < 20) expenseStabilityScore = 15;
      else if (variance < 30) expenseStabilityScore = 10;
      else if (variance < 50) expenseStabilityScore = 5;
    } else if (currentExpenses === 0 && lastMonthExpenses === 0) {
      expenseStabilityScore = 20; // Perfect stability (no expenses)
    } else {
      expenseStabilityScore = 10; // No data for one month
    }

    // 4. GOAL PROGRESS (20 points)
    // Average progress of all active goals
    let goalProgressScore = 0;
    if (goals.length > 0) {
      const totalProgress = goals.reduce((sum, goal) => {
        const progress = (goal.currentAmount / goal.targetAmount) * 100;
        return sum + Math.min(progress, 100);
      }, 0);
      
      const averageProgress = totalProgress / goals.length;
      goalProgressScore = Math.round((averageProgress / 100) * 20);
    } else {
      // No goals = 10 points (neutral)
      goalProgressScore = 10;
    }

    // 5. INCOME VS EXPENSE RATIO (20 points)
    // Healthy ratio is income > expenses
    let incomeExpenseScore = 0;
    if (currentIncome > 0) {
      const ratio = currentExpenses / currentIncome;
      // Expenses < 50% of income = 20 points
      // Expenses 50-70% = 15 points
      // Expenses 70-90% = 10 points
      // Expenses 90-100% = 5 points
      // Expenses > 100% = 0 points
      if (ratio < 0.5) incomeExpenseScore = 20;
      else if (ratio < 0.7) incomeExpenseScore = 15;
      else if (ratio < 0.9) incomeExpenseScore = 10;
      else if (ratio <= 1.0) incomeExpenseScore = 5;
    }

    // CALCULATE TOTAL SCORE
    const totalScore = savingsRateScore + budgetDisciplineScore + expenseStabilityScore + goalProgressScore + incomeExpenseScore;

    // CLASSIFY HEALTH STATUS
    let status, statusColor, statusMessage;
    if (totalScore >= 80) {
      status = 'Healthy';
      statusColor = 'green';
      statusMessage = 'Excellent financial health! Keep up the great work.';
    } else if (totalScore >= 60) {
      status = 'Needs Attention';
      statusColor = 'yellow';
      statusMessage = 'Your finances need some attention. Focus on improving your weaker areas.';
    } else {
      status = 'At Risk';
      statusColor = 'red';
      statusMessage = 'Your financial health needs urgent attention. Consider reviewing your spending habits.';
    }

    // PREPARE DETAILED BREAKDOWN
    const breakdown = {
      savingsRate: {
        score: savingsRateScore,
        maxScore: 20,
        percentage: Math.round((savingsRateScore / 20) * 100),
        value: currentIncome > 0 ? Math.round(((currentIncome - currentExpenses) / currentIncome) * 100) : 0,
        label: 'Savings Rate'
      },
      budgetDiscipline: {
        score: budgetDisciplineScore,
        maxScore: 20,
        percentage: Math.round((budgetDisciplineScore / 20) * 100),
        value: budgets.length,
        label: 'Budget Discipline'
      },
      expenseStability: {
        score: expenseStabilityScore,
        maxScore: 20,
        percentage: Math.round((expenseStabilityScore / 20) * 100),
        value: lastMonthExpenses > 0 ? Math.round(Math.abs(currentExpenses - lastMonthExpenses) / lastMonthExpenses * 100) : 0,
        label: 'Expense Stability'
      },
      goalProgress: {
        score: goalProgressScore,
        maxScore: 20,
        percentage: Math.round((goalProgressScore / 20) * 100),
        value: goals.length > 0 ? Math.round(goals.reduce((sum, g) => sum + Math.min((g.currentAmount / g.targetAmount) * 100, 100), 0) / goals.length) : 0,
        label: 'Goal Progress'
      },
      incomeExpenseRatio: {
        score: incomeExpenseScore,
        maxScore: 20,
        percentage: Math.round((incomeExpenseScore / 20) * 100),
        value: currentIncome > 0 ? Math.round((currentExpenses / currentIncome) * 100) : 0,
        label: 'Income vs Expense'
      }
    };

    // RECOMMENDATIONS
    const recommendations = [];
    
    if (savingsRateScore < 15) {
      recommendations.push('💰 Increase your savings rate by reducing unnecessary expenses');
    }
    if (budgetDisciplineScore < 15) {
      recommendations.push('📊 Stay within your budget limits to improve financial discipline');
    }
    if (expenseStabilityScore < 15) {
      recommendations.push('📉 Try to maintain consistent spending patterns each month');
    }
    if (goalProgressScore < 15) {
      recommendations.push('🎯 Make regular contributions to your savings goals');
    }
    if (incomeExpenseScore < 15) {
      recommendations.push('💸 Reduce expenses or find ways to increase your income');
    }

    if (recommendations.length === 0) {
      recommendations.push('✨ Excellent! You\'re doing great. Keep maintaining these healthy habits.');
    }

    res.json({
      score: totalScore,
      maxScore: 100,
      percentage: totalScore,
      status,
      statusColor,
      statusMessage,
      breakdown,
      recommendations,
      calculatedAt: new Date()
    });

  } catch (error) {
    console.error('Error calculating health score:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
