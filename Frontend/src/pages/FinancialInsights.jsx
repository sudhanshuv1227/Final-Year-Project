import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCurrencySymbol } from '../utils/currency';
import api from '../utils/api';
import { LoadingPage } from '../components/Loading';
import { 
  FaHeartbeat, 
  FaExclamationTriangle, 
  FaExclamationCircle, 
  FaInfoCircle,
  FaLightbulb,
  FaCheckCircle,
  FaPiggyBank,
  FaChartLine,
  FaBullseye,
  FaBalanceScale
} from 'react-icons/fa';

const FinancialInsights = () => {
  const { user } = useAuth();
  const currencySymbol = getCurrencySymbol(user?.currency);
  const [loading, setLoading] = useState(true);
  const [healthData, setHealthData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [healthRes, alertsRes, recommendationsRes] = await Promise.all([
        api.get('/health-score'),
        api.get('/alerts'),
        api.get('/recommendations/budget')
      ]);
      
      setHealthData(healthRes.data);
      setAlerts(alertsRes.data.alerts || []);
      setRecommendations(recommendationsRes.data.recommendations || []);
    } catch (error) {
      console.error('Error fetching insights data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColorClass = (score) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getProgressColorClass = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return <FaExclamationTriangle className="text-red-600 dark:text-red-400" />;
      case 'high':
        return <FaExclamationCircle className="text-orange-500 dark:text-orange-400" />;
      case 'warning':
        return <FaExclamationCircle className="text-yellow-500 dark:text-yellow-400" />;
      case 'info':
        return <FaInfoCircle className="text-blue-500 dark:text-blue-400" />;
      default:
        return <FaInfoCircle className="text-gray-500" />;
    }
  };

  const getSeverityBadge = (severity) => {
    const styles = {
      critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold uppercase ${styles[severity]}`}>
        {severity}
      </span>
    );
  };

  const getCategoryIcon = (key) => {
    switch (key) {
      case 'savingsRate':
        return <FaPiggyBank className="text-lg" />;
      case 'budgetDiscipline':
        return <FaChartLine className="text-lg" />;
      case 'expenseStability':
        return <FaBalanceScale className="text-lg" />;
      case 'goalProgress':
        return <FaBullseye className="text-lg" />;
      case 'incomeExpenseRatio':
        return <FaBalanceScale className="text-lg" />;
      default:
        return <FaCheckCircle className="text-lg" />;
    }
  };

  if (loading) {
    return <LoadingPage message="Loading financial insights..." />;
  }

  // Filter to top 3 critical/high alerts
  const topAlerts = alerts
    .filter(a => a.severity === 'critical' || a.severity === 'high')
    .slice(0, 3);

  // Filter recommendations with activity
  const topRecommendations = recommendations
    .filter(rec => rec.hasActivity && !rec.hasExistingBudget)
    .slice(0, 3);

  return (
    <div className="h-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="w-full max-w-none">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            💡 Financial Insights
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Your complete financial health overview in one place
          </p>
        </div>

        {/* Health Score Section */}
        <div className="mb-8">
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <FaHeartbeat className="text-3xl text-primary" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Financial Health Score
              </h2>
            </div>

            {healthData ? (
              <div className="space-y-6">
                {/* Score Display */}
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="relative w-48 h-48">
                    <svg className="transform -rotate-90 w-48 h-48">
                      <circle
                        cx="96"
                        cy="96"
                        r="80"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        className="text-gray-200 dark:text-gray-700"
                      />
                      <circle
                        cx="96"
                        cy="96"
                        r="80"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={`${2 * Math.PI * 80}`}
                        strokeDashoffset={`${2 * Math.PI * 80 * (1 - healthData.score / 100)}`}
                        className={getScoreColorClass(healthData.score).replace('text-', 'text-').split(' ')[0]}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={`text-5xl font-bold ${getScoreColorClass(healthData.score)}`}>
                        {healthData.score}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">out of 100</span>
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className={`text-2xl font-bold mb-2 ${getScoreColorClass(healthData.score)}`}>
                      {healthData.status}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      {healthData.statusMessage}
                    </p>

                    {/* Breakdown Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      {healthData.breakdown && Object.entries(healthData.breakdown).map(([key, value]) => (
                        <div key={key} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            {getCategoryIcon(key)}
                            <span className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                              {key.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                          </div>
                          <div className="flex items-baseline gap-1">
                            <span className={`text-lg font-bold ${getScoreColorClass(value.percentage)}`}>
                              {value.percentage}
                            </span>
                            <span className="text-xs text-gray-500">/100</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                No health score data available
              </p>
            )}
          </div>
        </div>

        {/* Key Alerts Section */}
        <div className="mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <FaExclamationTriangle className="text-3xl text-orange-500" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Key Alerts
                </h2>
              </div>
              {topAlerts.length > 0 && (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Showing top {topAlerts.length} critical alerts
                </span>
              )}
            </div>

            {topAlerts.length > 0 ? (
              <div className="space-y-4">
                {topAlerts.map((alert, index) => (
                  <div
                    key={index}
                    className="border-l-4 border-orange-500 bg-orange-50 dark:bg-orange-900/10 p-4 rounded-r-lg"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {getSeverityIcon(alert.severity)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                            {alert.title}
                          </h3>
                          {getSeverityBadge(alert.severity)}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                          {alert.message}
                        </p>
                        {alert.actionRequired && (
                          <p className="text-sm font-medium text-orange-700 dark:text-orange-400">
                            💡 {alert.actionRequired}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FaCheckCircle className="text-5xl text-green-500 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400">
                  No critical alerts at the moment. Your finances are looking good! 🎉
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Budget Suggestions Section */}
        <div>
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <FaLightbulb className="text-3xl text-yellow-500" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Smart Budget Suggestions
                </h2>
              </div>
              {topRecommendations.length > 0 && (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Top {topRecommendations.length} suggestions
                </span>
              )}
            </div>

            {topRecommendations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {topRecommendations.map((rec) => (
                  <div
                    key={rec.categoryId}
                    className="border-2 border-dashed border-primary/30 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/10 dark:to-gray-800 rounded-lg p-4"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">{rec.categoryIcon || '📁'}</span>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {rec.categoryName}
                      </h3>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {rec.insight}
                    </p>

                    <div className="bg-white dark:bg-gray-700/50 rounded-lg p-3 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">3-Month Avg:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {currencySymbol}{rec.averageSpending.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Suggested:</span>
                        <span className="font-bold text-primary">
                          {currencySymbol}{rec.recommendedBudget.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-gray-500 dark:text-gray-400 text-center">
                      Visit Budgets page to apply
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FaLightbulb className="text-5xl text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400">
                  No budget suggestions available. Start tracking your expenses to get personalized recommendations!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialInsights;
