import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/Loading';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex justify-center items-center py-8 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-200 via-pink-100 to-purple-300 dark:from-purple-950 dark:via-pink-950 dark:to-purple-900 page-transition">
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-800 dark:to-pink-800 rounded-2xl p-8 shadow-2xl w-full max-w-md border border-purple-200 dark:border-purple-600 fade-in hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full mb-4 shadow-lg">
            <span className="text-2xl">💰</span>
          </div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Welcome Back</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Sign in to manage your finances smartly</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 mb-6">
          <div className="space-y-2">
            <label className="form-label flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"/>
              </svg>
              Email Address
            </label>
            <input
              type="email"
              name="email"
              className="form-input h-12 pl-10"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="your@email.com"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <label className="form-label flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
              Password
            </label>
            <input
              type="password"
              name="password"
              className="form-input h-12 pl-10"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn btn-primary w-full py-3 text-base font-semibold mt-6 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200" disabled={loading}>
            {loading ? (
              <>
                <Spinner size="sm" />
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/>
                </svg>
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-6 border-t border-gray-100 dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            New to BudgetMate?{' '}
            <Link to="/register" className="text-transparent bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text font-semibold hover:from-purple-700 hover:to-purple-800 transition-all duration-200">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
