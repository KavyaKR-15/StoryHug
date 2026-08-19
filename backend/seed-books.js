const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Book = require('./models/Book');

const seedBooks = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/storyhug');
    console.log('MongoDB Connected for seeding books...');

    const count = await Book.countDocuments();
    if (count > 0) {
      console.log('Books already exist in the database. Seeding skipped.');
      process.exit(0);
    }

    const books = [
      {
        title: 'The Secret of the Whispering Woods',
        author: 'J. K. Green',
        category: 'Adventure',
        ageGroup: '6-8 years',
        description: 'Join Leo and Mia as they explore the enchanted Whispering Woods to find the lost key of the golden chest.',
        totalCopies: 5,
        availableCopies: 5,
        status: 'active'
      },
      {
        title: 'Professor Pumpernickel\'s Time Machine',
        author: 'Elsie Finch',
        category: 'Sci-Fi',
        ageGroup: '9-12 years',
        description: 'An accidental trip to ancient Egypt leads to a race against time to repair the professor\'s clockwork toaster time machine.',
        totalCopies: 3,
        availableCopies: 3,
        status: 'active'
      },
      {
        title: 'The Little Dragon Who Lost His Spark',
        author: 'Barnaby Clay',
        category: 'Fairy Tales',
        ageGroup: '3-5 years',
        description: 'Pip is a small green dragon who cannot breathe fire. Follow him on a sweet journey to discover that his true spark comes from laughter.',
        totalCopies: 4,
        availableCopies: 4,
        status: 'active'
      }
    ];

    await Book.insertMany(books);
    console.log('Successfully seeded books! 📚✨');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding books:', err);
    process.exit(1);
  }
};

seedBooks();
