const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Book = require('./models/Book');

async function inspect() {
  await mongoose.connect(process.env.MONGO_URI, { tls: true });
  const books = await Book.find({});
  
  console.log("=== ALL 77 BOOKS ===");
  books.forEach((b, i) => console.log(`${i + 1}. [${b._id}] "${b.title}" by ${b.author} (${b.category})`));

  process.exit(0);
}

inspect().catch(err => {
  console.error(err);
  process.exit(1);
});
