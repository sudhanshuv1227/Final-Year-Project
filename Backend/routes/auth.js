const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Category = require('../models/Category');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// Default categories
const defaultCategories = [
  // Expense categories
  { name: 'Food & Dining', type: 'expense', icon: '🍲', color: '#EF4444', isDefault: true },
  { name: 'Transportation', type: 'expense', icon: '🚗', color: '#F59E0B', isDefault: true },
  { name: 'Shopping', type: 'expense', icon: '🛍️', color: '#EC4899', isDefault: true },
  { name: 'Entertainment', type: 'expense', icon: '🎬', color: '#8B5CF6', isDefault: true },
  { name: 'Bills & Utilities', type: 'expense', icon: '💡', color: '#10B981', isDefault: true },
  { name: 'Healthcare', type: 'expense', icon: '⚕️', color: '#06B6D4', isDefault: true },
  { name: 'Education', type: 'expense', icon: '�🏻‍🎓', color: '#3B82F6', isDefault: true },
  { name: 'Other Expenses', type: 'expense', icon: '📦', color: '#6B7280', isDefault: true },
  // Income categories
  { name: 'Salary', type: 'income', icon: '💰', color: '#10B981', isDefault: true },
  { name: 'Freelance', type: 'income', icon: '💸', color: '#3B82F6', isDefault: true },
  { name: 'Investment', type: 'income', icon: '📈', color: '#8B5CF6', isDefault: true },
  { name: 'Other Income', type: 'income', icon: '💵', color: '#6B7280', isDefault: true }
];

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, currency } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    user = new User({
      name,
      email,
      password,
      currency: currency || 'USD'
    });

    await user.save();

    // Create default categories for user
    const categories = defaultCategories.map(cat => ({
      ...cat,
      user: user._id
    }));
    await Category.insertMany(categories);

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
