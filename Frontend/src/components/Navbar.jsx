import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaSun, FaMoon, FaUser, FaBars, FaTimes, FaChartLine, FaMoneyBillWave, FaWallet, FaBullseye, FaChartPie, FaHeartbeat, FaTags, FaSignOutAlt, FaBell, FaLightbulb } from 'react-icons/fa';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  if (!isAuthenticated) {
    // Top navbar for non-authenticated users
    return (
      <nav className="bg-white dark:bg-gray-800 shadow-lg dark:shadow-2xl sticky top-0 z-50 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link 
              to="/" 
              className="text-xl md:text-2xl font-bold text-primary hover:text-primary-dark transition-colors flex items-center gap-2"
            >
              <FaWallet className="text-2xl" />
              <span className="hidden sm:inline">
                <span className="text-purple-500">B</span>
                <span className="text-blue-500">u</span>
                <span className="text-green-500">d</span>
                <span className="text-yellow-500">g</span>
                <span className="text-orange-500">e</span>
                <span className="text-red-500">t</span>
                <span className="text-pink-500">M</span>
                <span className="text-purple-500">a</span>
                <span className="text-indigo-500">t</span>
                <span className="text-teal-500">e</span>
              </span>
              <span className="sm:hidden">BM</span>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
              <Link 
                to="/" 
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-all"
              >
                Home
              </Link>
              <Link 
                to="/about" 
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-all"
              >
                About
              </Link>
              <Link 
                to="/contact" 
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-all"
              >
                Contact
              </Link>
              <Link 
                to="/testimonials" 
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-all"
              >
                Success Stories
              </Link>
              <button
                onClick={toggleTheme}
                className="p-2 ml-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
              </button>
              
              {/* Separator */}
              <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-2"></div>
              
              <Link 
                to="/login" 
                className="ml-2 px-4 py-2 text-sm font-medium text-primary dark:text-blue-400 border-2 border-primary dark:border-blue-400 hover:bg-primary hover:text-white dark:hover:bg-blue-600 dark:hover:border-blue-600 rounded-md transition-all duration-200"
              >
                Login
              </Link>
              <Link 
                to="/register" 
                className="px-4 py-2 text-sm font-medium bg-primary hover:bg-primary-dark dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-md transition-all duration-200 shadow-sm hover:shadow-md"
              >
                Sign Up
              </Link>
            </div>

            {/* Mobile Navigation */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
              </button>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                aria-label="Toggle menu"
              >
                {sidebarOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {sidebarOpen && (
            <div className="md:hidden border-t border-gray-200 dark:border-gray-700">
              <div className="px-2 pt-2 pb-3 space-y-1">
                <Link 
                  to="/" 
                  onClick={() => setSidebarOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-all"
                >
                  Home
                </Link>
                <Link 
                  to="/about" 
                  onClick={() => setSidebarOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-all"
                >
                  About
                </Link>
                <Link 
                  to="/contact" 
                  onClick={() => setSidebarOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-all"
                >
                  Contact
                </Link>
                <Link 
                  to="/testimonials" 
                  onClick={() => setSidebarOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary transition-all"
                >
                  Success Stories
                </Link>
                
                {/* Auth Buttons */}
                <div className="pt-4 pb-2 space-y-2">
                  <Link 
                    to="/login" 
                    onClick={() => setSidebarOpen(false)}
                    className="block w-full px-3 py-2 text-center text-base font-medium text-primary dark:text-blue-400 border-2 border-primary dark:border-blue-400 hover:bg-primary hover:text-white dark:hover:bg-blue-600 dark:hover:border-blue-600 rounded-md transition-all"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setSidebarOpen(false)}
                    className="block w-full px-3 py-2 text-center text-base font-medium bg-primary hover:bg-primary-dark dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-md transition-all shadow-sm"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    );
  }

  const menuItems = [
    { path: '/dashboard', icon: FaChartLine, label: 'Dashboard' },
    { path: '/financial-insights', icon: FaLightbulb, label: 'Financial Insights' },
    { path: '/transactions', icon: FaMoneyBillWave, label: 'Transactions' },
    { path: '/budgets', icon: FaWallet, label: 'Budgets' },
    { path: '/goals', icon: FaBullseye, label: 'Goals' },
    { path: '/reports', icon: FaChartPie, label: 'Reports' },
    // { path: '/health-score', icon: FaHeartbeat, label: 'Health Score' },
    // { path: '/smart-alerts', icon: FaBell, label: 'Smart Alerts' },
    { path: '/categories', icon: FaTags, label: 'Categories' },
  ];

  return (
    <>
      {/* Mobile top header */}
      <div className="lg:hidden bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="flex justify-between items-center px-4 py-3">
          <Link to="/dashboard" className="flex items-center gap-2 text-xl font-bold text-primary">
            <FaWallet /> BM
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              aria-label="Toggle menu"
            >
              <FaBars size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Left sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-lg transform transition-transform duration-300 z-50 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <Link to="/dashboard" className="flex items-center gap-2 text-xl font-bold text-primary" onClick={() => setSidebarOpen(false)}>
                <FaWallet /> <span>
                <span className="text-green-500">B</span>
                <span className="text-blue-500">u</span>
                <span className="text-purple-500">d</span>
                <span className="text-orange-500">g</span>
                <span className="text-red-500">e</span>
                <span className="text-yellow-500">t</span>
                <span className="text-indigo-500">M</span>
                <span className="text-pink-500">a</span>
                <span className="text-teal-500">t</span>
                <span className="text-cyan-500">e</span>
              </span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <FaTimes size={20} />
              </button>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                      isActive(item.path)
                        ? 'bg-primary text-white shadow-md'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="hidden lg:flex items-center gap-3 w-full px-4 py-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all mb-2"
            >
              {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
              <span>Toggle Theme</span>
            </button>

            {/* Profile Link */}
            <Link
              to="/profile"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all mb-2 ${
                isActive('/profile')
                  ? 'bg-primary text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <FaUser size={18} />
              <span>Profile</span>
            </Link>

            {/* User Info & Logout */}
            <div className="px-4 py-2 mb-2">
              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 truncate">{user?.email}</p>
            </div>
            
            <button
              onClick={() => {
                logout();
                setSidebarOpen(false);
              }}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-danger hover:bg-red-50 dark:hover:bg-red-900/20 transition-all font-medium"
            >
              <FaSignOutAlt size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
