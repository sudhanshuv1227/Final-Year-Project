import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { getCurrencySymbol } from '../utils/currency';
import { format } from 'date-fns';

const Goals = () => {
  const { goals, createGoal, deleteGoal, contributeToGoal } = useFinance();
  const { user } = useAuth();
  const currencySymbol = getCurrencySymbol(user?.currency);
  const [showModal, setShowModal] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    currentAmount: 0,
    deadline: '',
    description: '',
    category: 'other',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createGoal(formData);
      setShowModal(false);
      setFormData({
        name: '',
        targetAmount: '',
        currentAmount: 0,
        deadline: '',
        description: '',
        category: 'other',
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      await deleteGoal(id);
    }
  };

  const handleContribute = async (e) => {
    e.preventDefault();
    try {
      await contributeToGoal(selectedGoal._id, parseFloat(contributeAmount));
      setShowContributeModal(false);
      setSelectedGoal(null);
      setContributeAmount('');
    } catch (error) {
      console.error(error);
    }
  };

  const openContributeModal = (goal) => {
    setSelectedGoal(goal);
    setShowContributeModal(true);
  };

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');

  return (
    <div className="h-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="w-full max-w-none">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg">
                  🎯
                </div>
                Savings Goals
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg">Track your financial goals and achieve your dreams</p>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
            >
              
              Create Goal
            </button>
          </div>
        </div>

        {/* Goals Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white rounded-2xl p-6 shadow-xl border border-teal-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">🎯</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Total</div>
            </div>
            <div className="text-3xl font-bold mb-1">{goals.length}</div>
            <div className="text-teal-100 text-sm font-medium">Total Goals</div>
          </div>
          <div className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white rounded-2xl p-6 shadow-xl border border-teal-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">🚀</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Active</div>
            </div>
            <div className="text-3xl font-bold mb-1">{activeGoals.length}</div>
            <div className="text-teal-100 text-sm font-medium">Active Goals</div>
          </div>
          <div className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white rounded-2xl p-6 shadow-xl border border-teal-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">✅</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Completed</div>
            </div>
            <div className="text-3xl font-bold mb-1">{completedGoals.length}</div>
            <div className="text-teal-100 text-sm font-medium">Completed Goals</div>
          </div>
          <div className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white rounded-2xl p-6 shadow-xl border border-teal-200">
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl opacity-80">💰</div>
              <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-semibold">Total Saved</div>
            </div>
            <div className="text-3xl font-bold mb-1">{currencySymbol}{goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0).toFixed(2)}</div>
            <div className="text-teal-100 text-sm font-medium">Total Saved</div>
          </div>
        </div>

        {/* Active Goals */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 mb-8">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-lg flex items-center justify-center text-white text-sm">🎯</div>
              Active Goals
            </h2>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {activeGoals.length} goal(s) in progress
            </div>
          </div>
          <div className="p-6">
            {activeGoals.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeGoals.map((goal) => (
                  <div key={goal._id} className="p-6 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 dark:text-gray-100 text-lg truncate">{goal.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">Target: {currencySymbol}{goal.targetAmount}</div>
                      </div>
                      <div className="text-right ml-4">
                        <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                          (goal.progress || 0) >= 100 
                            ? 'bg-green-100 text-green-700' 
                            : (goal.progress || 0) >= 50 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {(goal.progress || 0).toFixed(0)}%
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {currencySymbol}{goal.currentAmount}
                        </div>
                      </div>
                    </div>
                    <div className="mb-4">
                      <div className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-500"
                          style={{ width: `${goal.progress || 0}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 0V3m0 0h8m0 16v-8m0 0l-8-8-4 4-4 4-6-6 6 6z"/>
                        </svg>
                        <span>Started: {new Date(goal.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V9z"/>
                        </svg>
                        <span>Target: {goal.deadline ? new Date(goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No deadline'}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button 
                        onClick={() => openContributeModal(goal)}
                        disabled={goal.deadline && new Date(goal.deadline) < new Date()}
                        className={`flex-1 py-2 font-semibold rounded-lg transition-all duration-200 text-sm ${
                          goal.deadline && new Date(goal.deadline) < new Date()
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white'
                        }`}
                      >
                        {goal.deadline && new Date(goal.deadline) < new Date() ? 'Deadline Passed' : 'Contribute'}
                      </button>
                      <button 
                        onClick={() => handleDelete(goal._id)}
                        className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-semibold rounded-lg transition-all duration-200 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                    {goal.deadline && new Date(goal.deadline) < new Date() && (
                      <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <div className="flex items-center gap-2 text-red-700 dark:text-red-400 text-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                          <span>This goal's deadline has passed. Contributions are disabled.</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4 opacity-50">🎯</div>
                <p className="text-gray-500 dark:text-gray-400 text-lg">No active goals</p>
                <p className="text-gray-400 dark:text-gray-500 mt-2">Create your first savings goal to get started</p>
              </div>
            )}
          </div>
        </div>

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center text-white text-sm">✅</div>
                Completed Goals
              </h2>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {completedGoals.length} goal(s) achieved
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedGoals.map((goal) => (
                  <div key={goal._id} className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center text-white text-lg">
                        🎉
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 dark:text-gray-100">{goal.name}</div>
                        <div className="text-sm text-green-700 dark:text-green-400">Completed!</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Achieved: {new Date(goal.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Create Goal Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000] p-5" onClick={() => setShowModal(false)}>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Create Savings Goal</h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label">Goal Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Emergency Fund"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Target Amount</label>
                  <input
                    type="number"
                    name="targetAmount"
                    className="form-input"
                    value={formData.targetAmount}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Current Amount (Optional)</label>
                  <input
                    type="number"
                    name="currentAmount"
                    className="form-input"
                    value={formData.currentAmount}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Deadline</label>
                  <input
                    type="date"
                    name="deadline"
                    className="form-input"
                    value={formData.deadline}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    className="form-input"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="emergency">Emergency Fund</option>
                    <option value="vacation">Vacation</option>
                    <option value="purchase">Purchase</option>
                    <option value="investment">Investment</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label">Description (Optional)</label>
                  <textarea
                    name="description"
                    className="form-input"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="What's this goal for?"
                  />
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create Goal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Contribute Modal */}
        {showContributeModal && selectedGoal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000] p-5" onClick={() => setShowContributeModal(false)}>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100">Add Contribution</h2>
              <p className="text-base font-medium text-gray-600 mb-5 text-center">{selectedGoal.name}</p>
              <form onSubmit={handleContribute}>
                <div className="mb-4">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    className="form-input"
                    value={contributeAmount}
                    onChange={(e) => setContributeAmount(e.target.value)}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3 justify-end mt-6">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowContributeModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Add Contribution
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

export default Goals;
