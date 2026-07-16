const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');

// Update profile
router.put('/update', auth, async (req, res) => {
  try {
    const { name, email, currency } = req.body;
    const userId = req.user.id;

    // Check if email is already taken by another user
    if (email !== req.user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      userId,
      { name, email, currency },
      { new: true, runValidators: true }
    ).select('-password');

    // Generate new token with updated info
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });

    res.json({ token, user });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Change password
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Get user with password
    const user = await User.findById(userId);

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get email preferences
router.get('/email-preferences', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('emailPreferences');
    res.json(user.emailPreferences || {});
  } catch (error) {
    console.error('Error getting email preferences:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update email preferences
router.put('/email-preferences', auth, async (req, res) => {
  try {
    const { emailPreferences } = req.body;
    const userId = req.user.id;

    const user = await User.findByIdAndUpdate(
      userId,
      { emailPreferences },
      { new: true, runValidators: true }
    ).select('emailPreferences');

    res.json({ message: 'Email preferences updated successfully', emailPreferences: user.emailPreferences });
  } catch (error) {
    console.error('Error updating email preferences:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
