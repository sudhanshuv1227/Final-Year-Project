const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const User = require('../models/User');
const { sendEmail } = require('../utils/emailService');
const { startOfMonth, endOfMonth, subMonths, startOfDay, endOfDay } = require('date-fns');

// Helper: Get transactions for a specific month
const getMonthTransactions = async (userId, monthsAgo = 0) => {
  const date = subMonths(new Date(), monthsAgo);
  const start = startOfMonth(date);
  const end = endOfMonth(date);

  return await Transaction.find({
    user: userId,
    date: { $gte: start, $lte: end }
  }).populate('category');
};

// Helper: Calculate category expenses for a month
const getCategoryExpenses = (transactions) => {
  const categoryMap = {};
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const catId = t.category?._id?.toString();
      const catName = t.category?.name || 'Uncategorized';
      if (!categoryMap[catId]) {
        categoryMap[catId] = { id: catId, name: catName, total: 0 };
      }
      categoryMap[catId].total += t.amount;
    });
  return categoryMap;
};

// Helper: Calculate income/expense totals
const calculateTotals = (transactions) => {
  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  return { income, expenses };
};

// RULE 1: Overspending Spike Detection
const checkOverspendingSpike = async (userId) => {
  try {
    const alerts = [];
    
    // Get transactions for current month and last 3 months
    const currentMonth = await getMonthTransactions(userId, 0);
    const month1 = await getMonthTransactions(userId, 1);
    const month2 = await getMonthTransactions(userId, 2);
    const month3 = await getMonthTransactions(userId, 3);

    const currentExpenses = getCategoryExpenses(currentMonth);
    const lastMonthsExpenses = [
      getCategoryExpenses(month1),
      getCategoryExpenses(month2),
      getCategoryExpenses(month3)
    ];

    // Check each category
    Object.keys(currentExpenses).forEach(catId => {
      const current = currentExpenses[catId].total;
      
      // Calculate average of last 3 months for this category
      const lastThreeMonthsTotal = lastMonthsExpenses.reduce((sum, monthData) => {
        return sum + (monthData[catId]?.total || 0);
      }, 0);
      
      const average = lastThreeMonthsTotal / 3;
      
      // Alert if current > 2x average
      if (average > 0 && current > 2 * average) {
        alerts.push({
          type: 'overspending_spike',
          severity: 'high',
          category: currentExpenses[catId].name,
          message: `⚠️ Overspending Alert: Your ${currentExpenses[catId].name} spending this month (₹${current.toFixed(2)}) is more than double your 3-month average (₹${average.toFixed(2)})`,
          details: {
            currentAmount: current,
            averageAmount: average,
            increase: ((current - average) / average * 100).toFixed(1)
          }
        });
      }
    });

    return alerts;
  } catch (error) {
    console.error('Error checking overspending spike:', error);
    return [];
  }
};

// RULE 2: Budget Violation Pattern
const checkBudgetViolationPattern = async (userId) => {
  try {
    const alerts = [];
    const budgets = await Budget.find({ user: userId }).populate('category');

    for (const budget of budgets) {
      let consecutiveViolations = 0;
      
      // Check last 3 periods
      for (let i = 0; i < 3; i++) {
        const transactions = await getMonthTransactions(userId, i);
        const categoryExpenses = getCategoryExpenses(transactions);
        const spent = categoryExpenses[budget.category._id.toString()]?.total || 0;
        
        if (spent > budget.amount) {
          consecutiveViolations++;
        } else {
          break; // Stop if pattern breaks
        }
      }

      // Alert if exceeded for 3 consecutive periods
      if (consecutiveViolations >= 3) {
        alerts.push({
          type: 'budget_violation_pattern',
          severity: 'critical',
          category: budget.category.name,
          message: `🚨 Budget Pattern Alert: You've exceeded your ${budget.category.name} budget for 3 consecutive months. Consider revising your budget or adjusting spending habits.`,
          details: {
            budgetAmount: budget.amount,
            consecutiveViolations: consecutiveViolations,
            suggestion: 'Consider increasing budget by 20-30% or reducing spending'
          }
        });
      }
    }

    return alerts;
  } catch (error) {
    console.error('Error checking budget violation pattern:', error);
    return [];
  }
};

