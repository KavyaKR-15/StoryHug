const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Book = require('../models/Book');
const Rental = require('../models/Rental');
const History = require('../models/History');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { protect, isAdmin } = require('../middleware/auth');

// Format date helper
const getFormattedDate = (date = new Date()) => {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

// @route   POST /orders
// @desc    Place a new book rental order
// @access  Private
router.post('/orders', protect, async (req, res) => {
  try {
    const { bookIds, deliveryAddress, rentalDuration = 30 } = req.body;

    // Fetch user and plan details
    const user = await User.findById(req.user._id);
    const plan = user?.plan || '₹250 Plan';
    const planLimit = plan === '₹100 Plan' ? 2 : (plan === '₹150 Plan' ? 3 : (plan === '₹400 Plan' ? 10 : 5));
    const planPrices = {
      '₹100 Plan': 100,
      '₹150 Plan': 150,
      '₹250 Plan': 250,
      '₹400 Plan': 400
    };
    const totalAmount = planPrices[plan] || 250;

    // 1. Validation
    if (!bookIds || !Array.isArray(bookIds) || bookIds.length === 0) {
      return res.status(400).json({ message: 'Please select at least one book to order.' });
    }
    if (bookIds.length > planLimit) {
      return res.status(400).json({ message: `You can order up to ${planLimit} books at a time under the ${plan}.` });
    }
    if (!deliveryAddress) {
      return res.status(400).json({ message: 'Delivery address is required.' });
    }

    // 2. Check user active borrows limit (Active rentals + pending orders combined <= planLimit)
    const activeRentalsCount = await Rental.countDocuments({
      userId: req.user._id,
      status: 'Active'
    });

    const pendingOrders = await Order.find({
      userId: req.user._id,
      status: { $in: ['ORDER_PLACED', 'ORDER_CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED'] }
    });

    let pendingBooksCount = 0;
    pendingOrders.forEach(o => {
      pendingBooksCount += o.books.length;
    });

    if (activeRentalsCount + pendingBooksCount + bookIds.length > planLimit) {
      return res.status(400).json({
        message: `Package limit reached. You have ${activeRentalsCount} active rentals and ${pendingBooksCount} books in pending orders. You cannot exceed ${planLimit} books total under the ${plan}.`
      });
    }

    // 3. Retrieve book details and verify active status
    const books = await Book.find({ _id: { $in: bookIds } });
    if (books.length !== bookIds.length) {
      return res.status(404).json({ message: 'One or more selected books could not be found.' });
    }

    if (books.some(b => b.status === 'inactive')) {
      return res.status(400).json({ message: 'One or more selected books are currently inactive.' });
    }

    // 4. Generate unique Order ID (#ORDxxxxx)
    let orderId;
    let orderExists = true;
    while (orderExists) {
      orderId = '#ORD' + Math.floor(10000 + Math.random() * 90000);
      const existing = await Order.findOne({ orderId });
      if (!existing) orderExists = false;
    }

    // 5. Create Order
    const order = new Order({
      orderId,
      userId: req.user._id,
      readerName: req.user.name,
      readerContact: req.user.phone,
      books: books.map(b => ({
        bookId: b._id,
        title: b.title,
        author: b.author,
        image: b.image,
        quantity: 1
      })),
      totalAmount, // Plan pricing
      rentalDuration,
      deliveryAddress,
      status: 'ORDER_PLACED'
    });

    await order.save();

    // 6. Create Admin Notification
    const formattedDate = getFormattedDate(order.orderDate);
    const adminNotificationMessage = `New Book Rental Order
* Order ID: ${order.orderId}
* Reader: ${req.user.name}
* Books: ${books.length}
* Rental Duration: ${rentalDuration} days
* Total: ₹${totalAmount}
* Order Date: ${formattedDate}
* Status: Order Placed`;

    await Notification.create({
      role: 'admin',
      title: 'New Book Rental Order',
      message: adminNotificationMessage,
      orderId: order._id
    });

    // Create Admin Notification specifically for confirmation required
    await Notification.create({
      role: 'admin',
      title: 'Order confirmation required',
      message: `Order ${orderId} placed by ${req.user.name} requires confirmation.`,
      orderId: order._id
    });

    // 7. Create Reader Notification
    await Notification.create({
      userId: req.user._id,
      role: 'user',
      title: 'Order successfully placed',
      message: `Your order ${orderId} for ${books.length} book(s) has been successfully placed.`,
      orderId: order._id
    });

    res.status(201).json({
      message: `Order ${orderId} placed successfully! Waiting for admin processing.`,
      order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error processing order creation.' });
  }
});

// @route   GET /orders
// @desc    Get orders (All for Admin, User-specific for normal user)
// @access  Private
router.get('/orders', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }

    const orders = await Order.find(query)
      .populate('userId', 'name email standard address school phone')
      .populate('books.bookId', 'title author category image availableCopies totalCopies')
      .sort({ orderDate: -1 });

    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving orders.' });
  }
});

// @route   GET /orders/:id
// @desc    Get order details
// @access  Private
router.get('/orders/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email standard address school phone')
      .populate('books.bookId', 'title author category image availableCopies totalCopies');

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && order.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this order.' });
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving order details.' });
  }
});

