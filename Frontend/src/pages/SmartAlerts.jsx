import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { FaExclamationTriangle, FaExclamationCircle, FaInfoCircle, FaCheckCircle, FaChartLine, FaWallet, FaPiggyBank, FaMoneyBillWave } from 'react-icons/fa';
import { LoadingPage } from '../components/Loading';

const SmartAlerts = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAlerts();
  }, 
  []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/alerts');
      setAlerts(data.alerts || []);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return <FaExclamationTriangle className="text-red-600" size={24} />;
      case 'high':
        return <FaExclamationCircle className="text-orange-500" size={24} />;
      case 'warning':
        return <FaExclamationCircle className="text-yellow-500" size={24} />;
      case 'info':
        return <FaInfoCircle className="text-blue-500" size={24} />;
      default:
        return <FaInfoCircle className="text-gray-500" size={24} />;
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
      <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${styles[severity]}`}>
        {severity}
      </span>
    );
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'overspending_spike':
        return <FaChartLine className="text-primary" size={20} />;
      case 'budget_violation_pattern':
        return <FaWallet className="text-danger" size={20} />;
      case 'low_savings_warning':
        return <FaPiggyBank className="text-warning" size={20} />;
      case 'income_drop_detection':
        return <FaMoneyBillWave className="text-secondary" size={20} />;
      default:
        return <FaInfoCircle className="text-gray-500" size={20} />;
    }
  };

  const filteredAlerts = filter === 'all' 
    ? alerts 
    : alerts.filter(alert => alert.severity === filter);

  const alertCounts = {
    all: alerts.length,
    critical: alerts.filter(a => a.severity === 'critical').length,
    high: alerts.filter(a => a.severity === 'high').length,
    warning: alerts.filter(a => a.severity === 'warning').length,
    info: alerts.filter(a => a.severity === 'info').length
  };

  if (loading) {
    return <LoadingPage message="Loading smart alerts..." />;
  }

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8">
      <div className="w-full">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            🚨 Smart Alerts
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Intelligent financial alerts based on your spending patterns and behavior
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {['all', 'critical', 'high', 'warning', 'info'].map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => setFilter(filterOption)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === filterOption
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
              <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-black/10 dark:bg-white/10">
                {alertCounts[filterOption]}
              </span>
            </button>
          ))}
        </div>

        {/* Alerts List */}
        {filteredAlerts.length === 0 ? (
          <div className="card text-center py-12">
            <FaCheckCircle className="mx-auto text-green-500 mb-4" size={64} />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              All Clear!
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {filter === 'all' 
                ? "You have no alerts. Your finances are looking good!"
                : `No ${filter} alerts at the moment.`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAlerts.map((alert, index) => (
              <div
                key={index}
                className="card hover:shadow-xl transition-shadow border-l-4"
                style={{
                  borderLeftColor: 
                    alert.severity === 'critical' ? '#dc2626' :
                    alert.severity === 'high' ? '#f59e0b' :
                    alert.severity === 'warning' ? '#fbbf24' : '#3b82f6'
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="flex-shrink-0 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                    {getSeverityIcon(alert.severity)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(alert.type)}
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          {alert.message}
                        </h3>
                      </div>
                      {getSeverityBadge(alert.severity)}
                    </div>

                    {alert.category && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <strong>Category:</strong> {alert.category}
                      </p>
                    )}

                    {/* Details */}
                    {alert.details && (
                      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                          Details:
                        </h4>
                        <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                          {Object.entries(alert.details).map(([key, value]) => {
                            // Handle arrays (like tips)
                            if (Array.isArray(value)) {
                              return (
                                <div key={key}>
                                  <strong className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</strong>
                                  <ul className="list-disc list-inside ml-4 mt-1">
                                    {value.map((item, i) => (
                                      <li key={i}>{item}</li>
                                    ))}
                                  </ul>
                                </div>
                              );
                            }
                            
                            // Handle objects
                            if (typeof value === 'object' && value !== null) {
                              return null; // Skip nested objects for now
                            }
                            
                            // Handle primitive values
                            return (
                              <p key={key}>
                                <strong className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</strong> {value}
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Card */}
        <div className="mt-8 card bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-4">
            <FaInfoCircle className="text-blue-500 flex-shrink-0 mt-1" size={24} />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                About Smart Alerts
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Our smart alert system analyzes your financial patterns and behavior to provide actionable insights:
              </p>
              <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1 ml-2">
                <li><strong>Overspending Spike:</strong> Alerts when category spending exceeds 2× your 3-month average</li>
                <li><strong>Budget Violations:</strong> Detects repeated budget overruns (3+ consecutive periods)</li>
                <li><strong>Low Savings:</strong> Warns when savings rate falls below 10% for 2 months</li>
                <li><strong>Income Drop:</strong> Notifies you of income decreases exceeding 25%</li>
                <li><strong>Unusual Transactions:</strong> Flags transactions significantly higher than your average</li>
              </ul>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                💡 <strong>Tip:</strong> You can manage email notifications for these alerts in your profile settings.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartAlerts;
