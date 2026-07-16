import React, { createContext, useState, useContext, useEffect } from 'react';
import { transactionsAPI, categoriesAPI, budgetsAPI, goalsAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from './AuthContext';

const FinanceContext = createContext();

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within FinanceProvider');
  }
  return context;
};

export const FinanceProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dateFilter, setDateFilter] = useState(() => {
    // Default to current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return {
      startDate: startOfMonth.toISOString(),
      endDate: endOfMonth.toISOString(),
      period: 'currentMonth'
    };
  });

  // Fetch all data
  const fetchAllData = async () => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      await Promise.all([
        fetchTransactions(),
        fetchCategories(),
        fetchBudgets(),
        fetchGoals(),
        fetchStats(),
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Transactions
  const fetchTransactions = async (params) => {
    try {
      const response = await transactionsAPI.getAll(params);
      setTransactions(response.data.transactions || []);
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch transactions');
      throw error;
    }
  };

  const createTransaction = async (data) => {
    try {
      const response = await transactionsAPI.create(data);
      setTransactions([response.data, ...transactions]);
      toast.success('Transaction added successfully');
      fetchStats(); // Update stats
      return response.data;
    } catch (error) {
      toast.error('Failed to create transaction');
      throw error;
    }
  };

  const updateTransaction = async (id, data) => {
    try {
      const response = await transactionsAPI.update(id, data);
      setTransactions(transactions.map(t => t._id === id ? response.data : t));
      toast.success('Transaction updated successfully');
      fetchStats();
      return response.data;
    } catch (error) {
      toast.error('Failed to update transaction');
      throw error;
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await transactionsAPI.delete(id);
      setTransactions(transactions.filter(t => t._id !== id));
      toast.success('Transaction deleted successfully');
      fetchStats();
    } catch (error) {
      toast.error('Failed to delete transaction');
      throw error;
    }
  };

  const fetchStats = async (params) => {
    try {
      // Use dateFilter if no params provided
      const queryParams = params || {
        startDate: dateFilter.startDate,
        endDate: dateFilter.endDate
      };
      const response = await transactionsAPI.getStats(queryParams);
      setStats(response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch stats');
    }
  };

  // Categories
  const fetchCategories = async (params) => {
    try {
      const response = await categoriesAPI.getAll(params);
      setCategories(response.data);
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch categories');
      throw error;
    }
  };

  const createCategory = async (data) => {
    try {
      const response = await categoriesAPI.create(data);
      setCategories([...categories, response.data]);
      toast.success('Category created successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to create category');
      throw error;
    }
  };

  const deleteCategory = async (id) => {
    try {
      await categoriesAPI.delete(id);
      setCategories(categories.filter(c => c._id !== id));
      toast.success('Category deleted successfully');
    } catch (error) {
      toast.error('Failed to delete category');
      throw error;
    }
  };

  // Budgets
  const fetchBudgets = async () => {
    try {
      const response = await budgetsAPI.getAll();
      setBudgets(response.data);
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch budgets');
      throw error;
    }
  };

  const createBudget = async (data) => {
    try {
      const response = await budgetsAPI.create(data);
      setBudgets([...budgets, response.data]);
      toast.success('Budget created successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to create budget');
      throw error;
    }
  };

  const deleteBudget = async (id) => {
    try {
      await budgetsAPI.delete(id);
      setBudgets(budgets.filter(b => b._id !== id));
      toast.success('Budget deleted successfully');
    } catch (error) {
      toast.error('Failed to delete budget');
      throw error;
    }
  };

  // Goals
  const fetchGoals = async (params) => {
    try {
      const response = await goalsAPI.getAll(params);
      setGoals(response.data);
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch goals');
      throw error;
    }
  };

  const createGoal = async (data) => {
    try {
      const response = await goalsAPI.create(data);
      setGoals([...goals, response.data]);
      toast.success('Goal created successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to create goal');
      throw error;
    }
  };

  const deleteGoal = async (id) => {
    try {
      await goalsAPI.delete(id);
      setGoals(goals.filter(g => g._id !== id));
      toast.success('Goal deleted successfully');
    } catch (error) {
      toast.error('Failed to delete goal');
      throw error;
    }
  };

  const contributeToGoal = async (id, amount) => {
    try {
      const response = await goalsAPI.contribute(id, amount);
      setGoals(goals.map(g => g._id === id ? response.data : g));
      toast.success('Contribution added successfully');
      // Refresh transactions and stats to reflect the new expense
      await fetchTransactions();
      await fetchStats();
      await fetchBudgets();
      return response.data;
    } catch (error) {
      toast.error('Failed to add contribution');
      throw error;
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated]);

  // Update stats when month changes
  useEffect(() => {
    if (isAuthenticated) {
      const checkMonthChange = setInterval(() => {
        const now = new Date();
        const currentStartDate = new Date(dateFilter.startDate);
        
        // Check if we're in a new month
        if (now.getMonth() !== currentStartDate.getMonth() || 
            now.getFullYear() !== currentStartDate.getFullYear()) {
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
          setDateFilter({
            startDate: startOfMonth.toISOString(),
            endDate: endOfMonth.toISOString(),
            period: 'currentMonth'
          });
          fetchStats();
        }
      }, 60000); // Check every minute

      return () => clearInterval(checkMonthChange);
    }
  }, [isAuthenticated, dateFilter.startDate]);

  const value = {
    transactions,
    categories,
    budgets,
    goals,
    stats,
    loading,
    dateFilter,
    setDateFilter,
    fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    fetchStats,
    fetchCategories,
    createCategory,
    deleteCategory,
    fetchBudgets,
    createBudget,
    deleteBudget,
    fetchGoals,
    createGoal,
    deleteGoal,
    contributeToGoal,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};
