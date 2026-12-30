const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const Rental = require('../models/Rental');
const { protect, isAdmin } = require('../middleware/auth');

// @route   GET /books
// @desc    Get all books (Admin)
// @access  Private/Admin
router.get('/books', protect, isAdmin, async (req, res) => {
  try {
    const { search, category, ageGroup } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (ageGroup) {
      query.ageGroup = ageGroup;
    }

    const books = await Book.find(query).sort({ createdAt: -1 }).lean();
    res.json(books);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving books.' });
  }
});

// @route   GET /available-books
// @desc    Get only available books (availableCopies > 0) — viewable before login
// @access  Public
router.get('/available-books', async (req, res) => {
  try {
    const { search, category, ageGroup } = req.query;
    let query = { availableCopies: { $gt: 0 }, status: 'active' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (ageGroup) {
      query.ageGroup = ageGroup;
    }

    const books = await Book.find(query).sort({ createdAt: -1 }).lean();
    res.json(books);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving available books.' });
  }
});

// @route   POST /books
// @desc    Add a new book
// @access  Private/Admin
router.post('/books', protect, isAdmin, async (req, res) => {
  try {
    const { title, author, category, ageGroup, description, image, totalCopies } = req.body;

    if (!title || !author || !category || !ageGroup || !description || totalCopies === undefined) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    const copiesCount = Number(totalCopies);
    if (isNaN(copiesCount) || copiesCount < 0) {
      return res.status(400).json({ message: 'Total copies must be a valid number >= 0.' });
    }

    const book = new Book({
      title,
      author,
      category,
      ageGroup,
      description,
      image: image || '',
      totalCopies: copiesCount,
      availableCopies: copiesCount,
      status: 'active'
    });

    const createdBook = await book.save();
    res.status(201).json(createdBook);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating book.' });
  }
});

// @route   PUT /books/:id
// @desc    Update a book
// @access  Private/Admin
router.put('/books/:id', protect, isAdmin, async (req, res) => {
  try {
    const { title, author, category, ageGroup, description, image, totalCopies, status } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (category !== undefined) book.category = category;
    if (ageGroup !== undefined) book.ageGroup = ageGroup;
    if (description !== undefined) book.description = description;
    if (image !== undefined) book.image = image;
    if (status !== undefined) book.status = status;

    if (totalCopies !== undefined) {
      const newTotal = Number(totalCopies);
      if (isNaN(newTotal) || newTotal < 0) {
        return res.status(400).json({ message: 'Total copies must be a valid number >= 0.' });
      }

      // Calculate how many copies are currently rented out
      const activeRentalsCount = await Rental.countDocuments({
        bookId: book._id,
        status: 'Active'
      });

      // Update totalCopies and calculate new availableCopies
      book.totalCopies = newTotal;
      book.availableCopies = Math.max(0, newTotal - activeRentalsCount);
    }

    const updatedBook = await book.save();
    res.json(updatedBook);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating book.' });
  }
});

// @route   DELETE /books/:id
// @desc    Delete a book
// @access  Private/Admin
router.delete('/books/:id', protect, isAdmin, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    // Check if the book is currently rented out
    const activeRentals = await Rental.findOne({ bookId: book._id, status: 'Active' });
    if (activeRentals) {
      return res.status(400).json({ message: 'Cannot delete a book that is currently borrowed.' });
    }

    await Book.deleteOne({ _id: book._id });
    res.json({ message: 'Book removed successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting book.' });
  }
});

module.exports = router;
