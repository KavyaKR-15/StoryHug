const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Book = require('./models/Book');

const batches = [
  {
    batch: 1,
    child: 'A.P.Harshiv',
    month: 'December 2025',
    startDate: '2025-12-19',
    endDate: '2026-01-19',
    books: [
      "Look Who’s Hiding: Zoo (Look Who’s Hiding)",
      "Biscuit Loves the Library: 226 (My First I Can Read)",
      "Polar Bear, Polar Bear, What Do You Hear?",
      "You Are My Everything",
      "Ready to Catch Magical Creatures"
    ]
  },
  {
    batch: 2,
    child: 'Premikaa S & Dharaneesh S',
    month: 'December 2025',
    startDate: '2025-12-19',
    endDate: '2026-01-19',
    books: [
      "Owl Babies",
      "My first Illustrated Fairytale Board Book - Goldilocks and the Three Bears Board Book",
      "I Love You, Mummy Bear",
      "The Three Little Pigs",
      "5 Minute Tales- Dinosaur Stories"
    ]
  },
  {
    batch: 3,
    child: 'Lohit V & Bharanishree V',
    month: 'January 2026',
    startDate: '2026-01-05',
    endDate: '2026-02-05',
    books: [
      "Open Up! Open Up! – A Fun and Interactive Board Book for Kids",
      "The Very Hungry Caterpillar",
      "Where Is Baby'S Belly Button?",
      "I Love You Forever and A Day",
      "The Going To Bed Book"
    ]
  },
  {
    batch: 4,
    child: 'Iyal Tharagai',
    month: 'January 2026',
    startDate: '2026-01-13',
    endDate: '2026-02-13',
    books: [
      "Elmo Can… Taste! Touch! Smell! See! Hear!",
      "We Love to Cuddle",
      "Tales From Acorn Wood Little Library - Colours",
      "It’s Time to Say Goodnight – A Sweet and Gentle Bedtime Book for Kids",
      "Who Says Quack?"
    ]
  },
  {
    batch: 5,
    child: 'A.P.Harshiv',
    month: 'January 2026',
    startDate: '2026-01-19',
    endDate: '2026-02-19',
    books: [
      "Kids Encyclopedia -Science",
      "My Little Book of Planets",
      "Scientist – A. P. J. Abdul Kalam",
      "The Cherry Tree",
      "Story Book for Kids - Panchatantra Stories"
    ]
  },
  {
    batch: 6,
    child: 'Premikaa S & Dharaneesh S',
    month: 'February 2026',
    startDate: '2026-02-19',
    endDate: '2026-03-19',
    books: [
      "Polar Bear, Polar Bear, What Do You Hear?",
      "The Three Little Pigs",
      "Tales From Acorn Wood Little Library - Opposite",
      "Tales From Acorn Wood Little Library- Counting",
      "Tales From Acorn Wood Library-Friends"
    ]
  },
  {
    batch: 7,
    child: 'A.P.Harshiv',
    month: 'February 2026',
    startDate: '2026-02-19',
    endDate: '2026-03-19',
    books: [
      "Kids Encyclopedia -Science",
      "My Little Book of Planets",
      "Scientist – A. P. J. Abdul Kalam",
      "The Cherry Tree",
      "Story Book for Kids - Panchatantra Stories"
    ]
  },
  {
    batch: 8,
    child: 'A.P.Harshiv',
    month: 'March 2026',
    startDate: '2026-03-19',
    endDate: '2026-04-19',
    books: [
      "Kids Encyclopedia -Space",
      "Scientist – C. V. Raman",
      "Mahabharata- Stroies of valor and virtue",
      "5 Minutes Fairy Tale- The pied piper of hamelin",
      "போகன்வில்லாக் கனவு"
    ]
  },
  {
    batch: 9,
    child: 'A.P.Harshiv',
    month: 'April 2026',
    startDate: '2026-04-19',
    endDate: '2026-05-19',
    books: [
      "Nanammal and Kamalathal",
      "Scientist- Charles Darwin",
      "Kids Encylopedia- Inventions and Discoveries",
      "Ruskin bond - Getting granny's glasses",
      "கடை வீதி கலகலக்கும்"
    ]
  },
  {
    batch: 10,
    child: 'Premikaa S & Dharaneesh S',
    month: 'April 2026',
    startDate: '2026-04-19',
    endDate: '2026-05-19',
    books: [
      "Kids Encyclopedia -Space",
      "Scientist – C. V. Raman",
      "Mahabharata- Stroies of valor and virtue",
      "5 Minutes Fairy Tale- The pied piper of hamelin",
      "போகன்வில்லாக் கனவு"
    ]
  },
  {
    batch: 11,
    child: 'Lohit V & Bharanishree V',
    month: 'April 2026',
    startDate: '2026-04-19',
    endDate: '2026-05-19',
    books: [
      "We Love to Cuddle",
      "Monkey mischief",
      "Who Says Quack?",
      "It’s Time to Say Goodnight – A Sweet and Gentle Bedtime Book for Kids",
      "Tales from Acorn Wood- Colours"
    ]
  },
  {
    batch: 12,
    child: 'A.P.Harshiv',
    month: 'May 2026',
    startDate: '2026-05-19',
    endDate: '2026-06-19',
    books: [
      "Lost and Found",
      "A day at the seashore",
      "Kids Encylopedia- Indian History",
      "Ruskin bond - The day grandfather tickled tiger",
      "பாப்பா பாப்பா கதை கேளு"
    ]
  },
  {
    batch: 13,
    child: 'A.P.Harshiv',
    month: 'June 2026',
    startDate: '2026-06-29',
    endDate: '2026-07-29',
    books: [
      "Advendtures of Tintin- Explorers on the moon",
      "Ruskin bond - The tree lover",
      "கதைப்போமா"
    ]
  },
  {
    batch: 14,
    child: 'A.P.Harshiv',
    month: 'July 2026',
    startDate: '2026-07-19',
    endDate: '2026-08-19',
    books: [
      "Little Krishna",
      "Cat out of the water",
      "What is the moon",
      "Elmo can...Taste!Touch!Sense!See!Hear",
      "அக்பர் பீர்பாலின் ஒழுக்கக் கதைகள்"
    ]
  },
  {
    batch: 15,
    child: 'A.P.Harshiv',
    month: 'August 2026',
    startDate: '2026-08-19',
    endDate: '2026-09-19',
    books: [
      "Rabindranath Tagore",
      "Kids encylopedia- Human Body",
      "5 Minutes fairy tales- Pinocchio",
      "World scientist- Gallileo Galilei",
      "Goby's noisy best friend"
    ]
  }
];

