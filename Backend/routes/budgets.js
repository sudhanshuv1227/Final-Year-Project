const express = require('express');
const router = express.Router();
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// @route   GET /api/budgets
// @desc    Get all budgets for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user._id })
      .populate('category', 'name icon color')
      .sort({ createdAt: -1 });

    // Calculate spent amount for each budget based on current period
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const now = new Date();
        let startDate, endDate;

        // Calculate current period dates based on budget period
        if (budget.period === 'weekly') {
          const dayOfWeek = now.getDay();
          // Convert Sunday (0) to 7 to start week on Monday
          const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
          startDate = new Date(now);
          startDate.setDate(now.getDate() - daysToMonday);
          startDate.setHours(0, 0, 0, 0);
          endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + 6);
          endDate.setHours(23, 59, 59, 999);
        } else if (budget.period === 'monthly') {
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        } else if (budget.period === 'yearly') {
          startDate = new Date(now.getFullYear(), 0, 1);
          endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        }

        const spent = await Transaction.aggregate([
          {
            $match: {
              user: req.user._id,
              category: budget.category._id,
              type: 'expense',
              date: {
                $gte: startDate,
                $lte: endDate
              }
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$amount' }
            }
          }
        ]);

        return {
          ...budget.toObject(),
          spent: spent[0]?.total || 0,
          remaining: budget.amount - (spent[0]?.total || 0),
          percentageUsed: ((spent[0]?.total || 0) / budget.amount) * 100,
          currentPeriodStart: startDate,
          currentPeriodEnd: endDate
        };
      })
    );

    res.json(budgetsWithSpent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/budgets
// @desc    Create budget
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { period, startDate } = req.body;
    
    // Calculate endDate based on period
    const start = new Date(startDate);
    let endDate;
    
    if (period === 'weekly') {
      endDate = new Date(start);
      endDate.setDate(start.getDate() + 6);
    } else if (period === 'monthly') {
      endDate = new Date(start.getFullYear(), start.getMonth() + 1, 0);
    } else if (period === 'yearly') {
      endDate = new Date(start.getFullYear(), 11, 31);
    }
    
    const budget = new Budget({
      ...req.body,
      endDate,
      user: req.user._id
    });

    await budget.save();
    await budget.populate('category', 'name icon color');

    // Calculate spent amount for the budget (same as GET endpoint)
    const now = new Date();
    let currentStart, currentEnd;

    if (budget.period === 'weekly') {
      const dayOfWeek = now.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      currentStart = new Date(now);
      currentStart.setDate(now.getDate() - daysToMonday);
      currentStart.setHours(0, 0, 0, 0);
      currentEnd = new Date(currentStart);
      currentEnd.setDate(currentStart.getDate() + 6);
      currentEnd.setHours(23, 59, 59, 999);
    } else if (budget.period === 'monthly') {
      currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
      currentEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else if (budget.period === 'yearly') {
      currentStart = new Date(now.getFullYear(), 0, 1);
      currentEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    }

    const spent = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          category: budget.category._id,
          type: 'expense',
          date: {
            $gte: currentStart,
            $lte: currentEnd
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const budgetResponse = {
      ...budget.toObject(),
      spent: spent[0]?.total || 0,
      remaining: budget.amount - (spent[0]?.total || 0),
      percentageUsed: ((spent[0]?.total || 0) / budget.amount) * 100,
      currentPeriodStart: currentStart,
      currentPeriodEnd: currentEnd
    };

    res.status(201).json(budgetResponse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/budgets/:id
// @desc    Update budget
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let budget = await Budget.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    budget = await Budget.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('category', 'name icon color');

    res.json(budget);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/budgets/:id
// @desc    Delete budget
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    await Budget.findByIdAndDelete(req.params.id);
    res.json({ message: 'Budget deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
