import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaUser, FaEnvelope, FaLock, FaGlobe, FaMoon, FaSun, FaBell } from 'react-icons/fa';
import { toast } from 'react-toastify';
import api from '../utils/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currency: user?.currency || 'USD'
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [emailPreferences, setEmailPreferences] = useState({
    dailyReminder: true,
    overspendingAlert: true,
    budgetWarning: true,
    goalMilestone: true,
    inactivityReminder: true,
    weeklySummary: true
  });

  const currencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' }
  ];

  // Fetch email preferences on mount
  useEffect(() => {
    const fetchEmailPreferences = async () => {
      try {
        const response = await api.get('/profile/email-preferences');
        setEmailPreferences(response.data);
      } catch (error) {
        console.error('Error fetching email preferences:', error);
      }
    };
    fetchEmailPreferences();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.put('/profile/update', profileData);
      updateUser(response.data.token, response.data.user);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match!');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters!');
      return;
    }

    setLoading(true);

    try {
      await api.put('/profile/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailPreferencesUpdate = async (preference, value) => {
    try {
      const updatedPreferences = { ...emailPreferences, [preference]: value };
      setEmailPreferences(updatedPreferences);
      
      await api.put('/profile/email-preferences', { emailPreferences: updatedPreferences });
      toast.success('Email preferences updated!');
    } catch (error) {
      toast.error('Failed to update email preferences');
      // Revert on error
      setEmailPreferences(emailPreferences);
    }
  };

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-8 text-gray-900 dark:text-gray-100">Profile Settings</h1>

        {/* Tabs */}
        <div className="flex gap-1 md:gap-2 mb-4 md:mb-6 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 md:px-6 py-2 md:py-3 text-sm md:text-base font-medium transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'profile'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Profile Info
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-6 py-3 font-medium transition-all border-b-2 ${
              activeTab === 'security'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Security
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`px-6 py-3 font-medium transition-all border-b-2 ${
              activeTab === 'preferences'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Preferences
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-6 py-3 font-medium transition-all border-b-2 ${
              activeTab === 'notifications'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Notifications
          </button>
        </div>

        {/* Profile Info Tab */}
        {activeTab === 'profile' && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-gray-100">Personal Information</h2>
            <form onSubmit={handleProfileUpdate} className="space-y-6">
              <div>
                <label className="form-label flex items-center gap-2">
                  <FaUser className="text-gray-500 dark:text-gray-400" />
                  Full Name
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="form-label flex items-center gap-2">
                  <FaEnvelope className="text-gray-500 dark:text-gray-400" />
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-input"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="form-label flex items-center gap-2">
                  <FaGlobe className="text-gray-500 dark:text-gray-400" />
                  Default Currency
                </label>
                <select
                  className="form-input"
                  value={profileData.currency}
                  onChange={(e) => setProfileData({ ...profileData, currency: e.target.value })}
                >
                  {currencies.map(curr => (
                    <option key={curr.code} value={curr.code}>
                      {curr.symbol} - {curr.name} ({curr.code})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full md:w-auto"
              >
                {loading ? 'Updating...' : 'Update Profile'}
              </button>
            </form>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-gray-100">Change Password</h2>
            <form onSubmit={handlePasswordChange} className="space-y-6">
              <div>
                <label className="form-label flex items-center gap-2">
                  <FaLock className="text-gray-500 dark:text-gray-400" />
                  Current Password
                </label>
                <input
                  type="password"
                  className="form-input"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="form-label flex items-center gap-2">
                  <FaLock className="text-gray-500 dark:text-gray-400" />
                  New Password
                </label>
                <input
                  type="password"
                  className="form-input"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="form-label flex items-center gap-2">
                  <FaLock className="text-gray-500 dark:text-gray-400" />
                  Confirm New Password
                </label>
                <input
                  type="password"
                  className="form-input"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  required
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full md:w-auto"
              >
                {loading ? 'Changing...' : 'Change Password'}
              </button>
            </form>
          </div>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-gray-100">Appearance & Settings</h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center gap-3">
                  {theme === 'light' ? (
                    <FaSun className="text-yellow-500 text-2xl" />
                  ) : (
                    <FaMoon className="text-blue-500 text-2xl" />
                  )}
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">Theme</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Current: {theme === 'light' ? 'Light Mode' : 'Dark Mode'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={toggleTheme}
                  className="btn btn-primary"
                >
                  Switch to {theme === 'light' ? 'Dark' : 'Light'}
                </button>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <FaGlobe className="text-primary text-xl" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">Currency Display</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Your selected currency ({user?.currency}) will be used throughout the application.
                  Change it in the Profile Info tab.
                </p>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">💡 Quick Tips</h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                  <li>Theme preference is saved automatically</li>
                  <li>Currency changes affect all financial displays</li>
                  <li>Use keyboard shortcut Alt+T to toggle theme (coming soon)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <FaBell className="text-primary" />
              Email Notifications
            </h2>
            
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Choose which email reminders you'd like to receive. These help you stay on top of your finances!
            </p>

            <div className="space-y-4">
              {/* Daily Reminder */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">📝 Daily Transaction Reminder</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Get reminded every day at 9 AM to log your transactions
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPreferences.dailyReminder}
                    onChange={(e) => handleEmailPreferencesUpdate('dailyReminder', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Overspending Alert */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">⚠️ Overspending Alert</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Get notified at 6 PM if your expenses exceed income
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPreferences.overspendingAlert}
                    onChange={(e) => handleEmailPreferencesUpdate('overspendingAlert', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Budget Warning */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">🔔 Budget Warnings</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Get alerts when you reach 80%, 90%, or 100% of your budget
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPreferences.budgetWarning}
                    onChange={(e) => handleEmailPreferencesUpdate('budgetWarning', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Goal Milestone */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">🎉 Goal Milestones</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Celebrate when you reach 25%, 50%, 75%, or 100% of your goals
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPreferences.goalMilestone}
                    onChange={(e) => handleEmailPreferencesUpdate('goalMilestone', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Inactivity Reminder */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">📅 Inactivity Reminder</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Get reminded every 3 days if you haven't logged any transactions
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPreferences.inactivityReminder}
                    onChange={(e) => handleEmailPreferencesUpdate('inactivityReminder', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Weekly Summary */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">📊 Weekly Summary</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Receive a weekly financial report every Monday at 10 AM
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPreferences.weeklySummary}
                    onChange={(e) => handleEmailPreferencesUpdate('weeklySummary', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/30 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 mt-6">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  💡 <strong>Note:</strong> Make sure your email is correct in Profile Info to receive these notifications!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
