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
      status: { $in: ['ORDER_PLACED', 'ORDER_CONFIRMED', 'OUT_FOR_DELIVERY'] }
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

    // Auto-heal DELIVERED / BORROWED_ACTIVE orders if dates are missing
    for (const order of orders) {
      if (['DELIVERED', 'BORROWED_ACTIVE'].includes(order.status) && (!order.borrowingStartDate || !order.borrowingEndDate)) {
        const start = order.receivedAt || order.orderDate || new Date();
        const due = new Date(new Date(start).getTime() + (order.rentalDuration || 30) * 86400000);
        order.borrowingStartDate = start;
        order.borrowingEndDate = due;
        if (!order.receivedAt) order.receivedAt = start;
        await order.save();

        const rentalsCount = await Rental.countDocuments({ orderId: order._id });
        if (rentalsCount === 0) {
          for (const item of order.books) {
            const rental = new Rental({
              userId: order.userId?._id || order.userId,
              bookId: item.bookId?._id || item.bookId,
              orderId: order._id,
              packageAmount: order.totalAmount || 250,
              numberOfBooks: 1,
              borrowDate: start,
              dueDate: due,
              status: 'Active'
            });
            await rental.save();

            await History.create({
              userId: order.userId?._id || order.userId,
              bookId: item.bookId?._id || item.bookId,
              action: 'Borrowed',
              date: start
            });
          }
        }
      }
    }

    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving orders.' });
  }
});

// @route   PUT /orders/:id/dates
// @desc    Update borrowing start date and due date for an order (Admin only)
// @access  Private/Admin
router.put('/orders/:id/dates', protect, isAdmin, async (req, res) => {
  try {
    const { borrowingStartDate, borrowingEndDate } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (!borrowingStartDate || !borrowingEndDate) {
      return res.status(400).json({ message: 'Both start date and due date are required.' });
    }

    const start = new Date(borrowingStartDate);
    const due = new Date(borrowingEndDate);

    order.borrowingStartDate = start;
    order.borrowingEndDate = due;
    if (!order.receivedAt) order.receivedAt = start;

    // Synchronize or create Rentals
    let rentals = await Rental.find({ orderId: order._id });
    if (rentals.length === 0 && ['DELIVERED', 'BORROWED_ACTIVE'].includes(order.status)) {
      for (const item of order.books) {
        const rental = new Rental({
          userId: order.userId,
          bookId: item.bookId,
          orderId: order._id,
          packageAmount: order.totalAmount || 250,
          numberOfBooks: 1,
          borrowDate: start,
          dueDate: due,
          status: 'Active'
        });
        await rental.save();

        await History.create({
          userId: order.userId,
          bookId: item.bookId,
          action: 'Borrowed',
          date: start
        });
      }
    } else {
      for (const rental of rentals) {
        if (rental.status === 'Active') {
          rental.borrowDate = start;
          rental.dueDate = due;
          await rental.save();
        }
      }
    }

    await order.save();
    res.json({ message: 'Borrowing start date and due date updated successfully!', order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating order dates.' });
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
    const { status, borrowingStartDate: customStartDate, borrowingEndDate: customEndDate } = req.body;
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
      const now = customStartDate ? new Date(customStartDate) : new Date();
      const dueDate = customEndDate ? new Date(customEndDate) : new Date(now.getTime() + (order.rentalDuration || 30) * 86400000);

      order.receivedAt = now;
      order.borrowingStartDate = now;
      order.borrowingEndDate = dueDate;

      // Automatically create Rental and History records if not already created
      const existingRentals = await Rental.find({ orderId: order._id });
      if (existingRentals.length === 0) {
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
      }

      const formattedDueDate = getFormattedDate(dueDate);
      await Notification.create({
        userId: order.userId,
        role: 'user',
        title: 'Order delivered',
        message: `Your order ${order.orderId} has been delivered by admin! Your borrowing period is now active. Return due date: ${formattedDueDate}.`
      });

      await Notification.create({
        role: 'admin',
        title: 'Delivery completed',
        message: `Order ${order.orderId} was marked as delivered to ${order.readerName}. Borrowing period activated until ${formattedDueDate}.`
      });
    }

    if (status === 'RETURNED') {
      const now = new Date();
      // Find all active rentals under this order
      const activeRentals = await Rental.find({ orderId: order._id, status: 'Active' });
      for (const rental of activeRentals) {
        rental.status = 'Returned';
        rental.returnStatus = 'RETURNED';
        rental.returnDate = now;
        rental.returnedBy = req.user._id;
        await rental.save();

        const book = await Book.findById(rental.bookId);
        if (book) {
          book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
          await book.save();
        }

        const history = new History({
          userId: rental.userId,
          bookId: rental.bookId,
          action: 'Returned',
          date: now
        });
        await history.save();
      }

      await Notification.create({
        userId: order.userId,
        role: 'user',
        title: 'Order returned',
        message: `Your books for order ${order.orderId} have been marked as returned by admin. Thank you for reading!`
      });

      await Notification.create({
        role: 'admin',
        title: 'Order returned',
        message: `All books for order ${order.orderId} have been marked as returned and inventory was restored.`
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
// @desc    Confirm receipt (Disabled for readers: order delivery is managed by Admin)
// @access  Private/Admin
router.post('/orders/:id/confirm-receipt', protect, async (req, res) => {
  return res.status(403).json({
    message: 'Delivered status and borrowing activation are managed directly by the administrator.'
  });
});

module.exports = router;
