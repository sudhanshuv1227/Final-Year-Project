const express = require('express');
const router = express.Router();
const Goal = require('../models/Goal');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const auth = require('../middleware/auth');

// @route   GET /api/goals
// @desc    Get all goals for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query;
    const query = { user: req.user._id };
    
    if (status) query.status = status;

    const goals = await Goal.find(query).sort({ deadline: 1 });

    const goalsWithProgress = goals.map(goal => {
      // Check if goal deadline has passed
      const now = new Date();
      const isOverdue = goal.deadline < now && goal.status === 'active';
      
      // Update status if overdue
      if (isOverdue) {
        goal.status = 'failed';
        goal.save();
      }
      
      return {
        ...goal.toObject(),
        progress: (goal.currentAmount / goal.targetAmount) * 100,
        remaining: goal.targetAmount - goal.currentAmount
      };
    });

    res.json(goalsWithProgress);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/goals
// @desc    Create goal
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const goal = new Goal({
      ...req.body,
      user: req.user._id
    });

    await goal.save();
    res.status(201).json(goal);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/goals/:id
// @desc    Update goal
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    goal = await Goal.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(goal);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/goals/:id/contribute
// @desc    Add contribution to goal
// @access  Private
router.put('/:id/contribute', auth, async (req, res) => {
  try {
    const { amount } = req.body;

    let goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    // Find or create a "Savings" category for goal contributions
    let savingsCategory = await Category.findOne({
      user: req.user._id,
      name: 'Savings',
      type: 'expense'
    });

    if (!savingsCategory) {
      savingsCategory = await Category.create({
        user: req.user._id,
        name: 'Savings',
        type: 'expense',
        icon: '💰',
        isDefault: false
      });
    }

    // Create a transaction for this contribution
    await Transaction.create({
      user: req.user._id,
      type: 'expense',
      amount: amount,
      category: savingsCategory._id,
      description: `Contribution to goal: ${goal.name}`,
      date: new Date(),
      paymentMethod: 'savings'
    });

    goal.currentAmount += amount;

    if (goal.currentAmount >= goal.targetAmount) {
      goal.status = 'completed';
    }

    await goal.save();
    res.json(goal);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/goals/:id
// @desc    Delete goal
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    await Goal.findByIdAndDelete(req.params.id);
    res.json({ message: 'Goal deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;