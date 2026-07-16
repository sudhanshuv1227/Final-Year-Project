const cron = require('node-cron');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');
const { sendEmail, emailTemplates } = require('../utils/emailService');
const { checkAlertsForAllUsers } = require('./smartAlerts');

// Helper function to get user's currency symbol
const getCurrencySymbol = (currency) => {
  const symbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
    JPY: '¥',
  };
  return symbols[currency] || '$';
};

// Calculate stats for a user
const calculateUserStats = async (userId) => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const transactions = await Transaction.find({
    user: userId,
    date: { $gte: startOfMonth },
  });

  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return { income, expenses, balance: income - expenses, transactions };
};

// Calculate weekly stats
const calculateWeeklyStats = async (userId) => {
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - 7);
  startOfWeek.setHours(0, 0, 0, 0);

  const transactions = await Transaction.find({
    user: userId,
    date: { $gte: startOfWeek },
  }).populate('category');

  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Find top category
  const categoryTotals = {};
  transactions
    .filter((t) => t.type === 'expense' && t.category)
    .forEach((t) => {
      const catName = t.category.name;
      categoryTotals[catName] = (categoryTotals[catName] || 0) + t.amount;
    });

  const topCategory = Object.keys(categoryTotals).reduce(
    (a, b) => (categoryTotals[a] > categoryTotals[b] ? a : b),
    null
  );

  return {
    income,
    expenses,
    transactionCount: transactions.length,
    topCategory,
  };
};

// Daily reminder to add transactions (9 AM every day)
const dailyTransactionReminder = cron.schedule('0 9 * * *', async () => {
  console.log('Running daily transaction reminder...');
  try {
    const users = await User.find({ 'emailPreferences.dailyReminder': true });

    for (const user of users) {
      const template = emailTemplates.dailyReminder(user.name);
      await sendEmail(user.email, template);
    }

    console.log(`Daily reminders sent to ${users.length} users`);
  } catch (error) {
    console.error('Error sending daily reminders:', error);
  }
}, {
  scheduled: false,
});

// Check for overspending (6 PM every day)
const overspendingCheck = cron.schedule('0 18 * * *', async () => {
  console.log('Running overspending check...');
  try {
    const users = await User.find({ 'emailPreferences.overspendingAlert': true });

    for (const user of users) {
      const stats = await calculateUserStats(user._id);

      if (stats.expenses > stats.income && stats.income > 0) {
        const currencySymbol = getCurrencySymbol(user.currency);
        const difference = stats.expenses - stats.income;
        const template = emailTemplates.overspendingAlert(
          user.name,
          stats.income,
          stats.expenses,
          difference,
          currencySymbol
        );
        await sendEmail(user.email, template);
      }
    }

    console.log('Overspending check completed');
  } catch (error) {
    console.error('Error in overspending check:', error);
  }
}, {
  scheduled: false,
});

// Budget warning check (12 PM every day)
const budgetWarningCheck = cron.schedule('0 12 * * *', async () => {
  console.log('Running budget warning check...');
  try {
    const users = await User.find({ 'emailPreferences.budgetWarning': true });

    for (const user of users) {
      const budgets = await Budget.find({ user: user._id }).populate('category');
      const currencySymbol = getCurrencySymbol(user.currency);

      for (const budget of budgets) {
        const now = new Date();
        if (now >= budget.startDate && now <= budget.endDate) {
          const spent = await Transaction.aggregate([
            {
              $match: {
                user: user._id,
                category: budget.category._id,
                type: 'expense',
                date: { $gte: budget.startDate, $lte: budget.endDate },
              },
            },
            {
              $group: {
                _id: null,
                total: { $sum: '$amount' },
              },
            },
          ]);

          const spentAmount = spent[0]?.total || 0;
          const percentage = Math.round((spentAmount / budget.amount) * 100);

          // Send warning at 80%, 90%, and 100%
          if (
            percentage >= 80 &&
            (percentage === 80 || percentage === 90 || percentage === 100)
          ) {
            const template = emailTemplates.budgetLimitWarning(
              user.name,
              budget.category.name,
              spentAmount,
              budget.amount,
              percentage,
              currencySymbol
            );
            await sendEmail(user.email, template);
          }
        }
      }
    }

    console.log('Budget warning check completed');
  } catch (error) {
    console.error('Error in budget warning check:', error);
  }
}, {
  scheduled: false,
});

