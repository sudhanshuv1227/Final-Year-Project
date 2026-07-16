import React from 'react';
import { FaChartLine, FaShieldAlt, FaBell, FaMobileAlt, FaUsers, FaLightbulb } from 'react-icons/fa';

const About = () => {
  const features = [
    {
      icon: <FaChartLine className="text-4xl text-primary" />,
      title: 'Smart Analytics',
      description: 'Powerful insights and reports to help you understand your spending patterns and make informed decisions.'
    },
    {
      icon: <FaShieldAlt className="text-4xl text-secondary" />,
      title: 'Secure & Private',
      description: 'Bank-level encryption and security measures to keep your financial data safe and confidential.'
    },
    {
      icon: <FaBell className="text-4xl text-warning" />,
      title: 'Smart Reminders',
      description: 'Automated email notifications for budgets, goals, and important financial milestones.'
    },
    {
      icon: <FaMobileAlt className="text-4xl text-danger" />,
      title: 'Mobile Friendly',
      description: 'Access your finances anywhere with our fully responsive mobile-optimized interface.'
    },
    {
      icon: <FaUsers className="text-4xl text-primary" />,
      title: 'Multi-Currency',
      description: 'Support for multiple currencies including USD, EUR, GBP, INR, and JPY.'
    },
    {
      icon: <FaLightbulb className="text-4xl text-secondary" />,
      title: 'Goal Tracking',
      description: 'Set and track financial goals with visual progress indicators and milestone celebrations.'
    }
  ];

  const team = [
    {
      name: 'Aarav Sharma',
      role: 'Founder & CEO',
      bio: 'Passionate about helping people achieve financial freedom through smart money management.'
    },
    {
      name: 'Priya Iyer',
      role: 'Head of Product',
      bio: 'Designing intuitive financial tools that make money management simple and enjoyable.'
    },
    {
      name: 'Rohan Mehta',
      role: 'Lead Developer',
      bio: 'Building secure, scalable solutions for modern personal finance management.'
    }
  ];

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12 md:mb-16">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            About BudgetMate
          </h1>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Your trusted partner in achieving financial wellness and building a secure future.
          </p>
        </div>

        {/* Mission Section */}
        <div className="card mb-8 md:mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                Our Mission
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                We believe everyone deserves access to powerful financial tools that help them take control of their money. 
                Our mission is to make personal finance management simple, intuitive, and accessible to everyone.
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                Whether you're saving for a dream vacation, paying off debt, or building wealth for retirement, 
                BudgetMate provides the tools and insights you need to achieve your financial goals.
              </p>
            </div>
            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg p-8 md:p-12">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="text-4xl">💰</div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-100">10,000+</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Active Users</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-4xl">📊</div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-100">$5M+</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Money Managed</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-4xl">🎯</div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-100">95%</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">User Satisfaction</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 dark:text-gray-100 mb-8 md:mb-12">
            Why Choose Us
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="card hover:shadow-xl transition-shadow">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        <div className="mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 dark:text-gray-100 mb-8 md:mb-12">
            Meet Our Team
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {team.map((member, index) => (
              <div key={index} className="card text-center hover:shadow-xl transition-shadow">
                <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white text-3xl font-bold">
                  {member.name.charAt(0)}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  {member.name}
                </h3>
                <p className="text-primary font-medium mb-3">{member.role}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Values Section */}
        <div className="card bg-gradient-to-br from-primary/5 to-secondary/5">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 dark:text-gray-100 mb-8">
            Our Core Values
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex gap-4">
              <div className="text-3xl">🎯</div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Simplicity</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  We make complex financial management simple and accessible for everyone.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-3xl">🔒</div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Security</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Your financial data is protected with industry-leading security measures.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-3xl">💡</div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Innovation</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Continuously improving with new features and smarter insights.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-3xl">🤝</div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Trust</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Building long-term relationships based on transparency and reliability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
