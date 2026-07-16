import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { LoadingPage } from '../components/Loading';
import { FaHeartbeat, FaPiggyBank, FaChartLine, FaBullseye, FaBalanceScale, FaCheckCircle } from 'react-icons/fa';

const HealthScore = () => {
  const { user } = useAuth();
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHealthScore();
  }, []);

  const fetchHealthScore = async () => {
    try {
      setLoading(true);
      const response = await api.get('/health-score');
      setHealthData(response.data);
    } catch (error) {
      console.error('Error fetching health score:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingPage />;

  if (!healthData) {
    return (
      <div className="py-8 min-h-[calc(100vh-80px)]">
        <div className="max-w-4xl mx-auto px-5">
          <div className="card text-center py-10">
            <p className="text-gray-600 dark:text-gray-400">Unable to calculate health score. Please try again.</p>
          </div>
        </div>
      </div>
    );
  }

  const { score, status, statusColor, statusMessage, breakdown, recommendations } = healthData;

  // Get color classes based on status
  const getStatusColorClass = () => {
    if (statusColor === 'green') return 'text-secondary';
    if (statusColor === 'yellow') return 'text-warning';
    return 'text-danger';
  };

  const getScoreColorClass = () => {
    if (score >= 80) return 'text-secondary';
    if (score >= 60) return 'text-warning';
    return 'text-danger';
  };

  const getProgressColorClass = () => {
    if (score >= 80) return 'bg-secondary';
    if (score >= 60) return 'bg-warning';
    return 'bg-danger';
  };

  const getCategoryIcon = (key) => {
    switch (key) {
      case 'savingsRate':
        return <FaPiggyBank className="text-2xl" />;
      case 'budgetDiscipline':
        return <FaChartLine className="text-2xl" />;
      case 'expenseStability':
        return <FaBalanceScale className="text-2xl" />;
      case 'goalProgress':
        return <FaBullseye className="text-2xl" />;
      case 'incomeExpenseRatio':
        return <FaBalanceScale className="text-2xl" />;
      default:
        return <FaCheckCircle className="text-2xl" />;
    }
  };

  const getCategoryColor = (percentage) => {
    if (percentage >= 80) return 'text-secondary';
    if (percentage >= 60) return 'text-warning';
    return 'text-danger';
  };

  const getProgressBarColor = (percentage) => {
    if (percentage >= 80) return 'bg-secondary';
    if (percentage >= 60) return 'bg-warning';
    return 'bg-danger';
  };

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Financial Health Score
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Your comprehensive financial wellness assessment
          </p>
        </div>

        {/* Main Score Card */}
        <div className="card mb-8 text-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-800">
          <div className="flex items-center justify-center mb-4">
            <FaHeartbeat className={`text-5xl ${getStatusColorClass()}`} />
          </div>
          
          <div className={`text-7xl md:text-8xl font-bold mb-4 ${getScoreColorClass()}`}>
            {score}
          </div>
          
          <div className="text-2xl md:text-3xl font-semibold mb-2 text-gray-900 dark:text-gray-100">
            {status}
          </div>
          
          <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
            {statusMessage}
          </p>

          {/* Progress Bar */}
          <div className="max-w-md mx-auto">
            <div className="w-full h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${getProgressColorClass()}`}
                style={{ width: `${score}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2 text-sm text-gray-600 dark:text-gray-400">
              <span>0</span>
              <span>60</span>
              <span>80</span>
              <span>100</span>
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="mb-8">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-5">
            Detailed Breakdown
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Object.entries(breakdown).map(([key, data]) => (
              <div key={key} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div className={getCategoryColor(data.percentage)}>
                    {getCategoryIcon(key)}
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${getCategoryColor(data.percentage)}`}>
                      {data.score}/{data.maxScore}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">points</div>
                  </div>
                </div>
                
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  {data.label}
                </h3>
                
                <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full transition-all ${getProgressBarColor(data.percentage)}`}
                    style={{ width: `${data.percentage}%` }}
                  ></div>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Score</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {data.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="card">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-5">
            Recommendations
          </h2>
          
          <div className="space-y-3">
            {recommendations.map((recommendation, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg"
              >
                <FaCheckCircle className="text-primary mt-1 flex-shrink-0" />
                <p className="text-gray-900 dark:text-gray-100">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-8 card bg-gray-50 dark:bg-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Score Classification
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-secondary rounded-full"></div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-gray-100">Healthy</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">80 - 100 points</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-warning rounded-full"></div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-gray-100">Needs Attention</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">60 - 79 points</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-danger rounded-full"></div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-gray-100">At Risk</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Below 60 points</div>
              </div>
            </div>
          </div>
        </div>

        {/* Refresh Button */}
        <div className="text-center mt-8">
          <button
            onClick={fetchHealthScore}
            className="btn btn-primary"
          >
            Refresh Score
          </button>
        </div>
      </div>
    </div>
  );
};

export default HealthScore;