// RULE 3: Low Savings Warning
const checkLowSavingsRate = async (userId) => {
  try {
    const alerts = [];
    let lowSavingsMonths = 0;

    // Check last 2 months
    for (let i = 0; i < 2; i++) {
      const transactions = await getMonthTransactions(userId, i);
      const { income, expenses } = calculateTotals(transactions);
      
      const savings = income - expenses;
      const savingsRate = income > 0 ? (savings / income) * 100 : 0;
      
      if (savingsRate < 10) {
        lowSavingsMonths++;
      }
    }

    // Alert if savings rate < 10% for 2 consecutive months
    if (lowSavingsMonths === 2) {
      const currentMonth = await getMonthTransactions(userId, 0);
      const { income, expenses } = calculateTotals(currentMonth);
      const currentSavingsRate = income > 0 ? ((income - expenses) / income * 100) : 0;

      alerts.push({
        type: 'low_savings_warning',
        severity: 'warning',
        message: `💰 Low Savings Alert: Your savings rate has been below 10% for 2 consecutive months. Current rate: ${currentSavingsRate.toFixed(1)}%`,
        details: {
          currentSavingsRate: currentSavingsRate.toFixed(1),
          recommendation: 'Financial experts recommend saving at least 20% of your income',
          tips: [
            'Review and cut unnecessary expenses',
            'Set up automatic savings transfers',
            'Look for areas to reduce spending'
          ]
        }
      });
    }

    return alerts;
  } catch (error) {
    console.error('Error checking low savings rate:', error);
    return [];
  }
};

// RULE 4: Income Drop Detection
const checkIncomeDropDetection = async (userId) => {
  try {
    const alerts = [];

    const currentMonth = await getMonthTransactions(userId, 0);
    const lastMonth = await getMonthTransactions(userId, 1);

    const currentIncome = currentMonth.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const lastIncome = lastMonth.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);

    // Alert if income drops > 25%
    if (lastIncome > 0) {
      const dropPercentage = ((lastIncome - currentIncome) / lastIncome) * 100;
      
      if (dropPercentage > 25) {
        alerts.push({
          type: 'income_drop_detection',
          severity: 'critical',
          message: `📉 Income Drop Alert: Your income has decreased by ${dropPercentage.toFixed(1)}% compared to last month`,
          details: {
            lastMonthIncome: lastIncome,
            currentMonthIncome: currentIncome,
            dropAmount: lastIncome - currentIncome,
            dropPercentage: dropPercentage.toFixed(1),
            recommendation: 'Review your budget and consider reducing non-essential expenses'
          }
        });
      }
    }

    return alerts;
  } catch (error) {
    console.error('Error checking income drop:', error);
    return [];
  }
};

// RULE 5: Unusual Transaction Pattern (Bonus)
const checkUnusualTransactionPattern = async (userId) => {
  try {
    const alerts = [];
    const today = new Date();
    const todayTransactions = await Transaction.find({
      user: userId,
      date: { $gte: startOfDay(today), $lte: endOfDay(today) }
    }).populate('category');

    // Check for high-value transactions (> average transaction * 5)
    const last30Days = await Transaction.find({
      user: userId,
      date: { $gte: subMonths(today, 1) }
    });

    if (last30Days.length > 0) {
      const avgTransaction = last30Days.reduce((sum, t) => sum + t.amount, 0) / last30Days.length;
      
      const unusualTransactions = todayTransactions.filter(t => t.amount > avgTransaction * 5);
      
      if (unusualTransactions.length > 0) {
        unusualTransactions.forEach(t => {
          alerts.push({
            type: 'unusual_transaction',
            severity: 'info',
            category: t.category?.name,
            message: `💳 Unusual Transaction: A ${t.type} of ₹${t.amount.toFixed(2)} was recorded today - significantly higher than your typical transactions`,
            details: {
              transactionAmount: t.amount,
              averageAmount: avgTransaction.toFixed(2),
              description: t.description
            }
          });
        });
      }
    }

    return alerts;
  } catch (error) {
    console.error('Error checking unusual transaction pattern:', error);
    return [];
  }
};

// Main function to check all alerts for a user
const checkAllAlerts = async (userId) => {
  try {
    const allAlerts = [];

    // Run all checks
    const overspendingAlerts = await checkOverspendingSpike(userId);
    const budgetViolationAlerts = await checkBudgetViolationPattern(userId);
    const lowSavingsAlerts = await checkLowSavingsRate(userId);
    const incomeDropAlerts = await checkIncomeDropDetection(userId);
    const unusualTransactionAlerts = await checkUnusualTransactionPattern(userId);

    allAlerts.push(
      ...overspendingAlerts,
      ...budgetViolationAlerts,
      ...lowSavingsAlerts,
      ...incomeDropAlerts,
      ...unusualTransactionAlerts
    );

    return allAlerts;
  } catch (error) {
    console.error('Error checking all alerts:', error);
    return [];
  }
};

