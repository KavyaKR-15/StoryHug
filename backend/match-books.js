const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Book = require('./models/Book');

const requestedTitles = [
  // Batch 1
  "Look Who’s Hiding: Zoo (Look Who’s Hiding)",
  "Biscuit Loves the Library: 226 (My First I Can Read)",
  "Polar Bear, Polar Bear, What Do You Hear?",
  "You Are My Everything",
  "Ready to Catch Magical Creatures",

  // Batch 2
  "Owl Babies",
  "My first Illustrated Fairytale Board Book - Goldilocks and the Three Bears Board Book",
  "I Love You, Mummy Bear",
  "The Three Little Pigs",
  "5 Minute Tales- Dinosaur Stories",

  // Batch 3
  "Open Up! Open Up! – A Fun and Interactive Board Book for Kids",
  "The Very Hungry Caterpillar",
  "Where Is Baby'S Belly Button?",
  "I Love You Forever and A Day",
  "The Going To Bed Book",

  // Batch 4
  "Elmo Can… Taste! Touch! Smell! See! Hear!",
  "We Love to Cuddle",
  "Tales From Acorn Wood Little Library - Colours",
  "It’s Time to Say Goodnight – A Sweet and Gentle Bedtime Book for Kids",
  "Who Says Quack?",

  // Batch 5
  "Kids Encyclopedia -Science",
  "My Little Book of Planets",
  "Scientist – A. P. J. Abdul Kalam",
  "The Cherry Tree",
  "Story Book for Kids - Panchatantra Stories",

  // Batch 6
  "Polar Bear, Polar Bear, What Do You Hear?",
  "The Three Little Pigs",
  "Tales From Acorn Wood Little Library - Opposite",
  "Tales From Acorn Wood Little Library- Counting",
  "Tales From Acorn Wood Library-Friends",

  // Batch 7
  "Kids Encyclopedia -Science",
  "My Little Book of Planets",
  "Scientist – A. P. J. Abdul Kalam",
  "The Cherry Tree",
  "Story Book for Kids - Panchatantra Stories",

  // Batch 8
  "Kids Encyclopedia -Space",
  "Scientist – C. V. Raman",
  "Mahabharata- Stroies of valor and virtue",
  "5 Minutes Fairy Tale- The pied piper of hamelin",
  "போகன்வில்லாக் கனவு",

  // Batch 9
  "Nanammal and Kamalathal",
  "Scientist- Charles Darwin",
  "Kids Encylopedia- Inventions and Discoveries",
  "Ruskin bond - Getting granny's glasses",
  "கடை வீதி கலகலக்கும்",

  // Batch 10
  "Kids Encyclopedia -Space",
  "Scientist – C. V. Raman",
  "Mahabharata- Stroies of valor and virtue",
  "5 Minutes Fairy Tale- The pied piper of hamelin",
  "போகன்வில்லாக் கனவு",

  // Batch 11
  "We Love to Cuddle",
  "Monkey mischief",
  "Who Says Quack?",
  "It’s Time to Say Goodnight – A Sweet and Gentle Bedtime Book for Kids",
  "Tales from Acorn Wood- Colours",

  // Batch 12
  "Lost and Found",
  "A day at the seashore",
  "Kids Encylopedia- Indian History",
  "Ruskin bond - The day grandfather tickled tiger",
  "பாப்பா பாப்பா கதை கேளு",

  // Batch 13
  "Advendtures of Tintin- Explorers on the moon",
  "Ruskin bond - The tree lover",
  "கதைப்போமா",

  // Batch 14
  "Little Krishna",
  "Cat out of the water",
  "What is the moon",
  "Elmo can...Taste!Touch!Sense!See!Hear",
  "அக்பர் பீர்பாலின் ஒழுக்கக் கதைகள்",

  // Batch 15
  "Rabindranath Tagore",
  "Kids encylopedia- Human Body",
  "5 Minutes fairy tales- Pinocchio",
  "World scientist- Gallileo Galilei",
  "Goby's noisy best friend"
];

function normalize(str) {
  return str.toLowerCase()
    .replace(/[’'–—-]/g, ' ')
    .replace(/[^a-zA-Z0-9\u0B80-\u0BFF\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function match() {
  await mongoose.connect(process.env.MONGO_URI, { tls: true });
  const allBooks = await Book.find({});
  console.log(`Total books in DB: ${allBooks.length}`);

  const uniqueRequested = [...new Set(requestedTitles)];
  const matched = [];
  const missing = [];

  for (const title of uniqueRequested) {
    const normTitle = normalize(title);
    
    // Find exact or substring or close match
    let found = allBooks.find(b => normalize(b.title) === normTitle);
    
    if (!found) {
      // try contains
      found = allBooks.find(b => {
        const nb = normalize(b.title);
        return nb.includes(normTitle) || normTitle.includes(nb);
      });
    }

    if (found) {
      matched.push({ requested: title, matchedId: found._id, dbTitle: found.title });
    } else {
      missing.push(title);
    }
  }

  console.log(`Matched ${matched.length} of ${uniqueRequested.length} unique titles:`);
  matched.forEach(m => console.log(`✓ "${m.requested}" -> "${m.dbTitle}" (${m.matchedId})`));

  console.log(`\nMissing ${missing.length} titles:`);
  missing.forEach(m => console.log(`✗ "${m}"`));

  process.exit(0);
}

match().catch(err => {
  console.error(err);
  process.exit(1);
});
