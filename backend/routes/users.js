const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Rental = require('../models/Rental');
const Book = require('../models/Book');
const History = require('../models/History');
const Order = require('../models/Order');
const { protect, isAdmin } = require('../middleware/auth');

// @route   GET /users
// @desc    Get all users with their borrowed books (Admin only)
// @access  Private/Admin
router.get('/users', protect, isAdmin, async (req, res) => {
  try {
    // Find all users with role 'user'
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
    
    // For each user, attach their active borrowed books
    const usersWithBooks = await Promise.all(
      users.map(async (user) => {
        const activeRentals = await Rental.find({
          userId: user._id,
          status: 'Active'
        }).populate('bookId', 'title');
        
        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          age: user.age,
          address: user.address,
          school: user.school,
          standard: user.standard,
          plan: user.plan || '₹250 Plan',
          createdAt: user.createdAt,
          borrowedBooks: activeRentals.map((r) => r.bookId ? r.bookId.title : 'Unknown Book')
        };
      })
    );
    
    res.json(usersWithBooks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving users list.' });
  }
});

// @route   GET /profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving profile.' });
  }
});

// @route   GET /history
// @desc    Get borrow/return history (User-specific, or all for Admin)
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }
    
    const history = await History.find(query)
      .populate('userId', 'name email standard')
      .populate('bookId', 'title author category')
      .sort({ date: -1 });
      
    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving history logs.' });
  }
});

// @route   GET /dashboard-stats
// @desc    Get dashboard metrics for administration (Admin only)
// @access  Private/Admin
router.get('/dashboard-stats', protect, isAdmin, async (req, res) => {
  try {
    // 📚 Total Books (different titles)
    const totalBooks = await Book.countDocuments();
    
    // 👦 Total Users (excluding admins)
    const totalUsers = await User.countDocuments({ role: 'user' });
    
    // 📖 Available Books (sum of availableCopies of active books)
    const books = await Book.find({ status: 'active' });
    const availableBooks = books.reduce((sum, book) => sum + book.availableCopies, 0);
    
    // 🔒 Borrowed Books (count of active rentals)
    const borrowedBooks = await Rental.countDocuments({ status: 'Active' });
    
    // Find unique user IDs that have at least one rental record
    const distinctUserIds = await Rental.distinct('userId');
    // Find all users who are in this list and have role: 'user'
    const borrowingUsers = await User.find({ _id: { $in: distinctUserIds }, role: 'user' });
    const subscribedUsers = borrowingUsers.length;

    // 💰 Total Revenue
    // Calculate total revenue from all active & completed orders, or fallback to subscription plan sums
    const completedOrders = await Order.find({
      status: { $in: ['RETURNED', 'BORROWED_ACTIVE', 'DELIVERED', 'RECEIVED', 'ORDER_CONFIRMED'] }
    });

    const planPrices = {
      '₹100 Plan': 100,
      '₹150 Plan': 150,
      '₹200 Plan': 200,
      '₹250 Plan': 250,
      '₹400 Plan': 400
    };

    let totalRevenue = 0;
    if (completedOrders.length > 0) {
      totalRevenue = completedOrders.reduce((sum, ord) => sum + (ord.totalAmount || 0), 0);
    } else {
      borrowingUsers.forEach(u => {
        const price = planPrices[u.plan] || 250;
        totalRevenue += price;
      });
    }
    
    // ⏰ Due Soon (Active rentals where dueDate is within the next 5 days)
    const now = new Date();
    const fiveDaysLater = new Date();
    fiveDaysLater.setDate(now.getDate() + 5);
    
    const dueSoon = await Rental.countDocuments({
      status: 'Active',
      dueDate: { $gte: now, $lte: fiveDaysLater }
    });

    // Order status counts
    const newOrders = await Order.countDocuments({ status: 'ORDER_PLACED' });
    const outForDelivery = await Order.countDocuments({ status: 'OUT_FOR_DELIVERY' });
    const deliveredOrders = await Order.countDocuments({ status: 'DELIVERED' });
    const activeRentals = await Rental.countDocuments({ status: 'Active' });
    const completedRentals = await Rental.countDocuments({ status: 'Returned' });
    const pendingReturns = await Rental.countDocuments({ returnStatus: 'RETURN_REQUESTED' });
    const completedOrdersCount = await Order.countDocuments({ status: { $in: ['RETURNED', 'BORROWED_ACTIVE'] } });

    res.json({
      totalBooks,
      totalUsers,
      subscribedUsers,
      availableBooks,
      borrowedBooks,
      totalRevenue,
      dueSoon,
      orderStats: {
        newOrders,
        awaitingConfirmation: newOrders,
        outForDelivery,
        deliveredOrders,
        awaitingReaderConfirmation: deliveredOrders,
        activeRentals,
        completedRentals,
        pendingReturns,
        completedOrdersCount
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error calculating dashboard statistics.' });
  }
});

// @route   DELETE /users/:id
// @desc    Delete a user (Admin only)
// @access  Private/Admin
router.delete('/users/:id', protect, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    
    // Clean up user's active rentals and order records if needed, or simply delete user
    // We will delete the user document
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error removing user.' });
  }
});

// @route   PUT /users/:id/plan
// @desc    Update user plan (Admin only)
// @access  Private/Admin
router.put('/users/:id/plan', protect, isAdmin, async (req, res) => {
  try {
    const { plan } = req.body;
    if (!plan) {
      return res.status(400).json({ message: 'Plan is required.' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { plan },
      { new: true, runValidators: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ message: 'User plan updated successfully.', user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating user plan.' });
  }
});

module.exports = router;
