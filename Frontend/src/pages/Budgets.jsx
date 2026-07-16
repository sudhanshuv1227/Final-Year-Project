import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { getCurrencySymbol } from '../utils/currency';
import api from '../utils/api';


const Budgets = () => {
  const { budgets, categories, createBudget, deleteBudget } = useFinance();
  const { user } = useAuth();
  const currencySymbol = getCurrencySymbol(user?.currency);
  const [showModal, setShowModal] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    period: 'monthly',
    startDate: new Date().toISOString().split('T')[0],
  });

  // Fetch budget recommendations on mount
  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoadingRecommendations(true);
      const response = await api.get('/recommendations/budget');
      console.log('Recommendations response:', response.data);
      setRecommendations(response.data.recommendations || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      console.error('Error details:', error.response?.data);
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createBudget(formData);
      setShowModal(false);
      setFormData({
        category: '',
        amount: '',
        period: 'monthly',
        startDate: new Date().toISOString().split('T')[0],
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleAcceptRecommendation = async (recommendation, amount) => {
    try {
      await api.post('/recommendations/budget/accept', {
        categoryId: recommendation.categoryId,
        recommendedAmount: amount || recommendation.recommendedBudget
      });
      
      // Refresh budgets and recommendations
      window.location.reload();
    } catch (error) {
      console.error('Error accepting recommendation:', error);
      alert('Failed to accept recommendation. Please try again.');
    }
  };

  return (
    <div className="h-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="w-full max-w-none">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                  </svg>
                </div>
                Budgets
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg">Manage your spending limits and track budget performance</p>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m0 0l3 3m6-3l-3 3m6-3v-6m-3 6h6"/>
              </svg>
              Create Budget
            </button>
          </div>
        </div>

        {/* Budget Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl p-6 shadow-xl border border-green-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">✅</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">On Track</div>
            </div>
            <div className="text-3xl font-bold mb-1">{budgets.filter(b => b.percentageUsed <= 80).length}</div>
            <div className="text-green-100 text-sm font-medium">Budgets on track</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white rounded-2xl p-6 shadow-xl border border-yellow-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">⚠️</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Warning</div>
            </div>
            <div className="text-3xl font-bold mb-1">{budgets.filter(b => b.percentageUsed > 80 && b.percentageUsed <= 100).length}</div>
            <div className="text-yellow-100 text-sm font-medium">Near limit</div>
          </div>
          <div className="bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-2xl p-6 shadow-xl border border-red-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">🚨</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Exceeded</div>
            </div>
            <div className="text-3xl font-bold mb-1">{budgets.filter(b => b.percentageUsed > 100).length}</div>
            <div className="text-red-100 text-sm font-medium">Budgets exceeded</div>
          </div>
        </div>

        {/* Active Budgets */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-white text-sm">📊</div>
              Active Budgets
            </h2>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {budgets.length} budget(s) active
            </div>
          </div>
          <div className="p-6">
            {budgets.length > 0 ? (
              <div className="space-y-6">
                {budgets.map((budget) => (
                  <div key={budget._id} className="p-6 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center text-white text-lg">
                          {budget.category?.icon || '📝'}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-gray-100 text-lg">{budget.category?.name || 'Uncategorized'}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {currencySymbol}{(budget.spent || 0).toFixed(2)} of {currencySymbol}{(budget.amount || 0).toFixed(2)}
                          </div>
                        </div>
                      </div>
                      <div className={`px-4 py-2 rounded-full text-sm font-bold ${
                        budget.percentageUsed > 100 
                          ? 'bg-red-100 text-red-700' 
                          : budget.percentageUsed > 80 
                          ? 'bg-yellow-100 text-yellow-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {budget.percentageUsed.toFixed(0)}% used
                      </div>
                    </div>
                    <div className="mb-4">
                      <div className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            budget.percentageUsed > 100 
                              ? 'bg-red-500' 
                              : budget.percentageUsed > 80 
                              ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(budget.percentageUsed, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span>Period: {budget.period || 'Monthly'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V9z"/>
                        </svg>
                        <span>Remaining: {currencySymbol}{Math.max(0, (budget.amount || 0) - (budget.spent || 0)).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4 opacity-50">📊</div>
                <p className="text-gray-500 dark:text-gray-400 text-lg">No budgets created</p>
                <p className="text-gray-400 dark:text-gray-500 mt-2">Create your first budget to start tracking expenses</p>
              </div>
            )}
          </div>
        </div>

        {/* Budget Recommendations Section */}
        {loadingRecommendations ? (
          <div className="mb-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
              <span className="ml-3 text-gray-600 dark:text-gray-400">Loading recommendations...</span>
            </div>
          </div>
        ) : recommendations.length > 0 ? (
          <div className="mb-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-lg flex items-center justify-center text-white text-sm">💡</div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Smart Budget Recommendations
                </h2>
              </div>
              <button
                className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium"
                onClick={() => setShowRecommendations(!showRecommendations)}
              >
                {showRecommendations ? 'Hide' : 'Show'} Recommendations
              </button>
            </div>

            {showRecommendations && (
              <>
                <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4 mb-4">
                  <p className="text-sm text-purple-800 dark:text-purple-300">
                    Based on your spending patterns over the last 3 months, we've calculated personalized budget recommendations with a 10% buffer for flexibility.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recommendations
                    .filter(rec => rec.hasActivity)
                    .map((rec) => (
                      <div
                        key={rec.categoryId}
                        className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl border-2 border-dashed border-purple-300 dark:border-purple-600"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{rec.categoryIcon || '📁'}</span>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                              {rec.categoryName}
                            </h3>
                          </div>
                          {rec.hasExistingBudget && (
                            <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded-full">
                              Budget Set
                            </span>
                          )}
                        </div>

                        <div className="mb-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            {rec.insight}
                          </p>

                          <div className="bg-white dark:bg-gray-700/50 rounded-lg p-3 space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">3-Month Average:</span>
                              <span className="font-medium text-gray-900 dark:text-gray-100">
                                {currencySymbol}{rec.averageSpending.toLocaleString()}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">Recommended:</span>
                              <span className="font-bold text-purple-600 dark:text-purple-400 text-base">
                                {currencySymbol}{rec.recommendedBudget.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          className="w-full py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all duration-200"
                          onClick={() => handleAcceptRecommendation(rec)}
                        >
                          Accept Recommendation
                        </button>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        ) : null}

        {/* Create Budget Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000] p-5" onClick={() => setShowModal(false)}>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Create Budget</h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    className="form-input"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    name="amount"
                    className="form-input"
                    value={formData.amount}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Period</label>
                  <select
                    name="period"
                    className="form-input"
                    value={formData.period}
                    onChange={handleChange}
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label">Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    className="form-input"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create Budget
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Budgets;
