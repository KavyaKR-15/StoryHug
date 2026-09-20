const express = require('express');
const router = express.Router();
const Rental = require('../models/Rental');
const Book = require('../models/Book');
const History = require('../models/History');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Order = require('../models/Order');
const { protect, isAdmin } = require('../middleware/auth');

// @route   POST /borrow/:bookId
// @desc    Borrow a book
// @access  Private
router.post('/borrow/:bookId', protect, async (req, res) => {
  try {
    const bookId = req.params.bookId;
    const userId = req.user._id;

    // 1. Check user active rentals limit
    const activeRentalsCount = await Rental.countDocuments({
      userId,
      status: 'Active'
    });

    const user = await User.findById(userId);
    const plan = user?.plan || '₹250 Plan';
    const planLimit = plan === '₹100 Plan' ? 2 : (plan === '₹150 Plan' ? 3 : (plan === '₹200 Plan' ? 2 : (plan === '₹400 Plan' ? 10 : 5)));

    if (activeRentalsCount >= planLimit) {
      return res.status(400).json({
        message: `Package limit reached. You can borrow up to ${planLimit} books at a time under the ${plan}.`
      });
    }

    // 2. Check book availability
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    if (book.availableCopies <= 0 || book.status === 'inactive') {
      return res.status(400).json({ message: 'This book is currently not available for borrowing.' });
    }

    // 3. Check if user already has an active borrow for the exact same book
    const alreadyBorrowed = await Rental.findOne({
      userId,
      bookId,
      status: 'Active'
    });

    if (alreadyBorrowed) {
      return res.status(400).json({ message: 'You have already borrowed this book and it is currently active in your shelf.' });
    }

    // 3.5 Check if user already borrowed (and returned/completed) this book in a previous transaction
    const confirmRepeat = req.query.confirmRepeat === 'true';
    if (!confirmRepeat) {
      const previouslyBorrowed = await Rental.findOne({
        userId,
        bookId,
        status: 'Returned'
      });

      if (previouslyBorrowed) {
        return res.status(200).json({
          showRepeatPrompt: true,
          message: 'You have already read this book. Do you want to read it again or continue looking for new ones?'
        });
      }
    }

    // 4. Calculate borrow dates (30 days rental period)
    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(borrowDate.getDate() + 30);

    // 5. Create Rental record
    const planPrices = {
      '₹100 Plan': 100,
      '₹150 Plan': 150,
      '₹200 Plan': 200,
      '₹250 Plan': 250,
      '₹400 Plan': 400
    };
    const packageAmount = planPrices[plan] || 250;

    const rental = new Rental({
      userId,
      bookId,
      packageAmount,
      numberOfBooks: 1, // Borrowing 1 book in this transaction
      borrowDate,
      dueDate,
      status: 'Active'
    });
    await rental.save();

    // 6. Update Book availability copies
    book.availableCopies = Math.max(0, book.availableCopies - 1);
    await book.save();

    // 7. Write history entry
    const history = new History({
      userId,
      bookId,
      action: 'Borrowed',
      date: borrowDate
    });
    await history.save();

    res.status(201).json({
      message: `Successfully borrowed "${book.title}"! Enjoy reading!`,
      rental
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error processing borrow request.' });
  }
});

// @route   PUT /return/:id
// @desc    Request a book return (Reader only)
// @access  Private
router.put('/return/:id', protect, async (req, res) => {
  try {
    const rentalId = req.params.id;
    const rental = await Rental.findById(rentalId)
      .populate('bookId', 'title');

    if (!rental) {
      return res.status(404).json({ message: 'Rental record not found.' });
    }

    if (rental.status === 'Returned' || rental.returnStatus === 'RETURNED') {
      return res.status(400).json({ message: 'This book has already been returned.' });
    }

    if (rental.returnStatus === 'RETURN_REQUESTED') {
      return res.status(400).json({ message: 'A return request is already pending for this book.' });
    }

    // Double check: users can only request return for their own books
    if (rental.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You cannot return someone else\'s book.' });
    }

    // Update return status to requested
    rental.returnStatus = 'RETURN_REQUESTED';
    rental.returnRequestedDate = new Date();
    await rental.save();

    // Create Admin Notification
    let orderDetails = '';
    if (rental.orderId) {
      const order = await Order.findById(rental.orderId);
      if (order) orderDetails = ` (Order: ${order.orderId})`;
    }

    await Notification.create({
      role: 'admin',
      title: 'Book Return Request',
      message: `Reader "${req.user.name}" has requested to return "${rental.bookId ? rental.bookId.title : 'Unknown Book'}"${orderDetails}.`,
      orderId: rental.orderId
    });

    res.json({
      message: 'Your return request has been sent to the admin. Your book will be marked as returned after the admin receives and verifies it.',
      rental
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error processing return request.' });
  }
});

// @route   GET /admin/returns
// @desc    Get all pending return requests (Admin only)
// @access  Private/Admin
router.get('/admin/returns', protect, isAdmin, async (req, res) => {
  try {
    const returnRequests = await Rental.find({ returnStatus: 'RETURN_REQUESTED' })
      .populate('userId', 'name email standard')
      .populate('bookId', 'title author category image')
      .populate('orderId', 'orderId')
      .sort({ returnRequestedDate: -1 });

    res.json(returnRequests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving return requests.' });
  }
});

// @route   POST /admin/returns/:id/confirm
// @desc    Confirm a physical book return (Admin only)
// @access  Private/Admin
router.post('/admin/returns/:id/confirm', protect, isAdmin, async (req, res) => {
  try {
    const rentalId = req.params.id;
    const rental = await Rental.findById(rentalId)
      .populate('bookId', 'title')
      .populate('userId', 'name');

    if (!rental) {
      return res.status(404).json({ message: 'Rental record not found.' });
    }

    if (rental.returnStatus === 'RETURNED' || rental.status === 'Returned') {
      return res.status(400).json({ message: 'This book return is already confirmed.' });
    }

    const now = new Date();

    // 1. Update rental status
    rental.status = 'Returned';
    rental.returnStatus = 'RETURNED';
    rental.returnDate = now;
    rental.returnedBy = req.user._id;
    await rental.save();

    // 2. Increment book copies (Available copies)
    const book = await Book.findById(rental.bookId);
    if (book) {
      book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
      await book.save();
    }

    // 3. Write history log
    const history = new History({
      userId: rental.userId,
      bookId: rental.bookId,
      action: 'Returned',
      date: now
    });
    await history.save();

    // 4. Update parent Order status if all books are returned
    if (rental.orderId) {
      const order = await Order.findById(rental.orderId);
      if (order) {
        // Find all rentals under this order and check their returnStatus
        const orderRentals = await Rental.find({ orderId: order._id });
        const allReturned = orderRentals.every(r => r.returnStatus === 'RETURNED');
        if (allReturned) {
          order.status = 'RETURNED';
          await order.save();
        }
      }
    }

    // 5. Send notification to reader
    await Notification.create({
      userId: rental.userId,
      role: 'user',
      title: 'Return confirmed',
      message: `Your return for book "${rental.bookId ? rental.bookId.title : 'Unknown Book'}" has been confirmed by the admin.`
    });

    res.json({
      message: `Successfully confirmed return of "${rental.bookId ? rental.bookId.title : 'Book'}" by ${rental.userId ? rental.userId.name : 'reader'}.`,
      rental
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error confirming return.' });
  }
});

// @route   POST /admin/returns/:id/reject
// @desc    Reject a book return request (Admin only)
// @access  Private/Admin
router.post('/admin/returns/:id/reject', protect, isAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ message: 'Rejection reason is required.' });
    }

    const rentalId = req.params.id;
    const rental = await Rental.findById(rentalId)
      .populate('bookId', 'title');

    if (!rental) {
      return res.status(404).json({ message: 'Rental record not found.' });
    }

    if (rental.returnStatus !== 'RETURN_REQUESTED') {
      return res.status(400).json({ message: 'No pending return request for this record.' });
    }

    // Reject and keep active
    rental.returnStatus = 'RETURN_REJECTED';
    rental.returnRejectionReason = reason;
    await rental.save();

    // Send notification to reader
    await Notification.create({
      userId: rental.userId,
      role: 'user',
      title: 'Return request rejected',
      message: `Your return request for book "${rental.bookId ? rental.bookId.title : 'Unknown Book'}" was rejected. Reason: ${reason}`
    });

    res.json({
      message: `Successfully rejected return request for "${rental.bookId ? rental.bookId.title : 'Book'}".`,
      rental
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error rejecting return.' });
  }
});

// @route   GET /rentals
// @desc    Get rentals (All for Admin, User-specific for normal user)
// @access  Private
router.get('/rentals', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      // Normal user can only see their own rentals
      query.userId = req.user._id;
    }

    const rentals = await Rental.find(query)
      .populate('userId', 'name email standard address school phone')
      .populate('bookId', 'title author category image ageGroup totalCopies availableCopies')
      .sort({ borrowDate: -1 });

    res.json(rentals);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving rental logs.' });
  }
});

module.exports = router;
