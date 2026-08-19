const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Connect to Database
connectDB();

// Test Route
app.get('/api/test', (req, res) => {
  res.json({ message: 'StoryHug API is running smoothly! 📚🚀' });
});

// Mount Routes
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/books'));
app.use('/api', require('./routes/rentals'));
app.use('/api', require('./routes/users'));
app.use('/api', require('./routes/orders'));
app.use('/api', require('./routes/notifications'));

// Global error handler middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'An unexpected error occurred on the server.',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Port configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`StoryHug Backend Server running on port ${PORT}`);
  console.log(`Local link: http://localhost:${PORT}`);
});
