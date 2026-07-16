const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Budget = require('../models/Budget');
const { generateBudgetRecommendations, checkBudgetAdherence } = require('../services/budgetRecommendations');

/**
 * @route   GET /api/recommendations/budget
 * @desc    Get personalized budget recommendations based on 3-month spending
 * @access  Private
 */
router.get('/budget', auth, async (req, res) => {
  try {
    const recommendations = await generateBudgetRecommendations(req.user.id);
    res.json(recommendations);
  } catch (error) {
    console.error('Error fetching budget recommendations:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/recommendations/budget/accept
 * @desc    Accept a budget recommendation and create/update budget
 * @access  Private
 */
router.post('/budget/accept', auth, async (req, res) => {
  try {
    const { categoryId, recommendedAmount, startDate, endDate } = req.body;

    if (!categoryId || !recommendedAmount) {
      return res.status(400).json({ message: 'Category ID and recommended amount are required' });
    }

    // Set default dates if not provided
    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = endDate
      ? new Date(endDate)
      : new Date(now.getFullYear(), now.getMonth() + 1, 0); // Last day of current month

    // Check if budget exists
    let budget = await Budget.findOne({
      user: req.user.id,
      category: categoryId,
      period: 'monthly'
    });

    if (budget) {
      // Update existing budget
      budget.amount = recommendedAmount;
      budget.isRecommendation = true;
      budget.acceptedAt = new Date();
      budget.startDate = start;
      budget.endDate = end;
      await budget.save();
    } else {
      // Create new budget
      budget = new Budget({
        user: req.user.id,
        category: categoryId,
        amount: recommendedAmount,
        period: 'monthly',
        isRecommendation: true,
        acceptedAt: new Date(),
        startDate: start,
        endDate: end
      });
      await budget.save();
    }

    // Populate category details
    await budget.populate('category');

    res.json({
      message: 'Budget recommendation accepted successfully',
      budget
    });
  } catch (error) {
    console.error('Error accepting budget recommendation:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/recommendations/budget/adherence/:categoryId
 * @desc    Check if user is following their budget for a category
 * @access  Private
 */
router.get('/budget/adherence/:categoryId', auth, async (req, res) => {
  try {
    const budget = await Budget.findOne({
      user: req.user.id,
      category: req.params.categoryId,
      period: 'monthly'
    });

    if (!budget) {
      return res.status(404).json({ message: 'No budget found for this category' });
    }

    const adherence = await checkBudgetAdherence(req.user.id, req.params.categoryId, budget.amount);
    
    res.json({
      categoryId: req.params.categoryId,
      ...adherence
    });
  } catch (error) {
    console.error('Error checking budget adherence:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
