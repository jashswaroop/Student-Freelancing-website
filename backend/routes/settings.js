const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const User = require('../models/User');

/**
 * @route   PUT api/settings/password
 * @desc    Update user password
 * @access  Private
 */
router.put('/password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  try {
    // Get user from database
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    // Check if current password matches
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await User.findByIdAndUpdate(req.user.id, { password: hashedPassword });

    res.json({ msg: 'Password updated successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

/**
 * @route   PUT api/settings/notifications
 * @desc    Update notification preferences
 * @access  Private
 */
router.put('/notifications', auth, async (req, res) => {
  const { notificationPreferences } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    // Update notification preferences
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id, 
      { notificationPreferences }, 
      { new: true }
    );

    // Remove password from response
    const userResponse = { ...updatedUser };
    delete userResponse.password;

    res.json(userResponse);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

/**
 * @route   PUT api/settings/privacy
 * @desc    Update privacy settings
 * @access  Private
 */
router.put('/privacy', auth, async (req, res) => {
  const { privacySettings } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    // Update privacy settings
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id, 
      { privacySettings }, 
      { new: true }
    );

    // Remove password from response
    const userResponse = { ...updatedUser };
    delete userResponse.password;

    res.json(userResponse);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;