// Mapping helper
const explicitMapping = {
  "Look Who’s Hiding: Zoo (Look Who’s Hiding)": "Look Who’s Hiding: Zoo",
  "Biscuit Loves the Library: 226 (My First I Can Read)": "Biscuit Loves the Library",
  "Polar Bear, Polar Bear, What Do You Hear?": "Polar Bear, Polar Bear, What Do You Hear?",
  "You Are My Everything": "You Are My Everything",
  "Ready to Catch Magical Creatures": "Ready to Catch Magical Creatures",
  "Owl Babies": "Owl Babies",
  "My first Illustrated Fairytale Board Book - Goldilocks and the Three Bears Board Book": "Goldilocks and the Three Bears Board Book",
  "I Love You, Mummy Bear": "I Love You, Mummy Bear",
  "The Three Little Pigs": "The Three Little Pigs",
  "5 Minute Tales- Dinosaur Stories": "5 Minute Tales- Dinosaur Stories",
  "Open Up! Open Up! – A Fun and Interactive Board Book for Kids": "Open Up! Open Up!",
  "The Very Hungry Caterpillar": "The Very Hungry Caterpillar",
  "Where Is Baby'S Belly Button?": "Where Is Baby'S Belly Button?",
  "I Love You Forever and A Day": "I Love You Forever and A Day",
  "The Going To Bed Book": "The Going To Bed Book",
  "Elmo Can… Taste! Touch! Smell! See! Hear!": "Elmo Can… Taste! Touch! Smell! See! Hear!",
  "We Love to Cuddle": "We Love to Cuddle",
  "Tales From Acorn Wood Little Library - Colours": "Tales From Acorn Wood Little Library - Colours",
  "It’s Time to Say Goodnight – A Sweet and Gentle Bedtime Book for Kids": "It’s Time to Say Goodnight – A Sweet and Gentle Bedtime Book for Kids",
  "Who Says Quack?": "Who Says Quack?",
  "Kids Encyclopedia -Science": "Kids Encyclopedia -Science",
  "My Little Book of Planets": "My Little Book of Planets",
  "Scientist – A. P. J. Abdul Kalam": "Scientist – A. P. J. Abdul Kalam",
  "The Cherry Tree": "The Cherry Tree",
  "Story Book for Kids - Panchatantra Stories": "Story Book for Kids - Panchatantra Stories",
  "Tales From Acorn Wood Little Library - Opposite": "Tales From Acorn Wood Little Library - Opposite",
  "Tales From Acorn Wood Little Library- Counting": "Tales From Acorn Wood Little Library - Counting",
  "Tales From Acorn Wood Library-Friends": "Tales From Acorn Wood Little Library - Friends",
  "Kids Encyclopedia -Space": "Kids Encyclopedia -Space",
  "Scientist – C. V. Raman": "Scientist – C. V. Raman",
  "Mahabharata- Stroies of valor and virtue": "Mahabharata: Stories of Valor and Virtue",
  "5 Minutes Fairy Tale- The pied piper of hamelin": "5 Minutes Fairy Tales: The Pied Piper of Hamelin",
  "போகன்வில்லாக் கனவு": "போகன்வில்லாக் கனவு",
  "Nanammal and Kamalathal": "Nanammal and Kamalathal",
  "Scientist- Charles Darwin": "Scientist – Charles Darwin",
  "Kids Encylopedia- Inventions and Discoveries": "Kids Encyclopedia -Inventions and Discoveries",
  "Ruskin bond - Getting granny's glasses": "Getting Granny’s Glasses",
  "கடை வீதி கலகலக்கும்": "கடை வீதி கலகலக்கும்",
  "Monkey mischief": "Monkey mischief",
  "Tales from Acorn Wood- Colours": "Tales From Acorn Wood Little Library - Colours",
  "Lost and Found": "Lost And Found",
  "A day at the seashore": "A Day at the Seashore",
  "Kids Encylopedia- Indian History": "Kids Encyclopedia -Indian History",
  "Ruskin bond - The day grandfather tickled tiger": "The Day Grandfather Tickled a Tiger",
  "பாப்பா பாப்பா கதை கேளு": "பாப்பா பாப்பா கதை கேளு",
  "Advendtures of Tintin- Explorers on the moon": "Adventures of Tintin- Explorers on the moon",
  "Ruskin bond - The tree lover": "The Tree Lover",
  "கதைப்போமா": "கதைப்போமா",
  "Little Krishna": "Little Krishna: Illustrated Untold Stories from Childhood",
  "Cat out of the water": "Cat out of the water",
  "What is the moon": "What is the moon",
  "Elmo can...Taste!Touch!Sense!See!Hear": "Elmo Can… Taste! Touch! Smell! See! Hear!",
  "அக்பர் பீர்பாலின் ஒழுக்கக் கதைகள்": "அக்பர் பீர்பாலின் ஒழுக்கக் கதைகள்",
  "Rabindranath Tagore": "Rabindranath Tagore",
  "Kids encylopedia- Human Body": "Kids Encyclopedia - Human Body",
  "5 Minutes fairy tales- Pinocchio": "5 Minutes Fairy Tales: Pinocchio",
  "World scientist- Gallileo Galilei": "Scientist – Galileo Galilei",
  "Goby's noisy best friend": "Goby's noisy best friend"
};

async function verify() {
  await mongoose.connect(process.env.MONGO_URI, { tls: true });
  const books = await Book.find({});
  const bookTitles = new Set(books.map(b => b.title));

  console.log("Checking all mapped titles against current DB:");
  const needCreation = [];
  for (const [raw, target] of Object.entries(explicitMapping)) {
    if (bookTitles.has(target)) {
      // found
    } else {
      needCreation.push(target);
    }
  }

  console.log(`Already in DB: ${Object.keys(explicitMapping).length - needCreation.length}`);
  console.log(`Need to create: ${needCreation.length}`);
  needCreation.forEach(t => console.log(` - ${t}`));

  process.exit(0);
}

verify().catch(err => {
  console.error(err);
  process.exit(1);
});