// Send alert email to user
const sendAlertEmail = async (userId, alerts) => {
  try {
    if (alerts.length === 0) return;

    const user = await User.findById(userId);
    if (!user) return;

    // Filter alerts based on user's email preferences
    const filteredAlerts = alerts.filter(alert => {
      const preferences = user.emailPreferences || {};
      
      // Map alert types to preference keys
      const alertTypeMap = {
        'overspending_spike': 'overspendingAlert',
        'budget_violation_pattern': 'budgetWarning',
        'low_savings_warning': 'inactivityReminder',
        'income_drop_detection': 'overspendingAlert',
        'unusual_transaction': 'budgetWarning'
      };
      
      const preferenceKey = alertTypeMap[alert.type];
      return preferences[preferenceKey] !== false; // Default to true if not set
    });

    if (filteredAlerts.length === 0) return;

    if (filteredAlerts.length === 0) return;

    const criticalAlerts = filteredAlerts.filter(a => a.severity === 'critical');
    const highAlerts = filteredAlerts.filter(a => a.severity === 'high');
    const warningAlerts = filteredAlerts.filter(a => a.severity === 'warning');

    const alertsHtml = filteredAlerts.map(alert => `
      <div style="padding: 15px; margin: 10px 0; border-left: 4px solid ${
        alert.severity === 'critical' ? '#dc2626' : 
        alert.severity === 'high' ? '#f59e0b' : 
        alert.severity === 'warning' ? '#fbbf24' : '#3b82f6'
      }; background: #f9fafb; border-radius: 4px;">
        <h3 style="margin: 0 0 10px 0; color: #111827;">${alert.message}</h3>
        ${alert.category ? `<p style="margin: 5px 0;"><strong>Category:</strong> ${alert.category}</p>` : ''}
        ${alert.details ? `<p style="margin: 5px 0; color: #6b7280; font-size: 14px;">${JSON.stringify(alert.details, null, 2).replace(/[{}"]/g, '').replace(/,/g, '<br>')}</p>` : ''}
      </div>
    `).join('');

    await sendEmail(
      user.email,
      {
        subject: '🚨 Smart Financial Alerts - Action Required',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #111827;">Smart Financial Alerts</h1>
            <p>Hello ${user.name},</p>
            <p>Our smart alert system has detected some patterns in your financial behavior that require your attention:</p>
            
            ${criticalAlerts.length > 0 ? `<h2 style="color: #dc2626;">🚨 Critical Alerts (${criticalAlerts.length})</h2>` : ''}
            ${highAlerts.length > 0 ? `<h2 style="color: #f59e0b;">⚠️ High Priority (${highAlerts.length})</h2>` : ''}
            ${warningAlerts.length > 0 ? `<h2 style="color: #fbbf24;">💡 Warnings (${warningAlerts.length})</h2>` : ''}
            
            ${alertsHtml}
            
            <div style="margin-top: 30px; padding: 15px; background: #eff6ff; border-radius: 8px;">
              <h3 style="margin: 0 0 10px 0;">📊 Quick Actions:</h3>
              <ul style="margin: 10px 0; padding-left: 20px;">
                <li>Review your budget allocations</li>
                <li>Identify areas to reduce spending</li>
                <li>Set up savings goals</li>
                <li>Track your spending more closely</li>
              </ul>
            </div>
            
            <p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
              This is an automated alert from your Personal Finance Manager. You can manage your notification preferences in your profile settings.
            </p>
          </div>
        `
      }
    );
  } catch (error) {
    console.error('Error sending alert email:', error);
  }
};

// Check alerts for all users (for cron job)
const checkAlertsForAllUsers = async () => {
  try {
    const users = await User.find({});
    
    for (const user of users) {
      const alerts = await checkAllAlerts(user._id);
      
      if (alerts.length > 0) {
        console.log(`Found ${alerts.length} alerts for user ${user.email}`);
        await sendAlertEmail(user._id, alerts);
      }
    }
  } catch (error) {
    console.error('Error checking alerts for all users:', error);
  }
};

module.exports = {
  checkAllAlerts,
  checkOverspendingSpike,
  checkBudgetViolationPattern,
  checkLowSavingsRate,
  checkIncomeDropDetection,
  checkUnusualTransactionPattern,
  sendAlertEmail,
  checkAlertsForAllUsers
};