// Goal milestone check (3 PM every day)
const goalMilestoneCheck = cron.schedule('0 15 * * *', async () => {
  console.log('Running goal milestone check...');
  try {
    const users = await User.find({ 'emailPreferences.goalMilestone': true });

    for (const user of users) {
      const goals = await Goal.find({ user: user._id, status: 'active' });
      const currencySymbol = getCurrencySymbol(user.currency);

      for (const goal of goals) {
        const percentage = Math.round((goal.currentAmount / goal.targetAmount) * 100);

        // Send milestone emails at 25%, 50%, 75%, and 100%
        if (
          percentage === 25 ||
          percentage === 50 ||
          percentage === 75 ||
          percentage === 100
        ) {
          // Check if we haven't sent this milestone email before
          // You might want to add a field to track sent milestones
          const template = emailTemplates.goalMilestone(
            user.name,
            goal.name,
            goal.currentAmount,
            goal.targetAmount,
            percentage,
            currencySymbol
          );
          await sendEmail(user.email, template);
        }
      }
    }

    console.log('Goal milestone check completed');
  } catch (error) {
    console.error('Error in goal milestone check:', error);
  }
}, {
  scheduled: false,
});

// No transaction reminder (8 PM every 3 days)
const noTransactionReminder = cron.schedule('0 20 */3 * *', async () => {
  console.log('Running no transaction reminder...');
  try {
    const users = await User.find({ 'emailPreferences.inactivityReminder': true });

    for (const user of users) {
      const lastTransaction = await Transaction.findOne({ user: user._id })
        .sort({ date: -1 })
        .limit(1);

      if (lastTransaction) {
        const daysSince = Math.floor(
          (new Date() - lastTransaction.date) / (1000 * 60 * 60 * 24)
        );

        if (daysSince >= 3) {
          const template = emailTemplates.noTransactionReminder(user.name, daysSince);
          await sendEmail(user.email, template);
        }
      }
    }

    console.log('No transaction reminder completed');
  } catch (error) {
    console.error('Error in no transaction reminder:', error);
  }
}, {
  scheduled: false,
});

// Weekly summary (Monday 10 AM)
const weeklySummary = cron.schedule('0 10 * * 1', async () => {
  console.log('Running weekly summary...');
  try {
    const users = await User.find({ 'emailPreferences.weeklySummary': true });

    for (const user of users) {
      const weekData = await calculateWeeklyStats(user._id);
      const currencySymbol = getCurrencySymbol(user.currency);
      const template = emailTemplates.weeklySummary(user.name, weekData, currencySymbol);
      await sendEmail(user.email, template);
    }

    console.log(`Weekly summaries sent to ${users.length} users`);
  } catch (error) {
    console.error('Error sending weekly summaries:', error);
  }
}, {
  scheduled: false,
});

// Smart Alerts Check (Daily at 11 AM)
const smartAlertsCheck = cron.schedule('0 11 * * *', async () => {
  console.log('Running smart alerts check...');
  try {
    await checkAlertsForAllUsers();
    console.log('Smart alerts check completed');
  } catch (error) {
    console.error('Error in smart alerts check:', error);
  }
}, {
  scheduled: false,
});

// Start all schedulers
const startSchedulers = () => {
  dailyTransactionReminder.start();
  overspendingCheck.start();
  budgetWarningCheck.start();
  goalMilestoneCheck.start();
  noTransactionReminder.start();
  weeklySummary.start();
  smartAlertsCheck.start();
  console.log('✅ All email reminder schedulers started');
};

// Stop all schedulers
const stopSchedulers = () => {
  dailyTransactionReminder.stop();
  overspendingCheck.stop();
  budgetWarningCheck.stop();
  goalMilestoneCheck.stop();
  noTransactionReminder.stop();
  weeklySummary.stop();
  smartAlertsCheck.stop();
  console.log('⏹️ All email reminder schedulers stopped');
};

module.exports = {
  startSchedulers,
  stopSchedulers,
};
