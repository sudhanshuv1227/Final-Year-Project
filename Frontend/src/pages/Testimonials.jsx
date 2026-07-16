import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaQuoteLeft, FaArrowRight, FaTwitter, FaLinkedin, FaCheckCircle } from 'react-icons/fa';

const Testimonials = () => {
  const testimonials = [
    {
      id: 1,
      name: 'Ananya Kapoor',
      role: 'Freelance Designer',
      avatar: 'AK',
      rating: 5,
      content: 'BudgetMate has completely transformed how I handle my finances. The budget tracking feature helped me save 30% more each month!',
      achievement: 'Saved $5,000 in 6 months',
      social: { twitter: '#', linkedin: '#' }
    },
    {
      id: 2,
      name: 'Rohit Malhotra',
      role: 'Software Engineer',
      avatar: 'RM',
      rating: 5,
      content: 'The analytics and insights are incredible. I finally understand where my money goes and can make informed decisions about my investments.',
      achievement: 'Investment portfolio up 45%',
      social: { twitter: '#', linkedin: '#' }
    },
    {
      id: 3,
      name: 'Neha Verma',
      role: 'Marketing Manager',
      avatar: 'NV',
      rating: 5,
      content: 'Goal tracking feature is amazing! I paid off my credit card debt in just 8 months. The visual progress kept me motivated.',
      achievement: 'Debt-free in 8 months',
      social: { twitter: '#', linkedin: '#' }
    },
    {
      id: 4,
      name: 'Vikram Singh',
      role: 'Small Business Owner',
      avatar: 'VS',
      rating: 5,
      content: 'As a business owner, managing personal and business finances was challenging. This tool made it simple and saved me hours each month.',
      achievement: '10 hours saved per month',
      social: { twitter: '#', linkedin: '#' }
    },
    {
      id: 5,
      name: 'Meera Nair',
      role: 'Teacher',
      avatar: 'MN',
      rating: 5,
      content: 'The mobile app is fantastic! I can check my finances on the go and never miss a budget alert. It\'s like having a financial advisor in my pocket.',
      achievement: 'Perfect budget adherence',
      social: { twitter: '#', linkedin: '#' }
    },
    {
      id: 6,
      name: 'Arjun Patel',
      role: 'Retiree',
      avatar: 'AP',
      rating: 5,
      content: 'I wish I had this tool earlier! It helped me plan my retirement perfectly and now I enjoy my golden years without financial worries.',
      achievement: 'Retirement goal achieved',
      social: { twitter: '#', linkedin: '#' }
    }
  ];

  const achievements = [
    { number: '$2.5M+', label: 'Total Saved by Users', icon: '💰' },
    { number: '10K+', label: 'Lives Transformed', icon: '🎯' },
    { number: '50%', label: 'Average Savings Increase', icon: '📈' },
    { number: '4.9/5', label: 'User Rating', icon: '⭐' }
  ];

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <FaStar
        key={i}
        className={`text-lg ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full mb-6 shadow-2xl">
              <FaQuoteLeft className="text-3xl text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              <span className="bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
                Success Stories from
              </span>
              <br />
              <span className="bg-gradient-to-r from-purple-700 to-purple-800 bg-clip-text text-transparent">
                Our Users
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Real people, real results. See how BudgetMate is helping thousands achieve their financial goals.
            </p>
          </div>

          {/* Achievement Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
            {achievements.map((achievement, index) => (
              <div key={index} className="text-center bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="text-4xl mb-2">{achievement.icon}</div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{achievement.number}</div>
                <div className="text-gray-600 dark:text-gray-400">{achievement.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                {/* Rating */}
                <div className="flex mb-4">
                  {renderStars(testimonial.rating)}
                </div>

                {/* Content */}
                <div className="mb-6">
                  <FaQuoteLeft className="text-purple-500 text-2xl mb-4 opacity-20" />
                  <p className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
                    {testimonial.content}
                  </p>
                </div>

                {/* Achievement Badge */}
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 px-3 py-1 rounded-full mb-6">
                  <FaCheckCircle className="text-green-500 text-sm" />
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">
                    {testimonial.achievement}
                  </span>
                </div>

                {/* Author */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {testimonial.social.twitter && (
                      <a
                        href={testimonial.social.twitter}
                        className="text-gray-400 hover:text-blue-500 transition-colors"
                        aria-label="Twitter"
                      >
                        <FaTwitter />
                      </a>
                    )}
                    {testimonial.social.linkedin && (
                      <a
                        href={testimonial.social.linkedin}
                        className="text-gray-400 hover:text-blue-700 transition-colors"
                        aria-label="LinkedIn"
                      >
                        <FaLinkedin />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Write Your Own Success Story?
          </h2>
          <p className="text-xl text-purple-100 mb-8">
            Join thousands of users who have transformed their financial lives with BudgetMate
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-purple-600 font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              Start Your Journey
              <FaArrowRight />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-8 py-4 bg-purple-500 text-white font-semibold rounded-lg hover:bg-purple-400 transition-all duration-200"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Testimonials;
