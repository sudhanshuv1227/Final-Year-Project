const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  checkAllAlerts,
  checkOverspendingSpike,
  checkBudgetViolationPattern,
  checkLowSavingsRate,
  checkIncomeDropDetection,
  checkUnusualTransactionPattern
} = require('../services/smartAlerts');

// @route   GET /api/alerts
// @desc    Get all smart alerts for current user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const alerts = await checkAllAlerts(req.user.id);
    
    res.json({
      success: true,
      count: alerts.length,
      alerts: alerts.sort((a, b) => {
        const severityOrder = { critical: 0, high: 1, warning: 2, info: 3 };
        return severityOrder[a.severity] - severityOrder[b.severity];
      })
    });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ message: 'Server error while fetching alerts' });
  }
});

// @route   GET /api/alerts/overspending
// @desc    Get overspending spike alerts
// @access  Private
router.get('/overspending', auth, async (req, res) => {
  try {
    const alerts = await checkOverspendingSpike(req.user.id);
    res.json({ success: true, alerts });
  } catch (error) {
    console.error('Error fetching overspending alerts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/alerts/budget-violations
// @desc    Get budget violation pattern alerts
// @access  Private
router.get('/budget-violations', auth, async (req, res) => {
  try {
    const alerts = await checkBudgetViolationPattern(req.user.id);
    res.json({ success: true, alerts });
  } catch (error) {
    console.error('Error fetching budget violation alerts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/alerts/savings
// @desc    Get low savings rate alerts
// @access  Private
router.get('/savings', auth, async (req, res) => {
  try {
    const alerts = await checkLowSavingsRate(req.user.id);
    res.json({ success: true, alerts });
  } catch (error) {
    console.error('Error fetching savings alerts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/alerts/income
// @desc    Get income drop detection alerts
// @access  Private
router.get('/income', auth, async (req, res) => {
  try {
    const alerts = await checkIncomeDropDetection(req.user.id);
    res.json({ success: true, alerts });
  } catch (error) {
    console.error('Error fetching income alerts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/alerts/unusual
// @desc    Get unusual transaction pattern alerts
// @access  Private
router.get('/unusual', auth, async (req, res) => {
  try {
    const alerts = await checkUnusualTransactionPattern(req.user.id);
    res.json({ success: true, alerts });
  } catch (error) {
    console.error('Error fetching unusual transaction alerts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
