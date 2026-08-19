const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

// @route   GET /notifications
// @desc    Get notifications for logged in user (or admin)
// @access  Private
router.get('/notifications', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'admin') {
      query.role = 'admin';
    } else {
      query.userId = req.user._id;
      query.role = 'user';
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50); // Limit to last 50 notifications

    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving notifications.' });
  }
});

// @route   PUT /notifications/:id/read
// @desc    Mark a notification as read
// @access  Private
router.put('/notifications/:id/read', protect, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    // Authorization check
    if (req.user.role === 'admin') {
      if (notification.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied.' });
      }
    } else {
      if (notification.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied.' });
      }
    }

    notification.isRead = true;
    await notification.save();

    res.json({ message: 'Notification marked as read.', notification });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating notification status.' });
  }
});

// @route   PUT /notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/notifications/read-all', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'admin') {
      query.role = 'admin';
    } else {
      query.userId = req.user._id;
      query.role = 'user';
    }

    await Notification.updateMany(query, { isRead: true });

    res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error marking notifications as read.' });
  }
});

module.exports = router;