// @route   PUT /orders/:id/status
// @desc    Update order status (Admin only)
// @access  Private/Admin
router.put('/orders/:id/status', protect, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const previousStatus = order.status;
    if (previousStatus === status) {
      return res.status(400).json({ message: `Order is already in ${status} status.` });
    }

    // Validate enum status
    const validStatuses = ['ORDER_PLACED', 'ORDER_CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'RECEIVED', 'BORROWED_ACTIVE', 'RETURNED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    // Status logic
    if (status === 'ORDER_CONFIRMED') {
      // 1. Verify and reserve inventory
      for (const item of order.books) {
        const book = await Book.findById(item.bookId);
        if (!book) {
          return res.status(404).json({ message: `Book "${item.title}" no longer exists.` });
        }
        if (book.availableCopies <= 0 || book.status === 'inactive') {
          return res.status(400).json({
            message: `Book "${book.title}" is currently out of stock or inactive. Cannot confirm order.`
          });
        }
      }

      // 2. Deduct inventory copies
      for (const item of order.books) {
        const book = await Book.findById(item.bookId);
        book.availableCopies = Math.max(0, book.availableCopies - 1);
        await book.save();
      }

      // 3. Create notifications
      await Notification.create({
        userId: order.userId,
        role: 'user',
        title: 'Order confirmed',
        message: `Your order ${order.orderId} has been confirmed by the admin.`
      });
    }

    if (status === 'OUT_FOR_DELIVERY') {
      await Notification.create({
        userId: order.userId,
        role: 'user',
        title: 'Order dispatched',
        message: `Your order ${order.orderId} has been dispatched and is out for delivery!`
      });
    }

    if (status === 'DELIVERED') {
      await Notification.create({
        userId: order.userId,
        role: 'user',
        title: 'Order delivered',
        message: `Your order ${order.orderId} has been delivered. Please confirm receipt to activate borrowing.`
      });
      // Also send a reminder notification
      await Notification.create({
        userId: order.userId,
        role: 'user',
        title: 'Reminder to confirm receipt',
        message: `Please confirm receipt of your books for order ${order.orderId} to begin your borrowing period.`
      });

      await Notification.create({
        role: 'admin',
        title: 'Delivery completed',
        message: `Order ${order.orderId} was successfully delivered to ${order.readerName}.`
      });
    }

    if (status === 'CANCELLED') {
      // If order was already confirmed/dispatched/delivered, we must return inventory
      if (['ORDER_CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(previousStatus)) {
        for (const item of order.books) {
          const book = await Book.findById(item.bookId);
          if (book) {
            book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
            await book.save();
          }
        }
      }

      await Notification.create({
        userId: order.userId,
        role: 'user',
        title: 'Order cancelled',
        message: `Your order ${order.orderId} has been cancelled.`
      });
    }

    order.status = status;
    await order.save();

    res.json({ message: `Order status updated to ${status}.`, order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating order status.' });
  }
});

// @route   POST /orders/:id/confirm-receipt
// @desc    Confirm receipt of books and activate borrowing countdown (Reader only)
// @access  Private
router.post('/orders/:id/confirm-receipt', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Verify it is user's order
    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You cannot confirm receipt for someone else\'s order.' });
    }

    // Verify current status is DELIVERED
    if (order.status !== 'DELIVERED') {
      return res.status(400).json({
        message: `Cannot activate borrowing. Current order status is ${order.status}. Order must be marked as DELIVERED by the admin first.`
      });
    }

    const now = new Date();
    const dueDate = new Date();
    dueDate.setDate(now.getDate() + order.rentalDuration);

    // Update order statuses and dates
    order.status = 'RECEIVED'; // Intermediate transition
    order.receivedAt = now;
    order.borrowingStartDate = now;
    order.borrowingEndDate = dueDate;
    
    // Now make it BORROWED_ACTIVE
    order.status = 'BORROWED_ACTIVE';
    await order.save();

    // Create Rental & History records for each book in the order
    for (const item of order.books) {
      // 1. Create Rental record
      const rental = new Rental({
        userId: order.userId,
        bookId: item.bookId,
        orderId: order._id,
        packageAmount: order.totalAmount || 250,
        numberOfBooks: 1,
        borrowDate: now,
        dueDate: dueDate,
        status: 'Active'
      });
      await rental.save();

      // 2. Write history entry
      const history = new History({
        userId: order.userId,
        bookId: item.bookId,
        action: 'Borrowed',
        date: now
      });
      await history.save();
    }

    // Send notifications
    await Notification.create({
      role: 'admin',
      title: 'Reader confirmed receipt',
      message: `Reader "${req.user.name}" has confirmed receipt of books for Order ${order.orderId}. Borrowing is now active.`
    });

    await Notification.create({
      userId: order.userId,
      role: 'user',
      title: 'Borrowing successfully activated',
      message: `Your borrowing period for order ${order.orderId} has started! Return date is ${getFormattedDate(dueDate)}.`
    });

    res.json({
      message: 'Thank you! Your receipt is confirmed. Borrowing is now active!',
      order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error processing receipt confirmation.' });
  }
});

module.exports = router;
