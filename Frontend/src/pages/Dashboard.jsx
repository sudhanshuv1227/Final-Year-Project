import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { getCurrencySymbol } from '../utils/currency';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { LoadingPage } from '../components/Loading';
import { startOfMonth, endOfMonth, subMonths, parseISO } from 'date-fns';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const Dashboard = () => {
  const { stats, loading, transactions, budgets, goals, dateFilter } = useFinance();
  const { user } = useAuth();
  const currencySymbol = getCurrencySymbol(user?.currency);

  // Calculate month-over-month percentage changes (MUST be before early return)
  const monthComparison = useMemo(() => {
    const currentDate = new Date();
    const currentMonthStart = startOfMonth(currentDate);
    const currentMonthEnd = endOfMonth(currentDate);
    const lastMonthStart = startOfMonth(subMonths(currentDate, 1));
    const lastMonthEnd = endOfMonth(subMonths(currentDate, 1));

    const currentMonthTransactions = transactions.filter(t => {
      const tDate = parseISO(t.date);
      return tDate >= currentMonthStart && tDate <= currentMonthEnd;
    });

    const lastMonthTransactions = transactions.filter(t => {
      const tDate = parseISO(t.date);
      return tDate >= lastMonthStart && tDate <= lastMonthEnd;
    });

    const currentIncome = currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const lastMonthIncome = lastMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const currentExpenses = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const lastMonthExpenses = lastMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Calculate percentage changes
    const incomeChange = lastMonthIncome > 0 
      ? ((currentIncome - lastMonthIncome) / lastMonthIncome * 100).toFixed(1)
      : currentIncome > 0 ? 100 : 0;

    const expensesChange = lastMonthExpenses > 0
      ? ((currentExpenses - lastMonthExpenses) / lastMonthExpenses * 100).toFixed(1)
      : currentExpenses > 0 ? 100 : 0;

    return { incomeChange, expensesChange };
  }, [transactions]);

  if (loading) {
    return <LoadingPage message="Loading your financial overview..." />;
  }

  // Format the date range display
  const getDateRangeText = () => {
    if (dateFilter.period === 'currentMonth') {
      const date = new Date(dateFilter.startDate);
      return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
    return 'Custom Period';
  };

  const recentTransactions = transactions.slice(0, 5);
  const activeBudgets = budgets.slice(0, 3);
  const activeGoals = goals.filter(g => g.status === 'active').slice(0, 3);

  // Prepare chart data
  const expensesByCategory = stats?.categoryBreakdown
    ?.filter(item => item._id.type === 'expense')
    .map((item, index) => ({
      name: item.categoryInfo[0]?.name || 'Unknown',
      value: item.total,
      color: COLORS[index % COLORS.length]
    })) || [];

  return (
    <div className="h-full p-4 sm:p-6 lg:p-8 page-transition overflow-y-auto">
      <div className="w-full max-w-none">
        <div className="mb-6 md:mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 fade-in">Dashboard</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Showing summary for <span className="font-semibold text-primary">{getDateRangeText()}</span>
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 border border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">💰</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Income</div>
            </div>
            <div className="text-3xl font-bold mb-1">{currencySymbol}{stats?.income?.toFixed(2) || '0.00'}</div>
            <div className="text-blue-100 text-sm font-medium">Total Income</div>
            <div className="mt-4 pt-4 border-t border-blue-400/30">
              <div className="flex items-center text-xs text-blue-100">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={monthComparison.incomeChange >= 0 ? "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" : "M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"}/>
                </svg>
                <span>{monthComparison.incomeChange >= 0 ? '+' : ''}{monthComparison.incomeChange}% from last month</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 border border-red-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">💸</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Expenses</div>
            </div>
            <div className="text-3xl font-bold mb-1">{currencySymbol}{stats?.expenses?.toFixed(2) || '0.00'}</div>
            <div className="text-red-100 text-sm font-medium">Total Expenses</div>
            <div className="mt-4 pt-4 border-t border-red-400/30">
              <div className="flex items-center text-xs text-red-100">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={monthComparison.expensesChange >= 0 ? "M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" : "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"}/>
                </svg>
                <span>{monthComparison.expensesChange >= 0 ? '+' : ''}{monthComparison.expensesChange}% from last month</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 border border-green-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">💵</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Balance</div>
            </div>
            <div className="text-3xl font-bold mb-1">{currencySymbol}{stats?.balance?.toFixed(2) || '0.00'}</div>
            <div className="text-green-100 text-sm font-medium">Current Balance</div>
            <div className="mt-4 pt-4 border-t border-green-400/30">
              <div className="flex items-center text-xs text-green-100">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
                <span>Healthy balance</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 border border-purple-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">📊</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Activity</div>
            </div>
            <div className="text-3xl font-bold mb-1">{transactions.length}</div>
            <div className="text-purple-100 text-sm font-medium">Total Transactions</div>
            <div className="mt-4 pt-4 border-t border-purple-400/30">
              <div className="flex items-center text-xs text-purple-100">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <span>{new Date().toLocaleDateString('en-US', { weekday: 'short' })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          {/* Expense Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center text-white text-sm">📊</div>
                Expenses by Category
              </h2>
              <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                {expensesByCategory.length} categories
              </div>
            </div>
            {expensesByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: 'none', 
                      borderRadius: '8px',
                      color: '#f3f4f6'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="text-6xl mb-4 opacity-50">📊</div>
                <p className="text-gray-500 dark:text-gray-400">No expense data available</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Start tracking expenses to see insights</p>
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center text-white text-sm">💳</div>
                Recent Transactions
              </h2>
              <Link 
                to="/transactions" 
                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium flex items-center gap-1 transition-colors"
              >
                View all
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
                </svg>
              </Link>
            </div>
            {recentTransactions.length > 0 ? (
              <div className="space-y-3">
                {recentTransactions.map((transaction, index) => (
                  <div key={transaction._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200 group">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm ${
                        transaction.type === 'income' 
                          ? 'bg-gradient-to-br from-green-400 to-emerald-500' 
                          : 'bg-gradient-to-br from-red-400 to-pink-500'
                      }`}>
                        {transaction.category?.icon || '📝'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate">
                          {transaction.category?.name || 'Uncategorized'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {transaction.description || 'No description'}
                        </div>
                      </div>
                    </div>
                    <div className={`text-right ml-4 ${
                      transaction.type === 'income' 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      <div className="font-bold text-lg">
                        {transaction.type === 'income' ? '+' : '-'}{currencySymbol}{transaction.amount}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="text-6xl mb-4 opacity-50">💳</div>
                <p className="text-gray-500 dark:text-gray-400">No transactions yet</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Add your first transaction to get started</p>
              </div>
            )}
          </div>

          {/* Budgets */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-white text-sm">📊</div>
                Active Budgets
              </h2>
              <Link 
                to="/budgets" 
                className="text-xs text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 font-medium flex items-center gap-1 transition-colors"
              >
                Manage all
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
                </svg>
              </Link>
            </div>
            {activeBudgets.length > 0 ? (
              <div className="space-y-4">
                {activeBudgets.map((budget) => {
                  const spent = toNumber(budget.spent);
                  const amount = toNumber(budget.amount);
                  const percentageUsed = toNumber(budget.percentageUsed);

                  return (
                  <div key={budget._id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-white text-sm">
                          {budget.category?.icon || '📝'}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{budget.category?.name || 'Uncategorized'}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{spent.toFixed(2)} / {amount.toFixed(2)}</div>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        percentageUsed > 100 
                          ? 'bg-red-100 text-red-700' 
                          : percentageUsed > 80 
                          ? 'bg-yellow-100 text-yellow-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {percentageUsed.toFixed(0)}% used
                      </div>
                    </div>
                    <div className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          percentageUsed > 100 
                            ? 'bg-red-500' 
                            : percentageUsed > 80 
                            ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(percentageUsed, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="text-6xl mb-4 opacity-50">📊</div>
                <p className="text-gray-500 dark:text-gray-400">No budgets set</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Create budgets to track your spending</p>
              </div>
            )}
          </div>

          {/* Goals */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center text-white text-sm">🎯</div>
                Savings Goals
              </h2>
              <Link 
                to="/goals" 
                className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium flex items-center gap-1 transition-colors"
              >
                Manage all
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
                </svg>
              </Link>
            </div>
            {activeGoals.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeGoals.map((goal) => {
                  const progress = toNumber(goal.progress);
                  const currentAmount = toNumber(goal.currentAmount);
                  const targetAmount = toNumber(goal.targetAmount);

                  return (
                  <div key={goal._id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate">{goal.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Target: {currencySymbol}{targetAmount.toFixed(2)}</div>
                      </div>
                      <div className="text-right ml-4">
                        <div className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          progress >= 100 
                            ? 'bg-green-100 text-green-700' 
                            : progress >= 50 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {progress.toFixed(0)}%
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {currencySymbol}{currentAmount.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between items-center mt-3 text-xs text-gray-500 dark:text-gray-400">
                      <span>Started: {new Date(goal.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      <span>Target: {goal.targetDate ? new Date(goal.targetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No deadline'}</span>
                    </div>
                  </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="text-6xl mb-4 opacity-50">🎯</div>
                <p className="text-gray-500 dark:text-gray-400">No active goals</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Set savings goals to track your progress</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
