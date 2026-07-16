import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { getCurrencySymbol } from '../utils/currency';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { format, startOfMonth, endOfMonth, subMonths, parseISO } from 'date-fns';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

const Reports = () => {
  const { transactions } = useFinance();
  const { user } = useAuth();
  const currencySymbol = getCurrencySymbol(user?.currency);
  const [timeRange, setTimeRange] = useState('6months');
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [topExpenses, setTopExpenses] = useState([]);
  const [insights, setInsights] = useState({});

  useEffect(() => {
    if (transactions.length > 0) {
      calculateReports();
    }
  }, [transactions, timeRange]);

  const calculateReports = () => {
    const months = timeRange === '6months' ? 6 : timeRange === '12months' ? 12 : 3;
    const monthsData = [];
    
    // Generate monthly data
    for (let i = months - 1; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);
      
      const monthTransactions = transactions.filter(t => {
        const tDate = parseISO(t.date);
        return tDate >= monthStart && tDate <= monthEnd;
      });
      
      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      monthsData.push({
        month: format(date, 'MMM yy'),
        income: parseFloat(income.toFixed(2)),
        expenses: parseFloat(expenses.toFixed(2)),
        balance: parseFloat((income - expenses).toFixed(2))
      });
    }
    
    setMonthlyData(monthsData);
    
    // Calculate category breakdown
    const categoryMap = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const catName = t.category?.name || 'Uncategorized';
        categoryMap[catName] = (categoryMap[catName] || 0) + t.amount;
      });
    
    const catData = Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
      .sort((a, b) => b.value - a.value);
    
    setCategoryData(catData);
    setTopExpenses(catData.slice(0, 5));
    
    // Calculate insights
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const avgMonthlyExpense = totalExpenses / months;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100) : 0;
    
    setInsights({
      totalIncome: totalIncome.toFixed(2),
      totalExpenses: totalExpenses.toFixed(2),
      avgMonthlyExpense: avgMonthlyExpense.toFixed(2),
      savingsRate: savingsRate.toFixed(1),
      transactionCount: transactions.length
    });
  };

  return (
    <div className="h-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="w-full max-w-none">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                  </svg>
                </div>
                Financial Reports
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg">Analyze your financial performance and trends</p>
            </div>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-6 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 font-medium text-gray-900 dark:text-gray-100"
            >
              <option value="3months">Last 3 Months</option>
              <option value="6months">Last 6 Months</option>
              <option value="12months">Last 12 Months</option>
            </select>
          </div>
        </div>

        {/* Key Insights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl p-6 shadow-xl border border-green-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">💰</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Income</div>
            </div>
            <div className="text-3xl font-bold mb-1">{currencySymbol}{insights.totalIncome}</div>
            <div className="text-green-100 text-sm font-medium">Total Income</div>
          </div>
          <div className="bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-2xl p-6 shadow-xl border border-red-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">💸</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Expenses</div>
            </div>
            <div className="text-3xl font-bold mb-1">{currencySymbol}{insights.totalExpenses}</div>
            <div className="text-red-100 text-sm font-medium">Total Expenses</div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl p-6 shadow-xl border border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">📊</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Average</div>
            </div>
            <div className="text-3xl font-bold mb-1">{currencySymbol}{insights.avgMonthlyExpense}</div>
            <div className="text-blue-100 text-sm font-medium">Avg Monthly</div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-6 shadow-xl border border-purple-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">📈</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Savings</div>
            </div>
            <div className="text-3xl font-bold mb-1">{insights.savingsRate}%</div>
            <div className="text-purple-100 text-sm font-medium">Savings Rate</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white rounded-2xl p-6 shadow-xl border border-yellow-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">📝</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Count</div>
            </div>
            <div className="text-3xl font-bold mb-1">{insights.transactionCount}</div>
            <div className="text-yellow-100 text-sm font-medium">Transactions</div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Income vs Expenses */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center text-white text-sm">📈</div>
                Income vs Expenses Trend
              </h2>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Monthly comparison over {timeRange === '3months' ? '3' : timeRange === '6months' ? '6' : '12'} months
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: 'none', 
                      borderRadius: '8px',
                      color: '#f3f4f6'
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 6 }} />
                  <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} dot={{ fill: '#ef4444', r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center text-white text-sm">🥧</div>
                Expense Categories
              </h2>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {categoryData.length} categories tracked
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: 'none', 
                      borderRadius: '8px'
                    }}
                    formatter={(value, name) => {
                      const categoryIndex = categoryData.findIndex(cat => cat.name === name);
                      const color = COLORS[categoryIndex % COLORS.length];
                      return [
                        <span style={{ color }}>{currencySymbol}{value}</span>,
                        <span style={{ color }}>{name}</span>
                      ];
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
              {/* Top Expenses and Monthly Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Expenses */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-red-400 to-pink-500 rounded-lg flex items-center justify-center text-white text-sm">🔥</div>
                Top Expenses
              </h2>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Highest spending categories
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topExpenses}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: 'none', 
                      borderRadius: '8px',
                      color: '#f3f4f6'
                    }}
                  />
                  <Bar dataKey="value" fill="#ef4444" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly Comparison */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-lg flex items-center justify-center text-white text-sm">📊</div>
                Monthly Comparison
              </h2>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Income vs expenses by month
              </div>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: 'none', 
                      borderRadius: '8px',
                      color: '#f3f4f6'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="income" fill="#10b981" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expenses" fill="#ef4444" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
