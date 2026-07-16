import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { FinanceProvider } from './context/FinanceContext';
import { ThemeProvider } from './context/ThemeContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PublicLayout from './components/PublicLayout';
import ScrollToTop from './components/ScrollToTop';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Goals from './pages/Goals';
import Reports from './pages/Reports';
import Categories from './pages/Categories';
import FinancialInsights from './pages/FinancialInsights';
import Profile from './pages/Profile';
import Contact from './pages/Contact';
import About from './pages/About';
import Home from './pages/Home';
import Testimonials from './pages/Testimonials';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <ThemeProvider>
        <AuthProvider>
          <FinanceProvider>
            <div className="App min-h-screen bg-purple-100 dark:bg-gray-900">
              <Routes>
                {/* Public routes with top navbar and centered content */}
                <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
                <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
                <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />
                <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
                <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
                <Route path="/testimonials" element={<PublicLayout><Testimonials /></PublicLayout>} />
                
                {/* Private routes with sidebar */}
                <Route
                  path="/dashboard"
                  element={
                    <PrivateRoute>
                      <div className="flex min-h-screen">
                        <Navbar />
                        <div className="flex-grow w-full lg:ml-64 flex flex-col transition-all duration-300">
                          <main className="flex-grow">
                            <Dashboard />
                          </main>
                          <Footer />
                        </div>
                      </div>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/transactions"
                  element={
                    <PrivateRoute>
                      <div className="flex min-h-screen">
                        <Navbar />
                        <div className="flex-grow w-full lg:ml-64 flex flex-col transition-all duration-300">
                          <main className="flex-grow">
                            <Transactions />
                          </main>
                          <Footer />
                        </div>
                      </div>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/budgets"
                  element={
                    <PrivateRoute>
                      <div className="flex min-h-screen">
                        <Navbar />
                        <div className="flex-grow w-full lg:ml-64 flex flex-col transition-all duration-300">
                          <main className="flex-grow">
                            <Budgets />
                          </main>
                          <Footer />
                        </div>
                      </div>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/goals"
                  element={
                    <PrivateRoute>
                      <div className="flex min-h-screen">
                        <Navbar />
                        <div className="flex-grow w-full lg:ml-64 flex flex-col transition-all duration-300">
                          <main className="flex-grow">
                            <Goals />
                          </main>
                          <Footer />
                        </div>
                      </div>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <PrivateRoute>
                      <div className="flex min-h-screen">
                        <Navbar />
                        <div className="flex-grow w-full lg:ml-64 flex flex-col transition-all duration-300">
                          <main className="flex-grow">
                            <Reports />
                          </main>
                          <Footer />
                        </div>
                      </div>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/categories"
                  element={
                    <PrivateRoute>
                      <div className="flex min-h-screen">
                        <Navbar />
                        <div className="flex-grow w-full lg:ml-64 flex flex-col transition-all duration-300">
                          <main className="flex-grow">
                            <Categories />
                          </main>
                          <Footer />
                        </div>
                      </div>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/financial-insights"
                  element={
                    <PrivateRoute>
                      <div className="flex min-h-screen">
                        <Navbar />
                        <div className="flex-grow w-full lg:ml-64 flex flex-col transition-all duration-300">
                          <main className="flex-grow">
                            <FinancialInsights />
                          </main>
                          <Footer />
                        </div>
                      </div>
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <PrivateRoute>
                      <div className="flex min-h-screen">
                        <Navbar />
                        <div className="flex-grow w-full lg:ml-64 flex flex-col transition-all duration-300">
                          <main className="flex-grow">
                            <Profile />
                          </main>
                          <Footer />
                        </div>
                      </div>
                    </PrivateRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/dashboard" />} />
              </Routes>
            </div>
            <ToastContainer position="top-right" autoClose={3000} />
          </FinanceProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
